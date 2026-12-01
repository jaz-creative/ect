// Respect reduced motion: no autoplay, show controls instead.
(function(){
  if(!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  document.querySelectorAll('video.site-video').forEach(function(v){v.removeAttribute('autoplay');v.pause();v.controls=true;});
})();
// Inside a preview frame, email links can blank the page. Show the address instead; on the live site they open normally.
(function(){
  var framed=false; try{framed=window.self!==window.top;}catch(e){framed=true;}
  if(!framed) return;
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="mailto:"],a[href="#"]');
    if(!a) return;
    e.preventDefault();
    var isMail=a.getAttribute('href').indexOf('mailto:')===0;
    var addr=isMail?decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]):'';
    var t=document.getElementById('mail-note');
    if(!t){t=document.createElement('div');t.id='mail-note';t.setAttribute('role','status');document.body.appendChild(t);}
    t.innerHTML=(isMail?'On the live site this opens an email to <strong>'+addr+'</strong>.':'This link is connected when the live site is built.')+' <button type="button">Close</button>';
    t.querySelector('button').onclick=function(){t.remove();};
  });
})();
// MXene layers: sheets that breathe and drift, with a flash every few seconds.
(function(){
  var cv=document.getElementById('mx-layers'); if(!cv||!cv.getContext) return;
  var stage=cv.parentNode; stage.classList.add('is-live');
  var ctx=cv.getContext('2d'), btn=document.getElementById('layers-pause');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // seeded random so the drawing is the same on every visit
  var s=7; function rnd(){ s=(s*16807)%2147483647; return (s-1)/2147483646; }
  var VW=1200,VH=350,N=28,TOP=66,BOT=282,GAP=(BOT-TOP)/(N-1),L=[];
  for(var i=0;i<N;i++){
    var rel=(i-(N-1)/2)/((N-1)/2);
    L.push({base:TOP+i*GAP,p1:rnd()*6.28,p2:rnd()*6.28,a1:1.2+rnd()*1.4,a2:0.4+rnd()*0.7,rel:rel,
      st:0,en:VW,br:[],sp:0.6+rnd()*0.8,op:0.55+0.45*(1-Math.abs(rel))});
  }
  var W=0,H=0,dpr=1,sc=1,sx=1,ox=0;
  function size(){
    var r=stage.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1,2);
    W=r.width; H=r.height; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
    sc=H/VH; sx=sc; var vis=W/sc; ox=vis<VW?VW-vis:0; if(vis>VW){sx=W/VW;ox=0;}
  }
  function yAt(l,x,t){
    var fan=Math.max(0,(x-820)/380); fan=Math.pow(fan,1.6);
    var open=1+0.32*Math.sin(t*0.4);
    var swell=7*Math.sin(x/230-t*0.75+l.rel*0.9)*(0.6+0.4*Math.sin(t*0.21));
    return l.base+swell+l.a1*1.6*Math.sin(x/140+l.p1+t*0.5*l.sp)+l.a2*Math.sin(x/37+l.p2-t*1.1*l.sp)+fan*l.rel*46*open;
  }
  var CYCLE=10.5, FLASH=1.9, t0=performance.now(), paused=false, visible=true, raf=0, tp=0;
  function draw(t){
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H);
    ctx.save(); ctx.scale(sx,sc); ctx.translate(-ox,0); ctx.lineCap='round';
    var ph=(t%CYCLE), fx=-340+(Math.max(0,Math.min(1,(ph-0.4)/FLASH)))*(VW+380);
    fx=-340+ease(Math.max(0,Math.min(1,(ph-0.4)/FLASH)))*(VW+380);
    for(var k=0;k<2;k++){
      if(k===1){ if(ph<0.4||ph>0.4+FLASH) break;
        var g=ctx.createLinearGradient(fx,0,fx+320,0);
        g.addColorStop(0,'rgba(47,164,218,0)'); g.addColorStop(0.7,'rgba(47,164,218,1)'); g.addColorStop(1,'rgba(47,164,218,0)');
        ctx.strokeStyle=g; ctx.lineWidth=2.6; ctx.globalAlpha=1; }
      else { ctx.strokeStyle='#295569'; ctx.lineWidth=1.6; }
      for(var i=0;i<N;i++){ var l=L[i];
        if(k===0) ctx.globalAlpha=l.op;
        ctx.beginPath(); var pen=false;
        for(var x=l.st;x<=l.en;x+=12){
          var inb=false; for(var j=0;j<l.br.length;j++){ if(x>=l.br[j][0]&&x<=l.br[j][1]) inb=true; }
          if(inb){pen=false;continue;}
          var y=yAt(l,x,t); if(!pen){ctx.moveTo(x,y);pen=true;} else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function ease(u){return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;}
  function loop(now){ raf=0; if(paused||!visible) return; draw((now-t0)/1000); raf=requestAnimationFrame(loop); }
  function start(){ if(!raf&&!paused&&visible&&!reduce) raf=requestAnimationFrame(loop); }
  size(); draw(reduce?3:0);
  window.addEventListener('resize',function(){ size(); draw((performance.now()-t0)/1000); });
  if(reduce) return;
  if(btn){ btn.hidden=false; btn.addEventListener('click',function(){
    paused=!paused; btn.setAttribute('aria-pressed',paused?'true':'false');
    btn.setAttribute('aria-label',paused?'Play animation':'Pause animation'); btn.classList.toggle('is-paused',paused);
    if(paused){ tp=performance.now(); } else { t0+=performance.now()-tp; start(); } }); }
  if('IntersectionObserver' in window){ new IntersectionObserver(function(e){ visible=e[0].isIntersecting; start(); }).observe(stage); }
  document.addEventListener('visibilitychange',function(){ visible=!document.hidden; if(visible) start(); });
  start();
})();
