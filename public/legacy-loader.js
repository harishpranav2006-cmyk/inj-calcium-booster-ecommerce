(function () {
  var sources = [
    "https://cdn.jsdelivr.net/npm/lenis@1.3.31/dist/lenis.min.js",
    "https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js",
    "https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js",
    "/app.js"
  ];
  var index = 0;
  function next() {
    if (index >= sources.length) return;
    var script = document.createElement("script");
    script.src = sources[index++];
    script.async = false;
    script.onload = next;
    script.onerror = next;
    document.head.appendChild(script);
  }
  next();
})();
