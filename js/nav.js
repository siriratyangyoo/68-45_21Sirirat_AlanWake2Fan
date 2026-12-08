(function(){
  var ids=["home","about","work","blog","info"];
  var t={home:"Prologue",about:"Story",work:"Systems",blog:"Universe",info:"Info"};
  var art=document.getElementById("art");
  document.querySelectorAll("img[data-art]").forEach(function(i){i.src=art.src});
  var lamp=document.getElementById("lamp");
  lamp.addEventListener("pointermove",function(e){
    var r=lamp.getBoundingClientRect();
    lamp.style.setProperty("--x",(e.clientX-r.left)+"px");
    lamp.style.setProperty("--y",(e.clientY-r.top)+"px");
  });
  function show(){
    var id=location.hash.replace("#","");
    if(ids.indexOf(id)<0)id="home";
    ids.forEach(function(n){document.getElementById(n).classList.toggle("on",n===id)});
    document.querySelectorAll("nav a").forEach(function(a){
      if(a.getAttribute("href")==="#"+id)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    });
    document.title="Sirirat – Alan Wake 2 – "+t[id];
    document.body.dataset.v=id;window.scrollTo(0,0);
  }
  window.addEventListener("hashchange",show);show();
})();
