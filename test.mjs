import test from 'node:test';import assert from 'node:assert/strict';import {spawn,spawnSync} from 'node:child_process';import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
test('local demo: auth, cart, checkout, role checks, order transition and reset',async()=>{
const dir=mkdtempSync(join(tmpdir(),'inj-test-')),port=4189,base='http://127.0.0.1:'+port,env={...process.env,PORT:String(port),DATA_DIR:dir};let s;let logs='';
try{
const setup=spawnSync(process.execPath,['server.mjs','--create-admin','admin@example.test','TestPassword123!'],{env,encoding:'utf8'});assert.equal(setup.status,0,setup.stderr);
s=spawn(process.execPath,['server.mjs'],{env});s.stdout.on('data',d=>logs+=d);s.stderr.on('data',d=>logs+=d);
for(let i=0;i<50&&!logs.includes('local demo');i++)await new Promise(r=>setTimeout(r,100));assert.match(logs,/local demo/);
async function call(path,data,cookie){const r=await fetch(base+'/api/'+path,{headers:{...(data!==undefined?{'Content-Type':'application/json',Origin:base}:{}),...(cookie?{Cookie:cookie}:{})},...(data!==undefined?{method:'POST',body:JSON.stringify(data)}:{})});return {status:r.status,body:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]}}
const p=await call('product');assert.equal(p.body.price,49900);
assert.equal((await call('admin/dashboard')).status,401);
const reg=await call('register',{name:'Test Buyer',displayName:'Buyer',email:'buyer@example.test',password:'TestPassword123!',confirm:'TestPassword123!',terms:true});assert.equal(reg.status,200);await new Promise(r=>setTimeout(r,100));const ver=logs.match(/#verify\?token=([a-f0-9]{64})/)[1];assert.equal((await call('verify',{token:ver})).status,200);assert.equal((await call('verify',{token:ver})).status,400);
const login=await call('login',{email:'buyer@example.test',password:'TestPassword123!',guestQty:2});assert.equal(login.status,200);assert.equal(login.body.cart,2);const c=login.cookie;assert.equal((await call('admin/dashboard',undefined,c)).status,401);
const a={recipient:'Test Buyer',phone:'9999999999',line:'Test Street',city:'Vellore',state:'Tamil Nadu',pin:'632114'};assert.equal((await call('addresses',a,c)).status,200);assert.equal((await call('addresses',undefined,c)).body.length,1);
const order=await call('checkout',{...a,email:'buyer@example.test',qty:2,total:1},c);assert.equal(order.status,200);assert.equal(order.body.total,99800);assert.equal((await call('orders',undefined,c)).body.length,1);assert.equal((await call('product')).body.stock,48);
const staff=await call('admin/login',{email:'admin@example.test',password:'TestPassword123!'});assert.equal(staff.status,200);const sc=staff.cookie;
assert.equal((await call('admin/dashboard',undefined,sc)).body.orders.length,1);assert.equal((await call('admin/order',{id:order.body.id,status:'cancelled'},sc)).status,200);assert.equal((await call('product')).body.stock,50);assert.equal((await call('admin/order',{id:order.body.id,status:'cancelled'},sc)).status,400);
assert.equal((await call('forgot',{email:'buyer@example.test'})).status,200);await new Promise(r=>setTimeout(r,100));const reset=logs.match(/#reset-password\?token=([a-f0-9]{64})/)[1];assert.equal((await call('reset',{token:reset,password:'NewTestPassword123!',confirm:'NewTestPassword123!'})).status,200);assert.equal((await call('me',undefined,c)).body.user,null);assert.equal((await call('reset',{token:reset,password:'NewTestPassword123!',confirm:'NewTestPassword123!'})).status,400);
assert.equal((await call('checkout',{...a,email:'guest@example.test',qty:1})).status,200);
assert.equal((await call('admin/pack',{name:'Test pack',price:65000,stock:8,reason:'QA',enabled:false},sc)).status,200);
const draft=(await call('admin/dashboard',undefined,sc)).body.packs.find(x=>x.name==='Test pack');assert.ok(draft);
assert.equal((await call('product')).body.packs.some(x=>x.key===draft.key),false);
assert.equal((await call('admin/pack',{id:draft.id,name:'Test pack',price:65000,stock:8,reason:'QA',enabled:true},sc)).status,200);
const mixed=await call('checkout',{...a,email:'guest@example.test',items:[{key:'base',qty:1},{key:draft.key,qty:2}],total:1});assert.equal(mixed.status,200);assert.equal(mixed.body.total,179900);assert.equal(mixed.body.items.length,2);
assert.ok(mixed.body.receiptToken);const invoice=await fetch(base+'/api/order-invoice/'+mixed.body.id+'?token='+mixed.body.receiptToken);assert.equal(invoice.status,200);assert.equal(invoice.headers.get('content-type'),'application/pdf');const bytes=Buffer.from(await invoice.arrayBuffer());assert.equal(bytes.subarray(0,8).toString(),'%PDF-1.4');assert.ok(bytes.includes(Buffer.from('INVOICE')));assert.ok(bytes.includes(Buffer.from('Test pack')));assert.equal((await fetch(base+'/api/order-invoice/'+mixed.body.id)).status,404);assert.equal((await fetch(base+'/api/order-invoice/'+mixed.body.id+'?token='+'a'.repeat(64))).status,404);assert.equal((await fetch(base+'/api/order-invoice/'+order.body.id,{headers:{Cookie:sc}})).status,200);
const mixedRecord=(await call('admin/dashboard',undefined,sc)).body.orders.find(x=>x.id===mixed.body.id);assert.equal(mixedRecord.items.length,2);
assert.equal((await call('product')).body.packs.find(x=>x.key===draft.key).stock,6);
assert.equal((await call('admin/order',{id:mixed.body.id,status:'cancelled'},sc)).status,200);
assert.equal((await call('product')).body.packs.find(x=>x.key===draft.key).stock,8);
assert.equal((await call('admin/pack',{name:'Unauthorized',price:1,stock:1,reason:'QA'},c)).status,401);
assert.equal((await call('admin/review/nutrition-en.webp')).status,401);
const newAccount={name:'Activation QA',displayName:'QA',email:'activation@example.test',password:'ActivationTest123!',confirm:'ActivationTest123!',terms:true};
assert.equal((await call('register',{...newAccount,terms:false})).status,400);
const fresh=await call('register',newAccount);assert.equal(fresh.status,200);assert.ok(fresh.body.activationUrl);
const duplicate=await call('register',newAccount);assert.equal(duplicate.status,200);assert.ok(duplicate.body.activationUrl);assert.equal((await call('register',{...newAccount,password:'DifferentPass123!',confirm:'DifferentPass123!'})).status,400);
assert.equal((await call('login',{email:newAccount.email,password:'WrongPassword123!'})).status,401);
const unverified=await call('login',{email:newAccount.email,password:newAccount.password});assert.equal(unverified.status,200);assert.ok(unverified.body.activationUrl);assert.equal(unverified.cookie,undefined);
const activationToken=unverified.body.activationUrl.split('token=')[1];assert.equal((await call('verify',{token:activationToken})).status,200);
const signedIn=await call('login',{email:newAccount.email,password:newAccount.password,guestQty:0});assert.equal(signedIn.status,200);assert.equal(signedIn.body.user.email,newAccount.email);assert.equal(signedIn.body.user.displayName,'QA');const changed=await call('profile',{name:'Activation QA',displayName:'Preferred Name',phone:''},signedIn.cookie);assert.equal(changed.body.user.displayName,'Preferred Name');assert.equal((await call('me',undefined,signedIn.cookie)).body.user.displayName,'Preferred Name');assert.ok(signedIn.cookie);
const feedback={name:'Test',email:'test@example.test',topic:'Review',company:'Sample',message:'Product feedback'};
assert.equal((await call('contact',{...feedback,message:''})).status,400);
assert.equal((await call('contact',feedback)).status,200);
assert.equal((await call('contact',{name:'Test',email:'test@example.test',division:'Education',message:'Demo'})).status,200);
assert.equal((await fetch(base+'/')).status,200);assert.equal((await fetch(base+'/images/logo.webp')).status,200);
}finally{if(s){s.kill();await new Promise(r=>s.on('exit',r))}rmSync(dir,{recursive:true,force:true})}
});
