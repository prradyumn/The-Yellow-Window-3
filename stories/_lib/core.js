/* Carousel book engine, shared by every story.
   The story file fills Book.H (scene handlers, keyed by section data-id), Book.LINES (voice lines),
   Book.DEPTH (which paintings get the 3D depth layer) and Book.IMGS (images to preload), then calls Book.boot().
   Sections: <section class="sc" data-id="..."> ; data-cont = flows on from the previous one (same chapter);
   data-push="x y" = where the camera pushes in when moving on to a data-cont page; data-tr="name" = custom transition (Book.TR). */
window.Book=(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const B={$,$$,H:{},LINES:{},DEPTH:{},IMGS:[],TR:{},VOICE:{}};
const RM=B.RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const st=B.st={cur:0,busy:false,started:false,loaded:false,tm:[],nav:0,dir:1};
let app,book,SC,T,CH;
const later=B.later=(fn,s)=>{const t=setTimeout(fn,s*1000);st.tm.push(t);return t};
const scene=B.scene=id=>SC.find(s=>s.dataset.id===id);
const here=B.here=sc=>SC[st.cur]===sc;

/* ---------- fit any phone ---------- */
function fit(){
  const W=innerWidth,H=innerHeight,w=W<=H*.62?W:Math.round(H*.5625),u=w/1080,hu=H/u;
  app.style.width=w+'px';app.style.height=H+'px';
  const r=document.documentElement.style;r.setProperty('--u',u+'px');
  book.style.perspective=Math.round(w*2.6)+'px';
  const ts=Math.max(1,Math.min(1.15,1+(hu-1950)/400));r.setProperty('--ts',ts);const extra=(ts-1)*300,fs=Math.min(1,(hu-640-extra)/988);
  $$('.sc>.body>.fr').forEach(f=>{f.style.width=`calc(${988*fs}*var(--u))`;f.style.alignSelf='center'});
  B.fs=fs;B.onFit&&B.onFit();
  if(window.GL&&GL.ok)GL.resize();
}

/* ---------- sound, made in code ---------- */
const S=B.S={on:true,ctx:null,nb:null,
  init(noResume){if(!this.ctx){try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();const n=this.ctx.sampleRate*2,b=this.ctx.createBuffer(1,n,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.nb=b}catch(e){return}}if(!noResume&&this.ctx&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})},
  ok(){return this.on&&this.ctx&&this.ctx.state==='running'},
  noise(dur,type,f0,f1,g,q=1,t0=0){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();s.buffer=this.nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g,t+Math.min(.04,dur/3));a.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(a).connect(c.destination);s.start(t,Math.random());s.stop(t+dur+.05)},
  tone(f0,f1,dur,g,type='sine',t0=0){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a).connect(c.destination);o.start(t);o.stop(t+dur+.05)},
  turn:null,loadFx(){try{if(this.turn||!window.SFX_DATA||!this.ctx)return;const bin=atob(SFX_DATA.turn),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);this.ctx.decodeAudioData(u.buffer,b=>{this.turn=b},()=>{})}catch(e){}},
  flip(){if(!this.ok())return;if(this.turn){const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=this.turn;s.playbackRate.value=.94+Math.random()*.12;g.gain.value=1.15;s.connect(g).connect(c.destination);s.start();return}this.noise(.5,'bandpass',420,2600,.26,.7);this.noise(.16,'lowpass',800,260,.14,1,.42)},
  whoosh(){this.noise(.8,'bandpass',260,1400,.12,.6)},
  chalk(d=1.2){for(let i=0;i<d/.065;i++)if(Math.random()<.8)this.noise(.03+Math.random()*.05,'highpass',2600,4800,.07+Math.random()*.08,1,i*.065)},
  scratch(d=.6){for(let i=0;i<d/.05;i++)this.noise(.06,'bandpass',1800,2600,.1,2,i*.05)},
  pen(d=1){for(let i=0;i<d/.08;i++)if(Math.random()<.7)this.noise(.06+Math.random()*.05,'bandpass',900+Math.random()*500,1300,.05,1.4,i*.08)},
  thud(v=1){this.tone(150,42,.22,.5*v);this.noise(.1,'lowpass',500,120,.25*v)},
  tap(v=1){this.noise(.025,'bandpass',1500,1200,.3*v,3);this.tone(900,600,.03,.05*v,'triangle')},
  click(){this.noise(.03,'highpass',2400,3000,.45);this.tone(1900,1200,.03,.07,'square');this.noise(.05,'highpass',2000,2600,.35,1,.08)},
  tick(){this.noise(.015,'highpass',3000,3500,.3);this.tone(2400,2000,.02,.04,'square')},
  chime(){[523,659,784,1047].forEach((f,i)=>this.tone(f,f,1.4,.09,'sine',i*.12))},
  ting(){const f=[1047,1175,1319,1568,1760][Math.floor(Math.random()*5)];this.tone(f,f,.6,.035,'sine')},
  bell(){for(let i=0;i<7;i++){this.tone(880,880,.12,.06,'triangle',i*.11);this.tone(1320,1320,.12,.03,'triangle',i*.11)}},
  buzz(n=2){for(let i=0;i<n;i++){this.tone(170,165,.32,.16,'sawtooth',i*.5);this.noise(.32,'lowpass',300,200,.08,1,i*.5)}},
  pop(){this.tone(320,900,.09,.12,'sine');this.noise(.05,'bandpass',1200,2400,.08,2)},
  giggle(){for(let i=0;i<6;i++)this.tone(700+Math.random()*250,600+Math.random()*200,.08,.025,'triangle',i*.11+Math.random()*.03)},
  rip(){this.noise(.35,'bandpass',600,3200,.2,.8)},
  cheer(){this.noise(1.6,'bandpass',700,1100,.16,.5);for(let i=0;i<12;i++)this.noise(.05,'highpass',2000,2600,.06,1,.1+i*.11)},
  static(d=1){this.noise(d,'highpass',3000,5000,.08,.5)},
  scrib:null,
  scribble(on,v=0){if(!this.ok())return;const c=this.ctx;
    if(on&&!this.scrib){const s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();s.buffer=this.nb;s.loop=true;f.type='bandpass';f.frequency.value=1700;f.Q.value=.9;a.gain.value=0;s.connect(f).connect(a).connect(c.destination);s.start();this.scrib={s,a}}
    if(this.scrib){this.scrib.a.gain.setTargetAtTime(on?v*(.75+Math.random()*.5):0,c.currentTime,.05);if(!on){const k=this.scrib;this.scrib=null;setTimeout(()=>{try{k.s.stop()}catch(e){}},300)}}}
};

