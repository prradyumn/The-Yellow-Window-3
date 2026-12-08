{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app'),book=$('#book'),SC=$$('.sc',book),T=SC.length;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const st={cur:0,busy:false,mark:null,started:false,tm:[]};
try{st.mark=sessionStorage.getItem('yw-mark')}catch(e){}
const scene=id=>SC.find(s=>s.dataset.id===id);
const later=(fn,s)=>{const t=setTimeout(fn,s*1000);st.tm.push(t);return t};

/* ---------- fit any phone ---------- */
function fit(){
  const W=innerWidth,H=innerHeight,w=W<=H*.62?W:Math.round(H*.5625),u=w/1080,hu=H/u;
  app.style.width=w+'px';app.style.height=H+'px';
  const r=document.documentElement.style;r.setProperty('--u',u+'px');
  book.style.perspective=Math.round(w*2.6)+'px';
  const ts=Math.max(1,Math.min(1.15,1+(hu-1950)/400));r.setProperty('--ts',ts);const extra=(ts-1)*300,gs=Math.min(1,(hu-640-extra)/1180),fs=Math.min(1,(hu-640-extra)/988);
  $$('.gv').forEach(g=>{g.style.width=`calc(${988*gs}*var(--u))`;g.style.alignSelf='center'});
  $$('.sc>.body>.fr,.journey .fr').forEach(f=>{f.style.width=`calc(${988*fs}*var(--u))`;f.style.alignSelf='center'});
  [G1,G2].forEach(g=>{if(g&&g.last){gsap.killTweensOf([g.board,g.tilt]);const [i,s,t]=g.last;cam(g,i,s,0,0,t)}});
}

/* ---------- sound, made in code ---------- */
const S={on:true,ctx:null,nb:null,
  make(){this.init(true)},
  init(noResume){if(!this.ctx){try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();const n=this.ctx.sampleRate*2,b=this.ctx.createBuffer(1,n,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.nb=b}catch(e){return}}if(!noResume&&this.ctx&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})},
  ok(){return this.on&&this.ctx&&this.ctx.state==='running'},
  noise(dur,type,f0,f1,g,q=1,t0=0){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();s.buffer=this.nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g,t+Math.min(.04,dur/3));a.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(a).connect(c.destination);s.start(t,Math.random());s.stop(t+dur+.05)},
  tone(f0,f1,dur,g,type='sine',t0=0){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a).connect(c.destination);o.start(t);o.stop(t+dur+.05)},
  flip(){this.noise(.5,'bandpass',420,2600,.26,.7);this.noise(.16,'lowpass',800,260,.14,1,.42)},
  whoosh(){this.noise(.8,'bandpass',260,1400,.12,.6)},
  chalk(d=1.2){for(let i=0;i<d/.065;i++)if(Math.random()<.8)this.noise(.03+Math.random()*.05,'highpass',2600,4800,.07+Math.random()*.08,1,i*.065)},
  scratch(d=.6){for(let i=0;i<d/.05;i++)this.noise(.06,'bandpass',1800,2600,.1,2,i*.05)},
  thud(v=1){this.tone(150,42,.22,.5*v);this.noise(.1,'lowpass',500,120,.25*v)},
  click(){this.noise(.03,'highpass',2400,3000,.45);this.tone(1900,1200,.03,.07,'square');this.noise(.05,'highpass',2000,2600,.35,1,.08)},
  chime(){[523,659,784,1047].forEach((f,i)=>this.tone(f,f,1.4,.09,'sine',i*.12))},
  ting(){const f=[1047,1175,1319,1568,1760][Math.floor(Math.random()*5)];this.tone(f,f,.6,.035,'sine')},
  bell(){for(let i=0;i<7;i++){this.tone(880,880,.12,.06,'triangle',i*.11);this.tone(1320,1320,.12,.03,'triangle',i*.11)}},
  scrib:null,
  scribble(on,v=0){if(!this.ok())return;const c=this.ctx;
    if(on&&!this.scrib){const s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();s.buffer=this.nb;s.loop=true;f.type='bandpass';f.frequency.value=1700;f.Q.value=.9;a.gain.value=0;s.connect(f).connect(a).connect(c.destination);s.start();this.scrib={s,a}}
    if(this.scrib){this.scrib.a.gain.setTargetAtTime(on?v*(.75+Math.random()*.5):0,c.currentTime,.05);if(!on){const k=this.scrib;this.scrib=null;setTimeout(()=>{try{k.s.stop()}catch(e){}},300)}}}
};
$('#snd').onclick=e=>{e.stopPropagation();S.on=!S.on;const b=$('#snd');b.setAttribute('aria-pressed',S.on);b.setAttribute('aria-label',S.on?'Sound on':'Sound off');$('#sndw').style.opacity=S.on?1:.15;if(!S.on){S.scribble(false);VO.stop()}};

