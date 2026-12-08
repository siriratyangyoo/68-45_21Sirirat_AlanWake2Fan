(function(){
  var rm=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var V=".view:not(#home) ";
  var sel=[".tl li",".score",".stores .panel",".cases .case",".entry",".bar",".shot",".pair figure"].map(function(x){return V+x}).join(",");
  var tg=[].slice.call(document.querySelectorAll(sel));
  function countUp(el){
    var m=el.dataset.f.match(/^(\d+(?:\.\d+)?)(.*)$/);if(!m)return;
    var end=parseFloat(m[1]),dec=(m[1].split(".")[1]||"").length,t0=null;
    function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/900),e=1-Math.pow(1-p,3);el.textContent=(end*e).toFixed(dec)+m[2];if(p<1)requestAnimationFrame(f)}
    requestAnimationFrame(f);
  }
  if(rm||!("IntersectionObserver" in window)){
    tg.forEach(function(e){e.classList.add("in")});
  }else{
    document.querySelectorAll(V+".score b").forEach(function(b){b.dataset.f=b.textContent.trim();b.textContent=b.dataset.f.replace(/[\d.]+/,"0")});
    var io=new IntersectionObserver(function(es){es.forEach(function(x){
      if(!x.isIntersecting)return;var e=x.target;e.classList.add("in");io.unobserve(e);
      if(e.classList.contains("score"))countUp(e.querySelector("b"));
    })},{threshold:.15});
    tg.forEach(function(e){if(!e.classList.contains("bar"))e.classList.add("reveal");io.observe(e)});
  }
  var bar=document.getElementById("bar");
  function prog(){var h=document.documentElement.scrollHeight-window.innerHeight;bar.style.width=(h>0?Math.min(100,window.scrollY/h*100):0)+"%"}
  window.addEventListener("scroll",prog,{passive:true});window.addEventListener("hashchange",function(){setTimeout(prog,50)});prog();

  var lb=document.getElementById("lb"),li=lb.querySelector("img"),lc=lb.querySelector("p"),lx=lb.querySelector("button"),last=null;
  function openLb(img){var fg=img.closest("figure"),cp=fg&&fg.querySelector("figcaption");
    li.src=img.currentSrc||img.src;li.alt=img.alt;lc.textContent=cp?cp.textContent:img.alt;last=img;
    lb.hidden=false;document.documentElement.style.overflow="hidden";lx.focus()}
  function closeLb(){lb.hidden=true;li.removeAttribute("src");document.documentElement.style.overflow="";if(last)last.focus()}
  document.querySelectorAll([".shot img",".pair img",".banner img",".cols img"].map(function(x){return V+x}).join(",")).forEach(function(i){
    i.classList.add("zoom");i.tabIndex=0;i.setAttribute("role","button");
    i.addEventListener("click",function(){openLb(i)});
    i.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();openLb(i)}});
  });
  lb.addEventListener("click",function(e){if(e.target===lb||e.target===lx)closeLb()});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!lb.hidden)closeLb()});

  var ds=[].slice.call(document.querySelectorAll("#work details.case")),tgl=document.getElementById("tgl");
  function lab(){tgl.textContent=ds.every(function(d){return d.open})?"ปิดทั้งหมด":"เปิดทั้งหมด"}
  tgl.addEventListener("click",function(){var o=!ds.every(function(d){return d.open});ds.forEach(function(d){d.open=o});lab()});
  ds.forEach(function(d){d.addEventListener("toggle",lab)});lab();

  var ents=[].slice.call(document.querySelectorAll("#blog .entry")),box=document.getElementById("chips"),cats=[];
  ents.forEach(function(e){var c=e.querySelector(".tags li").textContent;e.dataset.c=c;if(cats.indexOf(c)<0)cats.push(c)});
  ["ทั้งหมด"].concat(cats).forEach(function(c,i){
    var b=document.createElement("button");b.type="button";b.className="chip";b.textContent=c;b.setAttribute("aria-pressed",i===0?"true":"false");
    b.addEventListener("click",function(){
      box.querySelectorAll(".chip").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});
      ents.forEach(function(e){e.hidden=!(i===0||e.dataset.c===c)});
    });box.appendChild(b);
  });

  var jb=document.getElementById("jump");
  document.querySelectorAll("#info .subh").forEach(function(h){
    var b=document.createElement("button");b.type="button";b.className="chip";b.textContent=h.textContent;
    b.addEventListener("click",function(){h.scrollIntoView({behavior:rm?"auto":"smooth",block:"start"})});jb.appendChild(b);
  });
})();