/* ---------- voiceover: vo/<key>.mp3 if present, else the phone's own voice ---------- */
const lineText=k=>{const l=B.LINES[k];return typeof l==='string'?l:l&&l.t};
const VO=B.VO={mode:'tts',buf:{},el:{},src:null,t:0,voice:null,
  async load(){const keys=Object.keys(B.LINES);let missing=false;if(!S.ctx)S.init(true);S.loadFx();
    try{if(!window.VO_DATA)throw 0;const dec=b=>{const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Promise((ok,no)=>S.ctx.decodeAudioData(u.buffer,ok,no))};
      await Promise.all(keys.map(async k=>{if(VO_DATA[k])this.buf[k]=await dec(VO_DATA[k])}));this.mode='buf';return}catch(e){}
    try{const r=await fetch(`vo/${keys[0]}.mp3`);if(!r.ok){missing=true;throw 0}
      await Promise.all(keys.map(async k=>{try{const b=await (await fetch(`vo/${k}.mp3`)).arrayBuffer();this.buf[k]=await S.ctx.decodeAudioData(b)}catch(e){}}));this.mode='buf';return}catch(e){}
    if(!missing&&location.protocol==='file:')try{await new Promise((ok,no)=>{const a=new Audio();a.preload='auto';a.oncanplaythrough=ok;a.onerror=no;a.src=`vo/${keys[0]}.mp3`;setTimeout(no,2500)});keys.forEach(k=>{const a=new Audio(`vo/${k}.mp3`);a.preload='auto';this.el[k]=a});this.mode='el';return}catch(e){}
    this.mode='tts';this.pick();if('speechSynthesis' in window)speechSynthesis.onvoiceschanged=()=>this.pick()},
  pick(){if(!('speechSynthesis' in window))return;const v=speechSynthesis.getVoices();this.voice=v.find(x=>/en[-_]IN/i.test(x.lang)&&/female|heera|veena|neerja|isha|raveena|google/i.test(x.name))||v.find(x=>/en[-_]IN/i.test(x.lang))||v.find(x=>/en[-_]GB/i.test(x.lang))||null},
  play(k,delay=0){this.stop();return new Promise(done=>{let fin=false;const res=()=>{if(fin)return;fin=true;if(this.res===res)this.res=null;done()};this.res=res;const text=lineText(k);if(!S.on||!text){res();return}
    if(this.mode==='buf'&&this.buf[k]&&S.ctx){const c=S.ctx,s=c.createBufferSource(),g=c.createGain();g.gain.value=1.1;s.buffer=this.buf[k];s.connect(g).connect(c.destination);s.onended=()=>res();s.start(c.currentTime+delay);this.src=s;return}
    const go=()=>{if(this.mode==='el'&&this.el[k]){const a=this.el[k];a.currentTime=0;a.onended=()=>res();a.play().catch(()=>res());this.src=a;return}
      const fall=(text.split(' ').length*.46+1.4)*1000;
      if(!('speechSynthesis' in window)){this.t2=setTimeout(res,fall*.6);return}
      const u=new SpeechSynthesisUtterance(text),who=(B.LINES[k]&&B.LINES[k].v)||'n',p=B.VOICE[who]||{};u.lang='en-IN';u.rate=p.rate||.9;u.pitch=p.pitch||1.03;if(this.voice)u.voice=this.voice;u.onend=u.onerror=()=>res();speechSynthesis.speak(u);this.t2=setTimeout(res,fall)};
    if(delay)this.t=setTimeout(go,delay*1000);else go()})},
  stop(){clearTimeout(this.t);clearTimeout(this.t2);const r=this.res;this.res=null;r&&r();const s=this.src;this.src=null;try{if(s){if(s.stop)s.stop();else{s.pause()}}}catch(e){}if('speechSynthesis' in window&&this.mode==='tts')speechSynthesis.cancel()}};