/* ---------- voiceover ---------- */
const LINES={cold:'Mira, this is not a house.',mark:'You’re the teacher now. The task was, draw a house. So, mark it.',mark_x:'You marked it wrong. Hold on to that mark.',mark_tick:'You marked it right. Hold on to that mark.',
  slate:'Twenty minutes earlier.',title:'Draw a House.',class:'Art period. Draw a house, twenty minutes. The easiest task of the week.',grid_intro:'Twenty minutes. Thirty children.',grid_mid:'Page twelve, from memory.',grid_mira:'Mira starts last.',
  grid_done:'Twenty-nine drawings. Almost the same house, the one from page twelve of their Class One book.',mira:'But Ma’am, that is my house. We’re the yellow window. Fourth floor.',journey:'Fourth floor. The yellow window. Dinner, homework, a calendar from 2017.',
  look:'She looks out of the window. Not one red roof out there.',cap:'She caps the red pen. And looks at the drawing again.',who:'Twenty-nine children drew a house none of them live in. One drew her own. Who got it wrong?',
  homes:'Same class. New task. Draw the house you live in.',homes_done:'Thirty children. Thirty homes. Not one from page twelve. Every one, with a window someone waits behind.',end:'The Yellow Window. Next time a drawing looks wrong, look out of the window first.'};
const VO={mode:'tts',buf:{},el:{},src:null,t:0,voice:null,
  async load(){const keys=Object.keys(LINES);let missing=false;
    try{const r=await fetch('vo/cold.mp3');if(!r.ok){missing=true;throw 0}const ab=await r.arrayBuffer();if(!S.ctx)S.make();this.buf.cold=await S.ctx.decodeAudioData(ab);
      await Promise.all(keys.filter(k=>k!=='cold').map(async k=>{const b=await (await fetch(`vo/${k}.mp3`)).arrayBuffer();this.buf[k]=await S.ctx.decodeAudioData(b)}));this.mode='buf';return}catch(e){}
    if(!missing)try{await new Promise((ok,no)=>{const a=new Audio();a.preload='auto';a.oncanplaythrough=ok;a.onerror=no;a.src='vo/cold.mp3';setTimeout(no,2500)});keys.forEach(k=>{const a=new Audio(`vo/${k}.mp3`);a.preload='auto';this.el[k]=a});this.mode='el';return}catch(e){}
    this.mode='tts';this.pick();if('speechSynthesis' in window)speechSynthesis.onvoiceschanged=()=>this.pick()},
  pick(){if(!('speechSynthesis' in window))return;const v=speechSynthesis.getVoices();this.voice=v.find(x=>/en[-_]IN/i.test(x.lang)&&/female|heera|veena|neerja|isha|raveena|google/i.test(x.name))||v.find(x=>/en[-_]IN/i.test(x.lang))||v.find(x=>/en[-_]GB/i.test(x.lang))||null},
  play(k,delay=0){this.stop();return new Promise(done=>{let fin=false;const res=()=>{if(fin)return;fin=true;if(this.res===res)this.res=null;done()};this.res=res;if(!S.on||!LINES[k]){res();return}
    if(this.mode==='buf'&&this.buf[k]&&S.ctx){const c=S.ctx,s=c.createBufferSource(),g=c.createGain();g.gain.value=1.1;s.buffer=this.buf[k];s.connect(g).connect(c.destination);s.onended=()=>res();s.start(c.currentTime+delay);this.src=s;return}
    const go=()=>{if(this.mode==='el'&&this.el[k]){const a=this.el[k];a.currentTime=0;a.onended=()=>res();a.play().catch(()=>res());this.src=a;return}
      if(!('speechSynthesis' in window)){res();return}const u=new SpeechSynthesisUtterance(LINES[k]);u.lang='en-IN';u.rate=.9;u.pitch=1.03;if(this.voice)u.voice=this.voice;u.onend=u.onerror=()=>res();speechSynthesis.speak(u);this.t2=setTimeout(res,(LINES[k].split(' ').length*.46+1.4)*1000)};
    if(delay)this.t=setTimeout(go,delay*1000);else go()})},
  stop(){clearTimeout(this.t);clearTimeout(this.t2);const r=this.res;this.res=null;r&&r();const s=this.src;this.src=null;try{if(s){if(s.stop)s.stop();else{s.pause()}}}catch(e){}if('speechSynthesis' in window&&this.mode==='tts')speechSynthesis.cancel()}};
const HAND='M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z';
$$('.hint i').forEach(i=>i.outerHTML=`<svg class="fgr" viewBox="0 0 24 24" aria-hidden="true"><path d="${HAND}" fill="currentColor"/></svg>`);
$$('.ptr').forEach(p=>p.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HAND}" fill="#fff" stroke="#302921" stroke-width=".8" stroke-linejoin="round"/></svg>`);
$('#coach svg').innerHTML=`<path d="${HAND}" fill="#fff5e2"/>`;
const aw=(sc,on)=>sc.classList.toggle('await',on);
const unready=sc=>{st.nav=(st.nav||0)+1;sc.classList.remove('ready');app.classList.remove('rdy')};
let coachSeen=false;try{coachSeen=sessionStorage.getItem('yw-coach')==='1'}catch(e){}

/* ---------- handwriting ---------- */
function writeIn(scope,delay=.2,journey=false){let d=delay;
  $$('.w',scope).forEach(el=>{if(!!el.closest('.journey')!==journey||el.classList.contains('cw')||!el.textContent.trim())return;
    if(RM){el.style.setProperty('--r','120%');return}
    const dur=Math.min(1.5,.35+el.textContent.length*.034);gsap.fromTo(el,{'--r':'-12%'},{'--r':'120%',duration:dur,delay:d,ease:'none'});d+=dur*.85});
  return d}
