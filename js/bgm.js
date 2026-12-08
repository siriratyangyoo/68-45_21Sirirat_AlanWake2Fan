(function(){
  var btn=document.getElementById("snd"),lab=btn.querySelector(".t"),hint=document.getElementById("sndh"),gate=document.getElementById("gate"),AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){btn.hidden=true;return}
  var ctx,master,bus,on=false,timer=null;
  function build(){
    ctx=new AC();master=ctx.createGain();master.gain.value=0;
    var comp=ctx.createDynamicsCompressor();master.connect(comp);comp.connect(ctx.destination);
    var len=ctx.sampleRate*3,imp=ctx.createBuffer(2,len,ctx.sampleRate);
    for(var c=0;c<2;c++){var d=imp.getChannelData(c);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.5)}
    var rev=ctx.createConvolver();rev.buffer=imp;var wet=ctx.createGain();wet.gain.value=.55;rev.connect(wet);wet.connect(master);
    bus=ctx.createGain();bus.connect(master);bus.connect(rev);
    var lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=380;lp.Q.value=.7;lp.connect(bus);
    [[55,"sine",.5],[55.7,"sine",.4],[82.41,"triangle",.22],[116.54,"sawtooth",.05],[164.81,"sine",.05]].forEach(function(o){
      var os=ctx.createOscillator(),g=ctx.createGain();os.type=o[1];os.frequency.value=o[0];g.gain.value=o[2];os.connect(g);g.connect(lp);os.start()});
    var lf=ctx.createOscillator(),lg=ctx.createGain();lf.frequency.value=.06;lg.gain.value=160;lf.connect(lg);lg.connect(lp.frequency);lf.start();
    var nb=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),nd=nb.getChannelData(0);
    for(var j=0;j<nd.length;j++)nd[j]=Math.random()*2-1;
    var ns=ctx.createBufferSource();ns.buffer=nb;ns.loop=true;
    var bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=700;bp.Q.value=.4;
    var wg=ctx.createGain();wg.gain.value=.05;
    var wl=ctx.createOscillator(),wlg=ctx.createGain();wl.frequency.value=.09;wlg.gain.value=.03;wl.connect(wlg);wlg.connect(wg.gain);wl.start();
    ns.connect(bp);bp.connect(wg);wg.connect(bus);ns.start();
    ctx.onstatechange=ui;
  }
  var scale=[220,233.08,261.63,329.63,349.23,440,174.61];
  function note(){
    if(!on)return;
    timer=setTimeout(note,5000+Math.random()*7000);
    if(ctx.state!=="running")return;
    var t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
    o.type="sine";o.frequency.value=scale[Math.floor(Math.random()*scale.length)];
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+5);
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+5.2);
  }
  function ui(){
    btn.setAttribute("aria-pressed",on?"true":"false");lab.textContent=on?"เปิด":"ปิด";btn.classList.toggle("on",on);
    if(ctx&&ctx.state==="running")gate.hidden=true;
    hint.hidden=!(on&&ctx&&ctx.state==="suspended"&&!document.hidden)||!gate.hidden;
  }
  function tryResume(){var p=ctx.resume();if(p&&p.catch)p.catch(function(){})}
  function set(v){
    on=v;clearTimeout(timer);
    if(v){
      if(!ctx)build();
      master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(.35,ctx.currentTime,.8);
      tryResume();timer=setTimeout(note,1800);
    }else if(ctx){
      master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,.25);
      setTimeout(function(){if(!on)ctx.suspend()},1200);
    }
    ui();
  }
  btn.addEventListener("click",function(){
    if(on&&ctx&&ctx.state==="suspended"){tryResume();return}
    set(!on);
  });
  var evs=["pointerdown","pointerup","click","keydown","touchend"];
  function gesture(e){
    if(btn.contains(e.target))return;
    if(!on||!ctx)return;
    if(ctx.state==="suspended")tryResume();
    setTimeout(function(){if(ctx.state==="running")evs.forEach(function(x){document.removeEventListener(x,gesture,true)})},300);
  }
  evs.forEach(function(x){document.addEventListener(x,gesture,true)});
  document.addEventListener("visibilitychange",function(){
    if(!ctx)return;
    if(document.hidden)ctx.suspend();else if(on)tryResume();
    ui();
  });
  gate.addEventListener("click",function(){
    if(!on||!ctx)set(true);
    tryResume();gate.hidden=true;ui();
  });
  function showGate(){
    if(on&&ctx&&ctx.state!=="running"&&!document.hidden){gate.hidden=false;hint.hidden=true}
  }
  set(true);
  setTimeout(showGate,500);
})();