const HAND=B.HAND='M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z';

/* ---------- page states ---------- */
const aw=B.aw=(sc,on)=>{sc.classList.toggle('await',on);if(!on)sc.classList.remove('poked')};
const unready=B.unready=sc=>{st.nav++;sc.classList.remove('ready');app.classList.remove('rdy')};
let coachSeen=false;try{coachSeen=sessionStorage.getItem('bk-coach')==='1'}catch(e){}
/* handwriting: every .w line in scope writes itself in, left to right */
function writeIn(scope,delay=.2,filter){let d=delay;
  $$('.w',scope).forEach(el=>{if(!el.closest('.txt,.say')||(filter&&!filter(el)))return;   // captions only; art overlays are revealed by B.wipeif(el.classList.contains('cw')||!el.textContent.trim())return;
    const bb=el.closest('.bub');if(bb&&!bb.classList.contains('plain')&&bb.__n!==st.nav){bb.__n=st.nav;if(RM)gsap.set(bb,{opacity:1,scale:1});else gsap.fromTo(bb,{opacity:0,scale:.88},{opacity:1,scale:1,duration:.32,delay:Math.max(0,d-.12),ease:'back.out(2)',transformOrigin:bb.classList.contains('l')?'22% 0%':'82% 0%'})}
    if(RM){el.style.setProperty('--r','120%');return}
    const dur=Math.min(1.5,.35+el.textContent.length*.034);gsap.fromTo(el,{'--r':'-12%'},{'--r':'120%',duration:dur,delay:d,ease:'none'});d+=dur*.85});
  return d}