function setLine(el,text,delay=0){el.textContent=text;if(!text)return;if(RM){el.style.setProperty('--r','120%');return}gsap.fromTo(el,{'--r':'-12%'},{'--r':'120%',duration:Math.min(1.5,.3+text.length*.034),delay,ease:'none'})}
function ready(sc,s,vo){const nav=st.nav;Promise.all([new Promise(r=>later(r,s)),vo||0]).then(()=>{if(st.nav!==nav||SC[st.cur]!==sc)return;sc.classList.add('ready');app.classList.add('rdy');app.classList.toggle('back',st.cur>0);
  if(st.cur===0&&!coachSeen){coachSeen=true;try{sessionStorage.setItem('yw-coach','1')}catch(e){}$('#coach').classList.add('on')}})}
function kb(sc){$$('.kb',sc).forEach(i=>{if(!RM)gsap.fromTo(i,{scale:1},{scale:1.08,duration:12,ease:'none'})})}

/* ---------- progress bars ---------- */
$('#bars').innerHTML=SC.map(()=>'<i><b></b></i>').join('');
function bars(){$$('#bars b').forEach((b,i)=>b.style.width=i<=st.cur?'100%':'0');const dark=!!SC[st.cur].dataset.dark;$('#bars').classList.toggle('dark',dark);$('#snd').classList.toggle('dark',dark);try{history.replaceState(null,'','#scene-'+(st.cur+1))}catch(e){}}

/* ---------- turning pages ---------- */
function show(n){SC.forEach((s,i)=>s.classList.toggle('on',i===n));st.cur=n;bars();enter(n)}
function go(n){
  if(st.busy||n===st.cur||n<0||n>=T)return;
  const a=SC[st.cur],b=SC[n],fwd=n>st.cur;st.dir=fwd?1:-1;st.busy=true;leave(st.cur);
  const fade=a.dataset.fade||b.dataset.fade||Math.abs(n-st.cur)>1;
  b.classList.add('on');
  const fx=[...$$(':scope>.shade,:scope>.curl',a),...$$(':scope>.shade,:scope>.curl',b)];
  const done=()=>{a.classList.remove('on','ready');gsap.set([a,b],{clearProps:'transform,opacity,zIndex'});gsap.set(fx,{opacity:0});st.cur=n;st.busy=false;bars();enter(n)};
  if(RM){done();return}
  if(fade){S.whoosh();gsap.set(b,{zIndex:3,opacity:0});gsap.set(a,{zIndex:2});gsap.to(b,{opacity:1,duration:.9,ease:'power1.inOut',onComplete:done});gsap.fromTo(b,{scale:1.05},{scale:1,duration:1.3,ease:'power2.out'});return}
  S.flip();const D=1.05;
  if(fwd){gsap.set(a,{zIndex:3});gsap.set(b,{zIndex:2});
    gsap.fromTo(a,{rotationY:0},{rotationY:-100,duration:D,ease:'power2.inOut',onComplete:done});
    gsap.fromTo($(':scope>.curl',a),{opacity:0},{opacity:1,duration:D*.55,ease:'power1.in'});
    gsap.fromTo($(':scope>.shade',a),{opacity:0},{opacity:.35,duration:D,ease:'power2.in'});
    gsap.fromTo($(':scope>.shade',b),{opacity:.55},{opacity:0,duration:D,ease:'power2.inOut'});
    gsap.fromTo(b,{scale:.97},{scale:1,duration:D,ease:'power2.out'});
  }else{gsap.set(b,{zIndex:3});gsap.set(a,{zIndex:2});
    gsap.fromTo(b,{rotationY:-100},{rotationY:0,duration:D,ease:'power2.inOut',onComplete:done});
    gsap.fromTo($(':scope>.shade',b),{opacity:.35},{opacity:0,duration:D});
    gsap.fromTo($(':scope>.shade',a),{opacity:0},{opacity:.5,duration:D})}
}
function forward(){if(st.busy||!st.started)return;$('#coach').classList.remove('on');const h=H[SC[st.cur].dataset.id];if(h&&h.beat&&h.beat())return;go(st.cur+1)}
function back(){if(st.busy||!st.started)return;const h=H[SC[st.cur].dataset.id];if(h&&h.back&&h.back())return;go(st.cur-1)}
let pd=null;
book.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY}});
book.addEventListener('pointerup',e=>{if(!pd)return;const dx=e.clientX-pd.x,dy=e.clientY-pd.y;pd=null;
  if(e.target.closest('[data-nogo]')&&Math.hypot(dx,dy)>8)return;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.2){dx<0?forward():back();return}
  if(Math.hypot(dx,dy)>12||e.target.closest('button'))return;
  const r=app.getBoundingClientRect();if((e.clientX-r.left)/r.width<.22&&st.cur>0)back();else forward()});
