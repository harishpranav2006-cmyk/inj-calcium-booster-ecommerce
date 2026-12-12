import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
// Minimal deterministic one-page/multi-page PDF writer; no browser dependency.
const rgb=(r,g,b)=>[r,g,b].map(x=>(x/255).toFixed(3)).join(' ');
const green=rgb(18,59,42), pale=rgb(239,246,236), ink=rgb(32,40,32), grey=rgb(83,100,90);
const esc=s=>String(s??'').normalize('NFKD').replace(/[^\x20-\x7e]/g,'?').replace(/[\\()]/g,'\\$&');
const money=n=>'Rs. '+(Number(n)/100).toFixed(2);
const wrap=(s,n=55)=>{const out=[];for(const word of String(s||'').replace(/\s+/g,' ').split(' ')){if(!out.length||out[out.length-1].length+word.length+1>n)out.push(word.slice(0,n));else out[out.length-1]+=' '+word}return out.slice(0,4)};
export function makeInvoice(o,dataDir){
let logo=null;try{logo=readFileSync(resolve(dataDir,'invoice-logo.jpg'))}catch{}
const objs=[null,null,null,Buffer.from('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'),Buffer.from('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>')];
const add=b=>{objs.push(Buffer.isBuffer(b)?b:Buffer.from(b));return objs.length-1};
const stream=(buf,dict='')=>Buffer.concat([Buffer.from('<< /Length '+buf.length+' '+dict+' >>\nstream\n'),buf,Buffer.from('\nendstream')]);
const logoId=logo?add(stream(logo,'/Type /XObject /Subtype /Image /Width 300 /Height 200 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode')):null;
const pages=[];let addr;try{addr=JSON.parse(o.address)}catch{addr={line:o.address||''}}
const lines=o.items||[],chunks=[];for(let i=0;i<lines.length;i+=7)chunks.push(lines.slice(i,i+7));if(!chunks.length)chunks.push([]);
for(let page=0;page<chunks.length;page++){
 const c=[];const rect=(x,y,w,h,color)=>c.push(color+' rg '+x+' '+(842-y-h)+' '+w+' '+h+' re f');
 const txt=(x,y,t,size=10,bold=false,color=ink)=>c.push('BT /F'+(bold?2:1)+' '+size+' Tf '+color+' rg 1 0 0 1 '+x+' '+(842-y)+' Tm ('+esc(t)+') Tj ET');
 const para=(x,y,t,n=43)=>wrap(t,n).forEach((v,i)=>txt(x,y+i*13,v,9,false,grey));
 if(logoId)c.push('q 105 0 0 70 40 742 cm /Logo Do Q');else txt(40,55,'INJ EXPORTS',22,true,green);
 txt(350,48,'PRO FORMA INVOICE',19,true,green);txt(350,67,'Invoice: INV-'+o.id.replace(/^INJ-/,''),9);txt(350,81,'Order: '+o.id,9);txt(350,95,'Date: '+String(o.created||'').slice(0,10),9);
 txt(40,113,'GLOBAL QUALITY. GLOBAL TRUST.',9,true,green);
 rect(40,127,515,56,pale);txt(52,145,'INJ EXPORTS',13,true,green);txt(52,159,'Global Business & Development Group',10);txt(52,174,'Vellore, Tamil Nadu, India | Seller tax details pending confirmation',9,false,grey);
 rect(40,195,248,105,pale);rect(307,195,248,105,pale);txt(52,212,'Customer details',12,true,green);txt(52,229,o.name,10,true);para(52,243,o.email,44);txt(52,276,o.phone||'',9);
 txt(319,212,'Shipping address',12,true,green);para(319,229,[addr.recipient,addr.line,addr.city,addr.state,addr.pin].filter(Boolean).join(', '),44);
 rect(40,313,515,53,pale);txt(52,330,'Order information',11,true,green);txt(52,346,'Payment: '+o.payment,10);txt(305,346,'Order status: '+o.status,10);txt(52,359,'Payment method: Not connected',9,false,grey);txt(305,359,'Delivery estimate: Not confirmed',9,false,grey);
 rect(40,380,515,25,green);txt(51,396,'#',10,true,'1 1 1');txt(78,396,'Product / pack',10,true,'1 1 1');txt(355,396,'Qty',10,true,'1 1 1');txt(397,396,'Unit price',10,true,'1 1 1');txt(482,396,'Total',10,true,'1 1 1');
 chunks[page].forEach((l,i)=>{const y=405+i*27;if(i%2===0)rect(40,y,515,27,pale);txt(51,y+17,page*7+i+1,9);txt(78,y+12,'INJ Calcium Booster',9,true);txt(78,y+23,String(l.name||'').slice(0,43),8,false,grey);txt(355,y+17,l.qty,9);txt(397,y+17,money(l.price),9);txt(482,y+17,money(l.price*l.qty),9)});
 const end=405+chunks[page].length*27;
 if(page===chunks.length-1){const y=end+18;txt(340,y,'Subtotal',10);txt(470,y,money(o.total),10);txt(340,y+15,'Shipping / tax',10);txt(470,y+15,'Not configured',9);rect(330,y+24,225,27,green);txt(342,y+42,'Order total',11,true,'1 1 1');txt(470,y+42,money(o.total),11,true,'1 1 1')}
 rect(40,700,515,50,pale);txt(52,719,'Review order - no payment collected',11,true,green);txt(52,735,'Not a tax invoice or proof of payment. No real shipment initiated.',9);txt(40,780,'Customer support details pending confirmation.',9,false,grey);txt(482,780,'Page '+(page+1)+' of '+chunks.length,9,false,grey);
 const content=add(stream(Buffer.from(c.join('\n'),'ascii'))),pageId=add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> '+(logoId?'/XObject << /Logo '+logoId+' 0 R >>':'')+' >> /Contents '+content+' 0 R >>');pages.push(pageId)
}
objs[1]=Buffer.from('<< /Type /Catalog /Pages 2 0 R >>');objs[2]=Buffer.from('<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map(i=>i+' 0 R').join(' ')+'] >>');
const parts=[Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n','latin1')],offset=[0];let size=parts[0].length;
for(let i=1;i<objs.length;i++){offset[i]=size;const b=Buffer.concat([Buffer.from(i+' 0 obj\n'),objs[i],Buffer.from('\nendobj\n')]);parts.push(b);size+=b.length}
parts.push(Buffer.from('xref\n0 '+objs.length+'\n0000000000 65535 f \n'+offset.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objs.length+' /Root 1 0 R >>\nstartxref\n'+size+'\n%%EOF\n'));
return Buffer.concat(parts)
}