B.writeIn=writeIn;
B.setLine=(el,text,delay=0)=>{el.textContent=text;if(!text)return 0;const dur=Math.min(1.5,.3+text.length*.034);if(RM){el.style.setProperty('--r','120%');return 0}gsap.fromTo(el,{'--r':'-12%'},{'--r':'120%',duration:dur,delay,ease:'none'});return delay+dur};
/* reveal any element (chalk text image, a drawing) with the same left-to-right wipe */
B.wipe=(el,delay=0,dur=1,snd)=>{if(typeof el==='string')el=$(el);if(!el)return;if(RM){el.style.setProperty('--r','120%');return}gsap.fromTo(el,{'--r':'-12%'},{'--r':'120%',duration:dur,delay,ease:'none',onStart:()=>snd&&snd(dur)})};
B.hide=els=>[].concat(els).forEach(e=>{if(typeof e==='string')e=$(e);e&&e.style.setProperty('--r','-12%')});
const ready=B.ready=(sc,s,vo)=>{const nav=st.nav;Promise.all([new Promise(r=>later(r,s)),vo||0]).then(()=>{if(st.nav!==nav||!here(sc))return;sc.classList.add('ready');sc.__rt=performance.now();app.classList.add('rdy');app.classList.toggle('back',st.cur>0);
  if(!coachSeen&&!sc.classList.contains('await')){coachSeen=true;try{sessionStorage.setItem('bk-coach','1')}catch(e){}$('#coach').classList.add('on')}})};
/* run fn once the time has passed and the voice has finished (then an optional pause), if the reader is still here */
const after=B.after=(sc,s,vo,fn,pause=0)=>{const nav=st.nav;Promise.all([new Promise(r=>later(r,s)),vo||0]).then(()=>pause&&new Promise(r=>later(r,pause))).then(()=>{if(st.nav!==nav||!here(sc)||st.busy)return;fn()})};
/* no tap needed: move on by itself. Coming back to a page, wait for a tap instead */
const auto=B.auto=(sc,s,vo,pause=1)=>{if(st.dir<0){ready(sc,s,vo);return}after(sc,s,vo,()=>go(st.cur+1),pause)};
B.kb=(sc,to=1.08)=>{$$('.kb',sc).forEach(i=>{if(!RM)gsap.fromTo(i,{scale:1},{scale:to,duration:12,ease:'none'})})};
B.cue=(sc,text)=>{const c=$('.act .cue',sc);if(c)c.textContent=text||''};

/* pen strokes in an svg, in its real pixel space (paths written in a 0-100 box), so the dash reveal is exact */
B.strokes=(svg,paths,{dur=.6,gap=.12,ease='power2.inOut',snd=d=>S.scratch(d),cb}={})=>{svg.innerHTML='';
  let w=svg.clientWidth,h=svg.clientHeight;if(!w||!h){w=h=100}svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const sc=d=>d.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g,(m,x,y)=>(x*w/100).toFixed(1)+' '+(y*h/100).toFixed(1));
  svg.innerHTML=paths.map(d=>`<path d="${sc(d)}"/>`).join('');
  const ps=[...svg.querySelectorAll('path')];ps.forEach(p=>{const L=p.getTotalLength()+2;p.style.strokeDasharray=L+' '+L;p.style.strokeDashoffset=RM?0:L});
  if(RM){cb&&cb();return null}const tl=gsap.timeline({onComplete:cb});
  ps.forEach((p,k)=>tl.to(p,{strokeDashoffset:0,duration:dur,ease,onStart:()=>snd&&snd(dur)},k?'+='+gap:0));return tl};