addEventListener('keydown',e=>{if(!st.started){if(e.key==='Enter'||e.key===' ')begin();return}
  if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'){e.preventDefault();forward()}if(e.key==='ArrowLeft'||e.key==='PageUp')back()});
addEventListener('hashchange',()=>{const m=/^#scene-(\d+)$/.exec(location.hash);if(m&&st.started&&+m[1]-1!==st.cur)go(Math.min(T,Math.max(1,+m[1]))-1)});

function enter(n){const sc=SC[n],h=H[sc.dataset.id];st.nav=(st.nav||0)+1;sc.classList.remove('ready','await');app.classList.remove('rdy');h&&h.enter&&h.enter(sc)}
function leave(n){st.tm.forEach(clearTimeout);st.tm=[];st.nav=(st.nav||0)+1;VO.stop();app.classList.remove('rdy');$('#coach').classList.remove('on');const sc=SC[n],h=H[sc.dataset.id];$$('.kb',sc).forEach(i=>gsap.killTweensOf(i));h&&h.leave&&h.leave(sc)}

/* ---------- marks ---------- */
const TICK='M20 56 L40 77 L84 18',CROSS='M22 20 L80 82 M80 20 L22 82';
function drawMark(svg,kind,cb){svg.innerHTML=kind?`<path d="${kind==='tick'?TICK:CROSS}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${RM?0:1}"/>`:'';const p=$('path',svg);if(!p||RM){cb&&cb();return}gsap.to(p,{strokeDashoffset:0,duration:.75,ease:'power2.inOut',onStart:()=>S.scratch(.7),onComplete:cb})}

/* ---------- crayon grids ---------- */
const live=new Set();let raf=0;
function loop(){if(raf)return;const f=now=>{let n=0;for(const sk of live){sk.tick(now);if(sk.active&&now>=sk.t0)n++;if(sk.complete)live.delete(sk)}S.scribble(n>0,Math.min(1,n/6)*.085);if(live.size)raf=requestAnimationFrame(f);else{raf=0;S.scribble(false)}};raf=requestAnimationFrame(f)}
function play(sk,delay,dur){if(RM){sk.finish();return}sk.start(delay,dur);live.add(sk);loop()}
function stopAll(){live.clear();S.scribble(false)}
const PINS=['#d83a3a','#2f6fd6','#f2b632','#3aa35b'];
function makeGrid(gv,specs,onGlow){const board=$('.board',gv),tilt=$('.tilt',gv);board.innerHTML='';
  const cards=specs.map((sp,i)=>{const d=document.createElement('div');d.className='card';d.style.setProperty('--r',(Math.random()*5-2.5).toFixed(2)+'deg');d.style.setProperty('--pin',PINS[i%4]);
    const c=document.createElement('canvas');c.width=c.height=360;const lt=document.createElement('i');lt.className='lt';d.append(c,lt);
    let stp=null;if(sp.stamp){stp=document.createElement('b');stp.className='st';stp.textContent='page 12';d.append(stp)}
    board.append(d);
    const sk=new Sk.Sketch(c,sp.ops,{onGlow:([x,y])=>{lt.style.left=x+'%';lt.style.top=y+'%';gsap.fromTo(lt,{opacity:0,scale:.3},{opacity:1,scale:1,duration:.7,ease:'back.out(2)'});onGlow&&onGlow(i)}});
    return {el:d,sk,lt,stp,sp}});
  gsap.set(board,{x:0,y:0,scale:1});return {gv,board,tilt,cards}}
function cam(g,i,s,dur,ease='power2.inOut',tilt=0){g.last=[i,s,tilt];const W=g.gv.clientWidth,Hh=g.gv.clientHeight;let x,y;
  if(i==null){x=W/2-W/2*s;y=Hh/2-Hh/2*s}else{const c=g.cards[i].el,cx=c.offsetLeft+c.offsetWidth/2,cy=c.offsetTop+c.offsetHeight/2;x=W/2-cx*s;y=Hh/2-cy*s}
  if(!dur||RM){gsap.set(g.board,{x,y,scale:s});gsap.set(g.tilt,{rotationX:tilt});return}
  gsap.to(g.board,{x,y,scale:s,duration:dur,ease,overwrite:'auto'});gsap.to(g.tilt,{rotationX:tilt,duration:dur,ease,overwrite:'auto'})}
function resetGrid(g){for(const c of g.cards){c.sk.reset();gsap.killTweensOf([c.lt,c.stp,c.el]);gsap.set(c.lt,{opacity:0});if(c.stp)gsap.set(c.stp,{opacity:0,scale:0,rotation:-14});gsap.set(c.el,{scale:1})}}
const ROOF={0:'#e53935',3:'#e53935',1:'#8e24aa',2:'#00a39a',4:'#f08a24',5:'#3d7bd9',6:'#e04f9a'};
const ORDER=[0,3,0,1,3,0,2,1,4,3,0,5,0,3,1,0,6,3,0,2,0,3,0,4,3,0,1,0,3,0];
const MIRA=22,FIRST=7;
const fmt=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`;

/* ---------- the story, scene by scene ---------- */
const H={};
H.cold={enter(sc){kb(sc);later(()=>S.click(),.3);ready(sc,writeIn(sc,.9)+.4,VO.play('cold',.8))}};

H.mark={enter(sc){kb(sc);const m=st.mark;sc.classList.toggle('marked',!!m);$$('.mk',sc).forEach(b=>b.setAttribute('aria-pressed',b.dataset.mark===m));
    if(m){drawMark($('#mark5'),m);setLine($('#m1'),m==='tick'?'You marked it right.':'You marked it wrong.',.2);setLine($('#m2'),'Hold on to that mark.',.8);ready(sc,1.6,VO.play(m==='tick'?'mark_tick':'mark_x',.3))}
    else{$('#mark5').innerHTML='';$('#m1').textContent='You’re the teacher now.';$('#m2').textContent='The task was “Draw a house.” Mark it.';writeIn(sc,.4);VO.play('mark',.4)}},
  beat(){if(st.mark)return false;if(!this.nag){this.nag=1;gsap.fromTo('.mk',{x:-10},{x:0,duration:.6,ease:'elastic.out(1,.3)'});return true}return false}};
$$('.mk').forEach(b=>b.onclick=e=>{e.stopPropagation();const sc=scene('mark');st.mark=b.dataset.mark;try{sessionStorage.setItem('yw-mark',st.mark)}catch(x){}
  $$('.mk').forEach(x=>x.setAttribute('aria-pressed',x===b));
  drawMark($('#mark5'),st.mark,()=>{S.thud(.7);sc.classList.add('marked');setLine($('#m1'),st.mark==='tick'?'You marked it right.':'You marked it wrong.');setLine($('#m2'),'Hold on to that mark.',.7);ready(sc,1.4,VO.play(st.mark==='tick'?'mark_tick':'mark_x',.2))})});

H.slate={enter(sc){const c=$('#clock');
    if(st.dir<0){c.textContent='20:00';writeIn(sc,0);ready(sc,.6);return}
    c.textContent='00:00';writeIn(sc,.3);VO.play('slate',.3);const o={v:0};
    later(()=>{S.chalk(1.4);gsap.to(o,{v:1200,duration:RM?.01:1.6,ease:'power2.inOut',onUpdate:()=>c.textContent=fmt(o.v)})},1.3);
    later(()=>{if(SC[st.cur]===sc)go(st.cur+1)},4.2)}};

H.title={enter(sc){kb(sc);later(()=>S.chime(),.4);ready(sc,1.2,VO.play('title',.9))}};

H.class={enter(sc){kb(sc);const [l1,l2]=$$('.chalk img',sc);
    if(RM)[l1,l2].forEach(e=>e.style.setProperty('--r','120%'));else{gsap.set([l1,l2],{'--r':'-12%'});gsap.to(l1,{'--r':'120%',duration:1.3,delay:.4,ease:'none',onStart:()=>S.chalk(1.3)});gsap.to(l2,{'--r':'120%',duration:1,delay:1.8,ease:'none',onStart:()=>S.chalk(1)})}
    ready(sc,writeIn(sc,2.4)+.3,VO.play('class',.5))}};

/* 29 identical houses + Mira's building */
let G1=null;
H.grid={phase:0,
  build(){const specs=ORDER.map((r,i)=>i===MIRA?{ops:Sk.mira(91),mira:true}:{ops:Sk.textbook(i*7+3,ROOF[r]),stamp:true});
    G1=makeGrid($('#gv1'),specs,i=>{if(i===MIRA){S.chime();gsap.fromTo(G1.cards[i].el,{scale:1},{scale:1.08,duration:.5,yoyo:true,repeat:1,ease:'sine.inOut'})}});
    const bp=$('#gv1 .bookp');bp.style.transform='none';gsap.set(bp,{xPercent:-50,yPercent:-50})},
  enter(sc){if(!G1)this.build();this.phase=0;stopAll();resetGrid(G1);
    const intro=$('#gv1 .intro'),img=$('img',intro);gsap.set(intro,{opacity:1});gsap.set(img,{scale:1});kb(intro);
    cam(G1,FIRST,2.6,0,0,14);gsap.set('#gv1 .bookp',{opacity:0});
    $('#g1a').textContent='Twenty minutes. Thirty children.';$('#g1b').textContent='';$('#g1c').textContent='';$('#g1cue').textContent='Tap to start the clock';gsap.set('#t1',{opacity:0});
    aw(sc,true);ready(sc,writeIn(sc,.3)+.2,VO.play('grid_intro',.4))},
  beat(){const sc=scene('grid');
    if(this.phase===0){this.start(sc);return true}
    if(this.phase===1){this.ff(sc);return true}
    if(this.phase===2){this.stamp(sc);return true}
    return false},
  start(sc){this.phase=1;aw(sc,false);unready(sc);const intro=$('#gv1 .intro'),img=$('img',intro);gsap.killTweensOf(img);
    S.whoosh();gsap.to(img,{scale:2.6,duration:1.1,ease:'power2.in'});gsap.to(intro,{opacity:0,duration:.5,delay:.7});
    const t=$('#t1'),o={v:1200};gsap.to(t,{opacity:1,duration:.4});this.clock=gsap.to(o,{v:0,duration:14,ease:'none',onUpdate:()=>t.textContent=fmt(o.v)});
    const C=G1.cards;play(C[FIRST].sk,.7,5.2);
    C.forEach((c,i)=>{if(i!==FIRST&&i!==MIRA)play(c.sk,1.9+Math.random()*2.8,4.2+Math.random()*1.7)});
    play(C[MIRA].sk,7.8,5.4);
    this.tl=gsap.timeline()
      .call(()=>cam(G1,null,1,2.9,'power2.inOut',8),null,2.3)
      .call(()=>{setLine($('#g1b'),'Page 12, from memory.');VO.play('grid_mid')},null,4.6)
      .call(()=>{cam(G1,MIRA,2.3,1.7,'power2.inOut',4);setLine($('#g1c'),'Mira starts last.');VO.play('grid_mira')},null,8.2)
      .call(()=>cam(G1,null,1,1.9,'power2.inOut',0),null,13.5)
      .call(()=>{S.bell();t.textContent='00:00'},null,14)
      .call(()=>this.drawn(sc),null,14.6)},
  ff(sc){this.tl&&this.tl.kill();this.clock&&this.clock.kill();gsap.set('#gv1 .intro',{opacity:0});G1.cards.forEach(c=>c.sk.finish());stopAll();cam(G1,null,1,.8,'power2.out',0);$('#t1').textContent='00:00';S.bell();this.drawn(sc)},
  drawn(sc){this.phase=2;gsap.to('#t1',{opacity:0,duration:.4,delay:.6});
    setLine($('#g1a'),'Twenty-nine drawings.');setLine($('#g1b'),'Almost the same house, the one',.7);setLine($('#g1c'),'from page 12 of their Class 1 book.',1.5);
    $('#g1cue').textContent='Tap to hold up page 12';aw(sc,true);ready(sc,2.6,VO.play('grid_done',.3))},
  stamp(sc){this.phase=3;aw(sc,false);unready(sc);const bp=$('#gv1 .bookp');S.flip();
    gsap.fromTo(bp,{opacity:0,yPercent:10,rotation:-9,scale:1.15},{opacity:1,yPercent:-50,rotation:-3,scale:1,duration:.85,ease:'power3.out'});
    let k=0;G1.cards.forEach((c,i)=>{if(!c.stp)return;const d=1.2+k*.055;k++;gsap.fromTo(c.stp,{opacity:0,scale:2.2,rotation:-14},{opacity:1,scale:1,rotation:-14,duration:.3,delay:d,ease:'back.out(2)',onStart:()=>{if(k%2)S.thud(.3)}})});
    const end=1.2+k*.055+.3;
    gsap.to(bp,{opacity:0,yPercent:-140,duration:.6,delay:end,ease:'power2.in'});
    later(()=>{const m=G1.cards[MIRA];S.chime();gsap.fromTo(m.el,{scale:1},{scale:1.22,duration:.55,yoyo:true,repeat:1,ease:'sine.inOut'});gsap.fromTo(m.lt,{scale:1},{scale:1.8,duration:.55,yoyo:true,repeat:1})},end+.4);
    $('#g1cue').textContent='Tap to continue';ready(sc,end+1.2)},
  leave(){this.tl&&this.tl.kill();this.clock&&this.clock.kill();stopAll()}};

/* Mira: that is my house, and the journey through the window */
const J=$('#journey');
H.mira={j:0,enter(sc){this.j=0;J.classList.remove('on');kb(sc);$('.cue',sc).textContent='Tap the yellow window';aw(sc,true);ready(sc,writeIn(sc,.4)+.2,VO.play('mira',.5))},
  beat(){if(this.j===0){this.open();return true}if(this.j===1){this.close();return true}return false},
  back(){if(this.j===1){this.close();return true}return false},
  open(){const sc=scene('mira');this.j=1;aw(sc,false);VO.stop();unready(sc);const z=$('.zoom',J),gl=$('.glow',J),rm=$('.room',J),hn=$('.hint',J);
    gsap.killTweensOf(J);J.classList.add('on');gsap.set(J,{opacity:1});gsap.set(z,{scale:1,opacity:1});gsap.set([gl,rm,hn],{opacity:0});$$('.jl').forEach(e=>e.style.setProperty('--r','-12%'));
    if(RM){gsap.set(z,{opacity:0});gsap.set([rm,hn],{opacity:1});writeIn(J,0,true);return}
    gsap.timeline().to(z,{scale:18,duration:2,ease:'power3.in'}).to(gl,{opacity:1,duration:.7,ease:'power1.in'},'-=.75').add(()=>S.chime(),'-=.3').set(z,{opacity:0})
      .fromTo(rm,{opacity:0,scale:1.12},{opacity:1,scale:1,duration:1.2,ease:'power2.out'}).to(gl,{opacity:0,duration:.9},'<').add(()=>{writeIn(J,0,true);VO.play('journey',.2)}).to(hn,{opacity:1,duration:.4},'+=1.4')},
  close(){const sc=scene('mira');this.j=2;VO.stop();gsap.to(J,{opacity:0,duration:.5,onComplete:()=>{J.classList.remove('on');gsap.set(J,{opacity:1})}});$('.cue',sc).textContent='Tap to continue';ready(sc,.6)},
  leave(){J.classList.remove('on');gsap.killTweensOf([J,...$$('*',J)])}};
$('#ring').onclick=e=>{e.stopPropagation();if(H.mira.j!==1&&!st.busy)H.mira.open()};

/* She looks out of the window */
const city=$('#city'),cimg=$('img',city);let drag=null;
H.look={done:false,enter(sc){this.done=false;$('#l1').textContent='';$('#l2').textContent='';$('#lcue').textContent='Tap to look outside';aw(sc,true);gsap.set('.same',{opacity:0});gsap.set(cimg,{x:0});
    if(!RM)this.drift=gsap.to(cimg,{x:city.clientWidth*.05,duration:2.4,ease:'sine.inOut',yoyo:true,repeat:-1,delay:.6});ready(sc,.8)},
  beat(){if(this.done)return false;this.look();return true},
  look(){const sc=scene('look');this.done=true;aw(sc,false);unready(sc);const vo=VO.play('look',.3);this.drift&&this.drift.kill();const m=city.clientWidth*.12;S.whoosh();
    gsap.timeline().to(cimg,{x:m,duration:1.3,ease:'sine.inOut'}).to(cimg,{x:-m,duration:2.1,ease:'sine.inOut'}).to(cimg,{x:0,duration:1.2,ease:'sine.inOut'});
    setLine($('#l1'),'She looks out of the window.',.2);setLine($('#l2'),'Not one red roof out there.',2.4);
    $$('.same').forEach((el,i)=>gsap.fromTo(el,{opacity:0,scale:1.6},{opacity:1,scale:1,duration:.35,delay:3.9+i*.35,ease:'back.out(2)',onStart:()=>S.thud(.35)}));
    $('#lcue').textContent='Tap to continue';ready(sc,5.6,vo)},
  leave(){this.drift&&this.drift.kill();gsap.killTweensOf(cimg)}};
city.addEventListener('pointerdown',e=>{drag={x:e.clientX,s:gsap.getProperty(cimg,'x')};H.look.drift&&H.look.drift.kill();city.setPointerCapture(e.pointerId)});
city.addEventListener('pointermove',e=>{if(!drag)return;const m=city.clientWidth*.12;gsap.set(cimg,{x:Math.max(-m,Math.min(m,drag.s+e.clientX-drag.x))})});
city.addEventListener('pointerup',()=>{drag=null});

/* The red pen gets its cap */
H.cap={done:false,enter(sc){this.done=false;const img=$('.art',sc);gsap.set(img,{scale:1,x:0,transformOrigin:'50% 72%'});gsap.set([$('#click'),$('.flash',sc)],{opacity:0});$('#c1').textContent='';$('#c2').textContent='';$('#ccue').textContent='Tap to cap the pen';aw(sc,true);
    if(!RM)gsap.fromTo(img,{scale:1},{scale:1.06,duration:6,ease:'sine.inOut'});ready(sc,.8)},
  beat(){if(this.done)return false;this.cap();return true},
  cap(){const sc=scene('cap'),img=$('.art',sc);this.done=true;aw(sc,false);unready(sc);const vo=VO.play('cap',1.5);gsap.killTweensOf(img);
    gsap.timeline().to(img,{scale:1.5,duration:1.1,ease:'power2.in'})
      .add(()=>S.click()).to($('.flash',sc),{opacity:.75,duration:.05}).to($('.flash',sc),{opacity:0,duration:.5})
      .fromTo(img,{x:-7},{x:0,duration:.45,ease:'elastic.out(1,.3)'},'<')
      .fromTo('#click',{opacity:0,scale:.6,rotation:-14},{opacity:1,scale:1,rotation:-8,duration:.4,ease:'back.out(2.5)'},'<')
      .to(img,{scale:1.2,duration:1.6,ease:'power2.out'},'+=.2')
      .add(()=>{setLine($('#c1'),'She caps the red pen.');setLine($('#c2'),'And looks at the drawing again.',.8)},'<');
    $('#ccue').textContent='Tap to continue';ready(sc,3.6,vo)}};

/* Who got it wrong? */
H.who={enter(sc){kb(sc);const sv=$('#mark9'),sk=$('#sticky');sv.innerHTML='';gsap.set(sk,{opacity:0,scale:.6,rotation:3});
    sk.innerHTML=st.mark==='cross'?'<b>✗ Your mark.</b><br>Her teacher marked it too.':st.mark==='tick'?'<b>✓ Your mark.</b><br>Her teacher didn’t, at first.':'<b>You didn’t mark it.</b><br>Her teacher did.';
    const d=writeIn(sc,.3);later(()=>drawMark(sv,st.mark,()=>{S.thud(.8);gsap.to(sk,{opacity:1,scale:1,rotation:3,duration:.5,ease:'back.out(2)'})}),Math.max(1.2,d*.55));ready(sc,d+.8,VO.play('who',.5))}};

/* Thirty children, thirty homes */
let G2=null;
H.homes={phase:0,
  build(){const K=Sk,list=[
      s=>K.apartment(s,{floors:6,wall:'#e8a0a8',cols:3}),s=>K.hut(s),s=>K.chawl(s),s=>K.village(s),s=>K.tower(s),
      s=>K.bungalow(s),s=>K.apartment(s,{floors:5,wall:'#c9a6dd',mirror:true}),s=>K.chawl(s,{wall:'#a8d5ba',mirror:true}),s=>K.hut(s,{mirror:true}),s=>K.village(s,{roof:'#b0412e',mirror:true}),
      s=>K.tower(s,{wall:'#f0c08a',mirror:true}),s=>K.apartment(s,{floors:4,wall:'#f2c38b',cols:2}),s=>K.bungalow(s,{wall:'#a5d0f6'}),s=>K.chawl(s,{wall:'#f3a77a'}),s=>K.village(s),
      s=>K.apartment(s,{floors:7,wall:'#b0b0b0',cols:3,mirror:true}),s=>K.hut(s),s=>K.tower(s,{wall:'#c4b5e0'}),s=>K.bungalow(s,{wall:'#ffd79a',mirror:true}),s=>K.chawl(s,{wall:'#e8c37a'}),
      s=>K.village(s,{roof:'#e0703a'}),s=>K.apartment(s,{floors:5,wall:'#9fc6e8',cols:2}),s=>K.mira(s),s=>K.hut(s,{mirror:true}),s=>K.tower(s,{wall:'#9fb6cf',mirror:true}),
      s=>K.bungalow(s,{wall:'#f6a5b5'}),s=>K.apartment(s,{floors:6,wall:'#f2c38b',cols:3}),s=>K.village(s,{mirror:true}),s=>K.chawl(s,{wall:'#c9e3a5',mirror:true}),s=>K.apartment(s,{floors:3,wall:'#e8a0a8',cols:2})];
    G2=makeGrid($('#gv2'),list.map((f,i)=>({ops:f(500+i*13)})),()=>S.ting())},
  enter(sc){if(!G2)this.build();this.phase=0;stopAll();resetGrid(G2);cam(G2,null,1,0,0,10);
    $('#h1').textContent='Same class. New task:';$('#h2').textContent='“Draw the house you live in.”';$('#h3').textContent='';$('#hcue').textContent='Tap to let them draw';aw(sc,true);ready(sc,writeIn(sc,.3)+.2,VO.play('homes',.4))},
  beat(){const sc=scene('homes');if(this.phase===0){this.start(sc);return true}if(this.phase===1){this.ff(sc);return true}return false},
  start(sc){this.phase=1;aw(sc,false);unready(sc);const C=G2.cards;cam(G2,MIRA,2.4,1,'power2.inOut',12);
    play(C[MIRA].sk,.6,4);C.forEach((c,i)=>{if(i!==MIRA)play(c.sk,1.5+Math.random()*2.6,3.6+Math.random()*1.6)});
    this.tl=gsap.timeline().call(()=>cam(G2,null,1,3,'power2.inOut',0),null,2.2).call(()=>this.drawn(sc),null,7.9)},
  ff(sc){this.tl&&this.tl.kill();G2.cards.forEach(c=>c.sk.finish());stopAll();cam(G2,null,1,.8,'power2.out',0);this.drawn(sc)},
  drawn(sc){this.phase=2;setLine($('#h1'),'Thirty children. Thirty homes.');setLine($('#h2'),'Not one from page 12.',.9);setLine($('#h3'),'Every one with a window someone waits behind.',1.7);
    later(()=>{S.chime();gsap.fromTo(G2.cards.map(c=>c.lt),{scale:1},{scale:1.7,duration:.45,yoyo:true,repeat:1,stagger:.05,ease:'sine.inOut'})},1.2);
    $('#hcue').textContent='Tap to continue';ready(sc,3.4,VO.play('homes_done',.4))},
  leave(){this.tl&&this.tl.kill();stopAll()}};

H.end={enter(sc){const b=$('#copy');b.textContent='Copy link';VO.play('end',.6)}};
$('#again').onclick=e=>{e.stopPropagation();st.mark=null;H.mark.nag=0;try{sessionStorage.removeItem('yw-mark')}catch(x){}go(0)};
$('#copy').onclick=e=>{e.stopPropagation();const b=$('#copy'),url=location.href.split('#')[0];
  (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>b.textContent='Link copied').catch(()=>b.textContent='Copy from the address bar')};

/* ---------- start ---------- */
function begin(){if(st.started||!st.loaded)return;S.init();if(VO.mode==='tts'&&'speechSynthesis' in window){try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}st.started=true;const s=$('#start');gsap.to(s,{opacity:0,duration:.8,onComplete:()=>s.remove()});
  const m=/^#scene-(\d+)$/.exec(location.hash);show(m?Math.min(T,Math.max(1,+m[1]))-1:0)}
$('#start').onclick=begin;
$$('.w').forEach(e=>e.style.setProperty('--r','-12%'));
fit();addEventListener('resize',fit);
const imgs=['p1','p2','p3','p4','p5','p6','p7','p8','p9','p3chalk','p7city','book'].map(n=>`art/${n}.webp`);let got=0;
Promise.all([...imgs.map(src=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>{got++;$('#ld').textContent=`Opening… ${Math.round(got/imgs.length*100)}%`;r()};i.src=src})),
  document.fonts?Promise.all([document.fonts.load('700 40px Caveat'),document.fonts.load('400 40px Caveat'),document.fonts.load('40px "Patrick Hand"')]).catch(()=>{}):0])
 .then(()=>{VO.load();st.loaded=true;$('#ld').textContent='Turn your sound on.';fit()});
}