B.TICK=['M20 56 Q29 65 40 77 Q58 44 84 18'];B.CROSS=['M23 21 Q49 49 80 81','M79 20 Q53 50 22 83'];

/* chalk dust / crumbs: a quick particle burst over an element. x,y in % of el */
B.burst=(el,{x=50,y=50,n=40,color='#f3ecd2',spread=1,up=0,size=1,life=1.2}={})=>{if(RM)return;const c=document.createElement('canvas');c.className='dust';el.appendChild(c);
  const w=c.width=el.clientWidth*2,h=c.height=el.clientHeight*2,g=c.getContext('2d'),P=[];
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(.4+Math.random())*spread*w*.012;P.push({x:x/100*w,y:y/100*h,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up*w*.01,r:(1+Math.random()*3)*size*w/540,l:life*(.6+Math.random()*.6)})}
  const t0=performance.now();const f=t=>{const e=(t-t0)/1000;g.clearRect(0,0,w,h);let alive=0;
    for(const p of P){if(e>p.l)continue;alive++;const k=e/p.l;p.x+=p.vx;p.y+=p.vy;p.vy+=w*.0006;p.vx*=.97;g.globalAlpha=1-k;g.fillStyle=color;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()}
    if(alive)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f)};

/* ---------- progress bars: one per chapter ---------- */
function bars(){$$('#bars b').forEach((b,i)=>b.style.width=i<=CH[st.cur]?'100%':'0');const dark=!!SC[st.cur].dataset.dark;$('#bars').classList.toggle('dark',dark);$('#snd').classList.toggle('dark',dark);try{history.replaceState(null,'','#scene-'+(st.cur+1))}catch(e){}}

/* ---------- turning pages ---------- */
function show(n){SC.forEach((s,i)=>s.classList.toggle('on',i===n));st.cur=n;bars();enter(n)}
const go=B.go=n=>{
  if(st.busy||n===st.cur||n<0||n>=T)return;
  const a=SC[st.cur],b=SC[n],fwd=n>st.cur;st.dir=fwd?1:-1;st.busy=true;leave(st.cur);
  const fade=a.dataset.fade||b.dataset.fade||Math.abs(n-st.cur)>1;
  b.classList.add('on');
  const fx=[...$$(':scope>.shade,:scope>.curl,:scope>.cast',a),...$$(':scope>.shade,:scope>.curl,:scope>.cast',b)];
  const done=()=>{a.classList.remove('on','ready');gsap.set([a,b],{clearProps:'transform,opacity,zIndex,transformOrigin,filter,clipPath'});gsap.set(fx,{opacity:0});st.cur=n;st.busy=false;bars();enter(n)};
  if(RM){done();return}
  const tr=fwd&&n===st.cur+1&&B.TR[b.dataset.tr];
  if(tr){tr(a,b,done);return}
  if(fwd&&n===st.cur+1&&'cont' in b.dataset){   // same chapter: the camera pushes into the picture and comes out on the next one
    const o=B.pushOrigin(a);S.whoosh();gsap.set(b,{zIndex:2,opacity:1});gsap.set(a,{zIndex:3,transformOrigin:o});
    gsap.timeline({onComplete:done})
      .to(a,{scale:2.4,duration:1.15,ease:'power2.in'},0)
      .to(a,{opacity:0,duration:.5,ease:'power1.in'},.55)
      .fromTo(b,{scale:1.12},{scale:1,duration:1.4,ease:'power2.out'},.5);
    return}
  if(fade){S.whoosh();gsap.set(b,{zIndex:3,opacity:0});gsap.set(a,{zIndex:2});gsap.to(b,{opacity:1,duration:.9,ease:'power1.inOut',onComplete:done});gsap.fromTo(b,{scale:1.05},{scale:1,duration:1.3,ease:'power2.out'});return}
  S.flip();S.chalk(.82);const D=1.05,q=(sc,c)=>$(':scope>.'+c,sc);
  if(fwd){gsap.set(a,{zIndex:3});gsap.set(b,{zIndex:2});
    gsap.timeline({onComplete:done})
      .to(a,{rotationY:-6,duration:.13,ease:'power1.out'})                                   // the corner is lifted
      .to(a,{rotationY:-100,duration:D,ease:'power2.inOut'})
      .to(a,{keyframes:{skewY:[0,-2.4,-1,0]},duration:D,ease:'none'},'<')                  // the paper flexes as it turns
      .fromTo(q(a,'curl'),{opacity:0,xPercent:40},{opacity:1,xPercent:-30,duration:D,ease:'power1.inOut'},'<')  // light slides across the bend
      .fromTo(q(a,'shade'),{opacity:0},{opacity:.35,duration:D,ease:'power2.in'},'<')
      .fromTo(q(b,'shade'),{opacity:.55},{opacity:0,duration:D,ease:'power2.inOut'},'<')
      .fromTo(q(b,'cast'),{opacity:0,xPercent:340},{opacity:1,xPercent:0,duration:D*.9,ease:'power2.inOut'},'<')  // its shadow sweeps over the next page
      .to(q(b,'cast'),{opacity:0,duration:.22},'>-.15')
      .fromTo(b,{scale:.97},{scale:1,duration:D+.13,ease:'power2.out'},0);
  }else{gsap.set(b,{zIndex:3});gsap.set(a,{zIndex:2});
    gsap.timeline({onComplete:done})
      .fromTo(b,{rotationY:-100},{rotationY:1.5,duration:D,ease:'power2.inOut'})
      .to(b,{rotationY:0,duration:.18,ease:'power1.out'})
      .to(b,{keyframes:{skewY:[0,-2,-.8,0]},duration:D,ease:'none'},0)
      .fromTo(q(b,'shade'),{opacity:.35},{opacity:0,duration:D},0)
      .fromTo(q(a,'shade'),{opacity:0},{opacity:.5,duration:D},0)
      .fromTo(q(a,'cast'),{opacity:0,xPercent:0},{opacity:1,xPercent:340,duration:D,ease:'power2.inOut'},0)
      .to(q(a,'cast'),{opacity:0,duration:.2},'>-.15')}
};
/* the point inside page a that data-push="x y" names (as % of its picture frame) */
B.pushOrigin=(a,spec)=>{const [px,py]=(spec||a.dataset.push||'50 50').split(' ').map(Number),f=$(':scope>.body>.fr',a)||a,ar=a.getBoundingClientRect(),fr=f.getBoundingClientRect();
  return `${fr.left-ar.left+fr.width*px/100}px ${fr.top-ar.top+fr.height*py/100}px`};
function forward(){if(st.busy||!st.started)return;$('#coach').classList.remove('on');const sc=SC[st.cur],h=B.H[sc.dataset.id];if(h&&h.beat&&h.beat(sc)){if(sc.classList.contains('await'))B.poke(sc);return}go(st.cur+1)}
/* ---------- nudges: nobody should ever feel stuck ----------
   idle (5 s with no touch on a page that is waiting) → the cue pill bounces, the hand speeds up, [data-tgt] targets glow;
   a tap in the wrong place on a page that needs a specific action → the target is poked; 12 s idle → the tap coach comes back */
B.poke=sc=>{sc.classList.add('poked','idle');S.tap(.6);const t=$$('[data-tgt]',sc).filter(e=>e.offsetParent);t.forEach(e=>{e.classList.remove('poke');void e.offsetWidth;e.classList.add('poke')});
  const p=$$('.ptr',sc);if(!RM&&p.length)gsap.fromTo(p,{scale:1},{scale:1.25,duration:.16,yoyo:true,repeat:3,ease:'power1.inOut'});const hn=$('.hint',sc);if(!RM&&hn)gsap.fromTo(hn,{x:-10},{x:0,duration:.6,ease:'elastic.out(1,.3)'})};
let lastAct=0;
function idleWatch(){const now=performance.now(),sc=SC&&SC[st.cur];if(!sc)return;
  if(!st.started||st.busy){sc.classList.remove('idle');app.classList.remove('idle');return}
  const wait=sc.classList.contains('ready')||sc.classList.contains('await'),since=now-Math.max(lastAct,sc.__rt||0),on=wait&&since>5000;
  sc.classList.toggle('idle',on);app.classList.toggle('idle',on&&app.classList.contains('rdy'));
  if(on&&since>12000&&!sc.classList.contains('await')&&sc.classList.contains('ready')&&!sc.classList.contains('end'))$('#coach').classList.add('on')}
function back(){if(st.busy||!st.started)return;const h=B.H[SC[st.cur].dataset.id];if(h&&h.back&&h.back(SC[st.cur]))return;
  const c=CH[st.cur],start=k=>CH.indexOf(k);go('cont' in SC[st.cur].dataset?start(c):start(c-1))}   // back = start of this chapter, or of the one before
B.forward=forward;B.back=back;

function enter(n){const sc=SC[n],h=B.H[sc.dataset.id];st.nav++;sc.classList.remove('ready','await','idle','poked');sc.__rt=performance.now();app.classList.remove('idle');app.classList.remove('rdy');h&&h.enter&&h.enter(sc);glEnter(sc)}
function leave(n){st.tm.forEach(clearTimeout);st.tm=[];st.nav++;VO.stop();S.scribble(false);app.classList.remove('rdy');$('#coach').classList.remove('on');const sc=SC[n],h=B.H[sc.dataset.id];sc.classList.remove('idle','poked');app.classList.remove('idle');$$('.kb',sc).forEach(i=>gsap.killTweensOf(i));h&&h.leave&&h.leave(sc);if(G())GL.freeze()}

/* ---------- 3D layer (gl.js); the book works without it ---------- */
const G=B.G=()=>window.GL&&GL.ok?GL:null;
/* DEPTH[id] = ['depth map name', optional img selector, optional {amp,focus}]; a scene can turn it off with h.noDepth(sc) */
function glEnter(sc){const g=G();if(!g)return;const id=sc.dataset.id,c=B.DEPTH[id],h=B.H[id],el=g.el&&g.el();if(el)gsap.set(el,{clearProps:'transform'});
  if(c&&!(h&&h.noDepth&&h.noDepth(sc)))g.depth($(c[1]||'.fr>img.art',sc),c[0],c[2]||{});else g.idle()}
B.glEnter=glEnter;

/* ---------- start ---------- */
function begin(){if(st.started||!st.loaded)return;S.init();if(G())GL.enableTilt();if(VO.mode==='tts'&&'speechSynthesis' in window){try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}st.started=true;const s=$('#start');s.style.pointerEvents='none';
  if(RM){gsap.to(s,{opacity:0,duration:.8,onComplete:()=>s.remove()})}else{const cam=$('.cam',s),bk=$('.bk',s),sh=$('.shd',s),cv=$('.cvr',s);const ct=$('.ct',s);[bk,sh,ct].forEach(e=>{const t=getComputedStyle(e).transform;e.style.animation='none';if(t&&t!=='none')e.style.transform=t});S.flip();gsap.set(cam,{rotationX:34,rotationZ:0,scale:1,y:0});gsap.timeline({onComplete:()=>s.remove()}).to(ct,{opacity:0,duration:.3,ease:'power1.in'},0).to(cam,{rotationX:0,rotationZ:4,scale:2.75,y:s.clientHeight*.17,duration:1.3,ease:'power2.inOut'},.05).to(cv,{rotationY:-166,duration:.95,ease:'power2.inOut'},.12).to(s,{opacity:0,duration:.45,ease:'power1.inOut'},1.0)}
  const m=/^#scene-(\d+)$/.exec(location.hash);show(m?Math.min(T,Math.max(1,+m[1]))-1:0)}
B.restart=()=>{st.dir=1;B.onRestart&&B.onRestart();go(0);st.dir=1};

B.boot=()=>{
  app=$('#app');book=$('#book');SC=B.SC=$$('.sc',book);T=SC.length;
  CH=[];{let c=-1;SC.forEach(s=>{if(!('cont' in s.dataset))c++;CH.push(c)})}B.CH=CH;
  $('#bars').innerHTML=Array.from({length:CH[T-1]+1},()=>'<i><b></b></i>').join('');
  $('#snd').onclick=e=>{e.stopPropagation();S.on=!S.on;const b=$('#snd');b.setAttribute('aria-pressed',S.on);b.setAttribute('aria-label',S.on?'Sound on':'Sound off');$('#sndw').style.opacity=S.on?1:.15;if(!S.on){S.scribble(false);VO.stop()}};
  $$('.hint i').forEach(i=>i.outerHTML=`<svg class="fgr" viewBox="0 0 24 24" aria-hidden="true"><path d="${HAND}" fill="currentColor"/></svg>`);
  $$('.ptr').forEach(p=>p.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HAND}" fill="#fff" stroke="#302921" stroke-width=".8" stroke-linejoin="round"/></svg>`);
  $('#coach svg').innerHTML=`<path d="${HAND}" fill="#fff5e2"/>`;
  let pd=null;
  book.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY};lastAct=performance.now();const sc=SC[st.cur];sc.classList.remove('idle');app.classList.remove('idle')});
  addEventListener('keydown',()=>{lastAct=performance.now()});setInterval(idleWatch,400);
  book.addEventListener('pointerup',e=>{if(!pd)return;const dx=e.clientX-pd.x,dy=e.clientY-pd.y;pd=null;
    if(e.target.closest('[data-nogo]'))return;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.2){dx<0?forward():back();return}
    if(Math.hypot(dx,dy)>12||e.target.closest('button'))return;
    const r=app.getBoundingClientRect();if((e.clientX-r.left)/r.width<.22&&st.cur>0)back();else forward()});
  addEventListener('keydown',e=>{if(!st.started){if(e.key==='Enter'||e.key===' ')begin();return}
    if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'){e.preventDefault();forward()}if(e.key==='ArrowLeft'||e.key==='PageUp')back()});
  addEventListener('hashchange',()=>{const m=/^#scene-(\d+)$/.exec(location.hash);if(m&&st.started&&+m[1]-1!==st.cur)go(Math.min(T,Math.max(1,+m[1]))-1)});
  const again=$('#again');if(again)again.onclick=e=>{e.stopPropagation();B.restart()};
  const copy=$('#copy');if(copy)copy.onclick=e=>{e.stopPropagation();const url=location.href.split('#')[0];
    (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>copy.textContent='Link copied').catch(()=>copy.textContent='Copy from the address bar')};
  $('#start').onclick=begin;
  $$('.w').forEach(e=>e.style.setProperty('--r','-12%'));
  fit();addEventListener('resize',fit);
  let got=0;const imgs=B.IMGS;
  Promise.all([...imgs.map(src=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>{got++;$('#ld').textContent=`Opening… ${Math.round(got/imgs.length*100)}%`;r()};i.src=src})),
    document.fonts?Promise.all([document.fonts.load('700 40px Caveat'),document.fonts.load('400 40px Caveat'),document.fonts.load('40px "Patrick Hand"')]).catch(()=>{}):0])
   .then(()=>{VO.load();st.loaded=true;$('#ld').textContent='Turn your sound on.';fit()});
};
return B})();
