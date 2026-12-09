/* One More Time?: scenes. Engine: ../_lib/core.js */
{
const B=Book,{$,$$,S,VO,st,RM}=B;
const H=B.H,later=B.later,here=B.here,scene=B.scene;
/* Nanu's handwriting can be switched for review: ?hand=nanum|covered|reenie|gochi|nothing|patrick */
{const h=new URLSearchParams(location.search).get('hand');if(h)document.documentElement.dataset.hand=h}

B.LINES={
  sofa:'Fifth time this month. Nanu copies every step into his diary, like a schoolboy before an exam.',
  steps:{t:'One. Open app. Two. Press, where to? Three. Press the purple button.',v:'nanu'},
  diary:'He underlines the purple button twice.',
  gate:'Doctor’s appointment at ten. The app updated overnight. Nothing matches the diary.',
  match:'Every line in the diary matched a button on the screen.',
  quiet:'He wanted to ask Mira, but… he lowered his eyes and stayed quiet.',
  roof:'India versus Pakistan, World Cup quarter-final. Every TV in the colony depends on one man on the roof.',
  now:{t:'Can you see Sachin now?',v:'young'},
  rep1:{t:'No! No!',v:'kid'},
  rep2:{t:'Almost… almost!',v:'kid'},
  rep3:{t:'Yes! There’s Sachin! Sachin!',v:'kid'},
  cheer:'That day, Sachin wasn’t the only Man of the Match. Our Nanu was too.',
  split:'Same hands. Different world.',
  y25:{t:'Mom… one more time?',v:'girl'},
  last:'Nanu memorised the steps. Then the steps changed. Can we teach her something that no update can make obsolete?',
  end:'One more time?'};
B.VOICE={nanu:{pitch:.75,rate:.82},young:{pitch:.95,rate:1.05},girl:{pitch:1.35,rate:.95},kid:{pitch:1.45,rate:1.08},n:{pitch:1.08,rate:.9}};
B.DEPTH={sofa:['p2'],diary:['p3',0,{amp:.6}],quiet:['p5'],roof:['p6'],cheer:['p7'],y2025:['p9'],last:['p10']};
B.IMGS=['p1','p2','p3','p4','p5','p6','p7','p8','p9','p10'].map(n=>`art/${n}.webp`);

const pencil=d=>S.noise(d,'bandpass',700,1100,.05,1.2);
const ripple=(el,n=3,gap=.9)=>{if(RM||!el)return;for(let i=0;i<n;i++)later(()=>{S.tap(.5);gsap.fromTo(el,{scale:.3,opacity:1},{scale:1.6,opacity:0,duration:.7,ease:'power1.out'})},i*gap)};
/* one more stroke in an svg that spans the frame (path in 0-100 frame space), without wiping the earlier ones */
function addStroke(svg,d,dur=.5,snd){let w=svg.clientWidth,h=svg.clientHeight;if(!w||!h){w=h=100}svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g,(m,x,y)=>(x*w/100).toFixed(1)+' '+(y*h/100).toFixed(1)));svg.appendChild(p);
  const L=p.getTotalLength()+2;p.style.strokeDasharray=L+' '+L;p.style.strokeDashoffset=RM?0:L;if(!RM){gsap.to(p,{strokeDashoffset:0,duration:dur,ease:'power1.inOut'});snd&&snd(dur)}}

/* handwriting: letters appear one by one, with a pen nib running along the line */
function chars(el){if(!el.__ch){const t=el.textContent;el.textContent='';el.__ch=[...t].map(c=>{const i=document.createElement('i');i.className='ch';i.textContent=c;el.appendChild(i);return i})}return el.__ch}
function handWrite(el,at,dur,nib){const ch=chars(el);gsap.killTweensOf(ch);gsap.set(ch,{opacity:RM?1:0});if(RM)return;
  later(()=>{const sc=el.closest('.sc');if(sc&&!here(sc))return;const fr=el.closest('.fr').getBoundingClientRect(),per=dur/ch.length,tl=gsap.timeline();S.pen(dur);
    ch.forEach((c,i)=>{const r=c.getBoundingClientRect();tl.fromTo(c,{opacity:0,scale:1.3,y:'-.05em'},{opacity:1,scale:1,y:0,duration:.16,ease:'power1.out'},i*per);
      if(nib)tl.to(nib,{left:(r.right-fr.left)/fr.width*100+'%',top:(r.bottom-fr.top)/fr.height*100+'%',duration:per,ease:'none'},i*per)});},at)}

/* ---------- 1 · the fifth time ---------- */
const TALLY=['M12 10 L14 92','M32 8 L33 90','M52 10 L52 92','M72 8 L73 90','M2 70 L90 28'];
H.sofa={enter(sc){B.kb(sc);const t=$('#tally');t.innerHTML='';ripple($('.rip',sc),3,1);
    later(()=>B.strokes(t,TALLY,{dur:.16,gap:.22,ease:'power1.in',snd:d=>{S.tick();pencil(d)}}),1.2);
    later(()=>S.pen(2.2),3);
    const d=B.writeIn(sc,.6),vo=VO.play('sofa',.6);B.auto(sc,Math.max(d,4.5),vo,.8)}};

/* ---------- 2 · the diary: the steps write themselves, you underline twice ---------- */
const UNDER=['M44.2 63.2 C52 63.8 64 63 74.8 63.6','M44.8 65 C54 65.6 64 64.8 74.4 65.3'];
H.diary={n:0,enter(sc){this.n=0;const u=$('#under');u.innerHTML='';B.cue(sc,'');B.aw(sc,false);gsap.set('#nib',{opacity:0,left:'20%',top:'36%'});
    ['#st1','#st2','#st3'].forEach((s,i)=>handWrite($(s),.5+i*1.5,i==2?1.25:1,$('#nib')));if(!RM){later(()=>gsap.to('#nib',{opacity:1,duration:.25}),.3);later(()=>gsap.to('#nib',{opacity:0,duration:.4}),4.4)}
    const vo=VO.play('steps',.5);
    B.after(sc,5,vo,()=>{if(this.n)return;B.cue(sc,'Underline it. Twice.');B.aw(sc,true);B.ready(sc,0)},.2)},
  beat(sc){if(this.n<2){if(sc.classList.contains('await'))this.line(sc);return true}return false},
  line(sc){if(this.n>=2||!here(sc))return;addStroke($('#under'),UNDER[this.n],.45,d=>S.pen(d));this.n++;
    if(this.n<2)return;B.aw(sc,false);B.unready(sc);B.cue(sc,'Tap to continue');
    later(()=>{const d=B.writeIn(sc,0),vo=VO.play('diary');B.ready(sc,d+.3,vo)},.8)}};
{const z=$('#uz');let x0=null;
  z.addEventListener('pointerdown',e=>{x0=e.clientX;z.setPointerCapture(e.pointerId)});
  z.addEventListener('pointerup',()=>{if(x0==null)return;x0=null;const sc=scene('diary');if(here(sc)&&sc.classList.contains('await'))H.diary.line(sc);else if(here(sc))B.forward()})}

/* ---------- 2b · the diary and the app, side by side: follow each step onto the screen ---------- */
const MT=[{s:'#ms1',t:'#mride'},{s:'#ms2',t:'#mfld'},{s:'#ms3',t:'#mgo'}];
H.match={n:0,busy:false,enter(sc){this.n=0;this.busy=false;const L=$('#mlinks');L.innerHTML='';B.cue(sc,'');B.aw(sc,false);
    $$('.ms',sc).forEach(m=>{m.classList.remove('on');m.removeAttribute('data-tgt')});gsap.set($$('.ms .tk path',sc),{strokeDasharray:20,strokeDashoffset:RM?0:20});
    gsap.set('#mhome',{opacity:1,scale:1});gsap.set('#mapp',{opacity:0,scale:.55});gsap.set('#mride',{scale:1});$('#mtyp').textContent='Where to?';$('#mfld').classList.remove('on');
    gsap.set('#mtoast',{opacity:0,y:10});gsap.set('#mring',{opacity:0});gsap.set('#mgo',{scale:1});
    if(!RM){gsap.fromTo('#dpage',{x:'-34cqw',rotation:-9,opacity:0},{x:0,rotation:-2.4,opacity:1,duration:.85,delay:.2,ease:'back.out(1.3)'});
      gsap.fromTo('#mph',{x:'34cqw',rotation:9,opacity:0},{x:0,rotation:2,opacity:1,duration:.85,delay:.45,ease:'back.out(1.3)'});later(()=>S.whoosh(),.2)}
    B.after(sc,1.7,0,()=>{if(!this.n)this.arm(sc)})},
  arm(sc){if(!here(sc))return;const m=$(MT[this.n].s),p=$('#mptr'),f=$('#matchFr').getBoundingClientRect(),r=m.getBoundingClientRect();
    m.classList.add('on');m.setAttribute('data-tgt','');
    p.style.setProperty('--x',((r.left+r.width*.8-f.left)/f.width*100).toFixed(1)+'%');p.style.setProperty('--y',((r.top+r.height*.5-f.top)/f.height*100).toFixed(1)+'%');
    B.cue(sc,['Tap step 1 to follow it','Now tap step 2','And step 3'][this.n]);B.aw(sc,true);B.ready(sc,0)},
  beat(sc){if(this.n<3){if(sc.classList.contains('await'))this.step(sc);return true}return false},
  step(sc){if(this.n>=3||this.busy||!here(sc))return;const i=this.n++,m=$(MT[i].s),t=$(MT[i].t),fr=$('#matchFr'),L=$('#mlinks');this.busy=true;
    B.aw(sc,false);B.unready(sc);B.cue(sc,'');m.removeAttribute('data-tgt');S.click();
    gsap.to($('.tk path',m),{strokeDashoffset:0,duration:.35,ease:'power1.out',onStart:()=>S.tick()});
    const f=fr.getBoundingClientRect(),w=f.width,h=f.height,a=m.getBoundingClientRect(),b=t.getBoundingClientRect();L.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const x0=a.right-f.left-w*.01,y0=a.top+a.height/2-f.top,x1=b.left-f.left+Math.min(b.width*.5,w*.05),y1=b.top+b.height/2-f.top;
    const pa=document.createElementNS('http://www.w3.org/2000/svg','path');pa.setAttribute('d',`M${x0} ${y0} C${x0+w*.1} ${y0} ${x1-w*.1} ${y1} ${x1} ${y1}`);L.appendChild(pa);
    const ci=document.createElementNS('http://www.w3.org/2000/svg','circle');ci.setAttribute('cx',x0);ci.setAttribute('cy',y0);ci.setAttribute('r',w*.011);L.appendChild(ci);
    const len=pa.getTotalLength()+2;pa.style.strokeDasharray=len+' '+len;pa.style.strokeDashoffset=RM?0:len;
    if(!RM){gsap.to(pa,{strokeDashoffset:0,duration:.55,ease:'power2.inOut',delay:.15});S.noise(.55,'bandpass',1800,2600,.03,1.5)}
    later(()=>{gsap.set('#mring',{left:(b.left+b.width/2-f.left)/w*100+'%',top:(b.top+b.height/2-f.top)/h*100+'%'});if(!RM)gsap.fromTo('#mring',{opacity:1,scale:.4},{opacity:0,scale:1.6,duration:.6,ease:'power1.out'})},.65);
    const done=at=>later(()=>{this.busy=false;if(!here(sc))return;if(this.n<3){this.arm(sc);return}
      B.cue(sc,'Tap to continue');const d=B.writeIn(sc,0),vo=VO.play('match');B.ready(sc,d+.3,vo)},at);
    if(i==0){later(()=>{S.tap(.6);gsap.to('#mride',{scale:.82,duration:.1,yoyo:true,repeat:1})},.75);
      later(()=>{S.whoosh();const ir=$('#mride').getBoundingClientRect(),pr=$('#mph').getBoundingClientRect(),ox=((ir.left+ir.width/2-pr.left)/pr.width*100)+'% '+((ir.top+ir.height/2-pr.top)/pr.height*100)+'%';
        gsap.to('#mhome',{opacity:0,scale:1.15,duration:.45,ease:'power2.in'});gsap.fromTo('#mapp',{opacity:0,scale:.2,transformOrigin:ox},{opacity:1,scale:1,duration:.55,ease:'power3.out'});
        gsap.to(L.children,{opacity:.28,duration:.5,delay:.5})},1.05);done(2)}
    else if(i==1){later(()=>{$('#mfld').classList.add('on');const T='City Hospital',el=$('#mtyp');let k=0;el.textContent='';
        const ty=()=>{if(!here(sc))return;el.textContent=T.slice(0,++k);if(k%2)S.tick();if(k<T.length)later(ty,.07)};ty()},.8);done(2.4)}
    else{later(()=>{S.tap(.7);gsap.to('#mgo',{scale:.9,duration:.09,yoyo:true,repeat:1})},.75);
      later(()=>{S.ting();gsap.to('#mtoast',{opacity:1,y:0,duration:.4,ease:'back.out(2)'});if(!RM)B.burst(fr,{x:76,y:82,n:26,color:'#b48cf0',spread:.5,up:.5,size:.7})},1.1);done(2.1)}}};
$('#mz').addEventListener('click',e=>{e.stopPropagation();const sc=scene('match');if(!here(sc))return;if(sc.classList.contains('await'))H.match.step(sc);else if(sc.classList.contains('ready'))B.forward()});

/* ---------- 3 · the update: press the purple button the diary told him to ---------- */
const LAV0='polygon(100% 0%,100% 0%,100% 100%,100% 100%)',LAV1='polygon(54% 0%,100% 0%,100% 100%,45% 100%)';
H.gate={done:false,enter(sc){this.done=false;B.cue(sc,'');B.aw(sc,false);B.hide(['#lb1','#lb2']);$('#gq').innerHTML='';
    gsap.set('#ph1',{x:'27.5cqw',scale:.9,opacity:0});gsap.set('#lb1',{x:'27.5cqw'});gsap.set('#ph2',{x:'30cqw',opacity:0});
    gsap.set('#gateFr .lav',{clipPath:LAV0});gsap.set('#gateFr .seam',{opacity:0});gsap.set('#ph1 .upd',{opacity:0});gsap.set('#ph1 .upd b',{width:0});gsap.set('#go1',{scale:1});
    const r=$('#route'),L=r.getTotalLength();gsap.set(r,{strokeDasharray:L,strokeDashoffset:L});
    gsap.to('#ph1',{opacity:1,scale:1,duration:.5,delay:.4,ease:'back.out(1.6)'});B.wipe('#lb1',.6,.9,d=>S.pen(d));
    B.after(sc,1.8,0,()=>{if(this.done)return;B.cue(sc,'Press the purple button');B.aw(sc,true);B.ready(sc,0)})},
  beat(sc){if(!this.done){if(sc.classList.contains('await'))this.press(sc);return true}return false},
  press(sc){if(this.done||!here(sc))return;this.done=true;B.aw(sc,false);B.unready(sc);B.cue(sc,'Tap to continue');S.click();
    const tl=gsap.timeline();
    tl.to('#go1',{scale:.9,duration:.08,yoyo:true,repeat:1})
      .to('#ph1 .upd',{opacity:1,duration:.25},.25).to('#ph1 .upd b',{width:'100%',duration:1.1,ease:'power1.inOut'},.35)
      .add(()=>{S.whoosh();S.ting()},1.5)
      .to('#ph1 .upd',{opacity:0,duration:.3},1.5)
      .to(['#ph1','#lb1'],{x:0,duration:.8,ease:'power2.inOut'},1.5)
      .to('#gateFr .lav',{clipPath:LAV1,duration:.8,ease:'power2.inOut'},1.6).to('#gateFr .seam',{opacity:1,duration:.4},2.1)
      .to('#ph2',{x:0,opacity:1,duration:.8,ease:'back.out(1.3)'},1.8)
      .to('#route',{strokeDashoffset:0,duration:.9,ease:'power1.inOut'},2.5)
      .add(()=>B.wipe('#lb2',0,.9,d=>S.pen(d)),2.2)
      .add(()=>B.strokes($('#gq'),['M22 26 C22 4 80 2 80 26 C80 44 52 46 52 66','M52 86 L52 90'],{dur:.5,gap:.2,snd:pencil}),3);
    later(()=>{const d=B.writeIn(sc,0),vo=VO.play('gate');B.ready(sc,d+.4,vo)},3.4)}};
$('#go1').onclick=e=>{e.stopPropagation();const sc=scene('gate');if(sc.classList.contains('await'))H.gate.press(sc)};

/* ---------- 4 · he almost asked ---------- */
H.quiet={enter(sc){B.kb(sc,1.06);const hm=$('#hm'),dots=$$('i',hm);gsap.set(hm,{opacity:0,scale:0});gsap.set(dots,{opacity:0});
    if(!RM){const tl=gsap.timeline({delay:.8});this.tl=tl;
      tl.to(hm,{opacity:1,scale:1,duration:.45,ease:'back.out(2)',onStart:()=>S.pop()})
        .to(dots,{opacity:1,duration:.15,stagger:{each:.4,onStart:()=>S.tick()}},'+=.1')
        .to(hm,{scale:0,opacity:0,duration:.6,ease:'power2.in',onStart:()=>S.tone(520,180,.5,.05)},'+=1.1')}
    const d=B.writeIn(sc,3.8),vo=VO.play('quiet',3.8);B.ready(sc,d+.4,vo)},
  leave(){this.tl&&this.tl.kill()}};

/* back to 1996: the picture dissolves into TV static and rolls in */
B.TR.static=(a,b,done)=>{const book=$('#book'),c=document.createElement('canvas');c.width=90;c.height=160;Object.assign(c.style,{position:'absolute',inset:0,width:'100%',height:'100%',zIndex:60,imageRendering:'pixelated',opacity:0,pointerEvents:'none'});book.appendChild(c);
  const g=c.getContext('2d'),im=g.createImageData(90,160);let raf=0;const f=()=>{for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=v;im.data[i+1]=v*.86;im.data[i+2]=v*.66;im.data[i+3]=255}g.putImageData(im,0,0);raf=requestAnimationFrame(f)};f();
  S.static(1.3);S.whoosh();gsap.set(a,{zIndex:3});gsap.set(b,{zIndex:2,opacity:0});
  gsap.timeline({onComplete:()=>{cancelAnimationFrame(raf);c.remove();done()}})
    .to(c,{opacity:1,duration:.3,ease:'power1.in'},0)
    .set(a,{opacity:0},.4).set(b,{opacity:1},.4)
    .fromTo(b,{y:'-7%'},{y:0,duration:.5,ease:'steps(5)'},.55)
    .to(c,{opacity:0,duration:.6,ease:'power1.out'},.6)};

/* ---------- 5 · the roof: tune the TV, one “Now?” at a time ---------- */
let sig=0,tvRaf=0;
function tvLoop(sc){cancelAnimationFrame(tvRaf);const c=$('.tvs',sc),g=c.getContext('2d'),im=g.createImageData(64,48),pic=$('.tvpic',sc);
  const f=()=>{for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=v;im.data[i+1]=v*.88;im.data[i+2]=v*.7;im.data[i+3]=255*(1-sig)}g.putImageData(im,0,0);pic.style.opacity=Math.pow(sig,1.4);if(!RM||sig<1)tvRaf=requestAnimationFrame(f)};f()}
H.roof={tries:0,lock:false,enter(sc){this.tries=0;this.lock=false;sig=0;B.cue(sc,'');B.aw(sc,false);gsap.set(['#now','#rep'],{opacity:0,scale:.5});tvLoop(sc);S.scribble(true,.05);
    const d=B.writeIn(sc,.6),vo=VO.play('roof',.6);
    B.after(sc,d,vo,()=>{if(this.tries>=3)return;B.cue(sc,'Turn the antenna');B.aw(sc,true);B.ready(sc,0)},.2)},
  beat(sc){if(this.tries<3){if(sc.classList.contains('await'))this.turn(sc);return true}return false},
  turn(sc){if(this.tries>=3||this.lock||!here(sc))return;this.tries++;this.lock=true;const n=this.tries,rp=$('#rep');VO.play('now');S.static(.35);
    gsap.killTweensOf(['#now','#rep']);gsap.set(rp,{opacity:0});
    gsap.fromTo('#now',{opacity:1,scale:.6,rotation:-6},{scale:1,rotation:0,duration:.35,ease:'back.out(3)'});
    const o={v:sig};gsap.to(o,{v:[.3,.62,1][n-1],duration:.5,ease:'power2.out',onUpdate:()=>{sig=o.v;S.scribble(true,.05*(1-sig))}});
    if(n==3){B.aw(sc,false);B.unready(sc);B.cue(sc,'')}
    later(()=>{if(!here(sc))return;rp.textContent=['“No! No!”','“Almost…”','“Yes! There’s Sachin! Sachin!”'][n-1];VO.play('rep'+n);
      gsap.fromTo(rp,{opacity:1,scale:.5,y:8},{scale:1,y:0,duration:.35,ease:'back.out(3)'});
      if(n<3){gsap.to(['#now',rp],{opacity:0,duration:.4,delay:.9,onComplete:()=>{this.lock=false}});return}
      this.lock=false;S.scribble(false);S.cheer();S.chime();B.cue(sc,'Tap to continue');if(!RM)gsap.fromTo('#roofFr .tvpic',{filter:'brightness(2)'},{filter:'brightness(1)',duration:.8});B.ready(sc,1.2)},1.6)},
  leave(){cancelAnimationFrame(tvRaf);S.scribble(false)}};
{const z=$('#tz');let x0=null,acc=0,moved=false;
  z.addEventListener('pointerdown',e=>{x0=e.clientX;acc=0;moved=false;z.setPointerCapture(e.pointerId)});
  z.addEventListener('pointermove',e=>{if(x0==null)return;acc+=Math.abs(e.clientX-x0);x0=e.clientX;const sc=scene('roof');if(acc>70&&sc.classList.contains('await')){acc=0;moved=true;H.roof.turn(sc)}});
  z.addEventListener('pointerup',()=>{if(x0==null)return;x0=null;const sc=scene('roof');if(!here(sc))return;if(moved)return;if(sc.classList.contains('await'))H.roof.turn(sc);else B.forward()})}

/* ---------- 6 · two Man of the Match ---------- */
const FIST=['M29 12 L25.5 7','M33.8 9.5 L33.8 3.5','M38.6 12 L42 7','M82 20 L78.5 15','M86.9 17.5 L86.9 11.5','M91.8 20 L95 15'];
H.cheer={enter(sc){B.kb(sc,1.05);const fr=$('#cheerFr');$('#fist').innerHTML='';gsap.set(['#m1','#m2'],{opacity:0,y:0,rotation:0});gsap.set(['#t1','#t2'],{opacity:0,scale:.6});
    later(()=>{S.cheer();if(!RM){gsap.fromTo(fr,{x:-3},{x:0,duration:.5,ease:'elastic.out(1,.3)'});B.burst(fr,{x:50,y:4,n:70,color:'#f6e7c8',spread:1.3,up:.5,size:1.1,life:2.2});B.burst(fr,{x:30,y:10,n:30,color:'#c9a77a',spread:1,up:.6,life:2})}
      B.strokes($('#fist'),FIST,{dur:.12,gap:.04,snd:pencil})},.3);
    const drop=(m,t,at)=>later(()=>{S.ting();if(RM){gsap.set([m,t],{opacity:1,scale:1});return}
      gsap.fromTo(m,{opacity:1,y:'-40cqw',rotation:-25},{y:0,rotation:0,duration:.8,ease:'bounce.out',onComplete:()=>S.thud(.4)});
      gsap.to(t,{opacity:1,scale:1,duration:.4,delay:.6,ease:'back.out(2)'})},at);
    const d=B.writeIn(sc,1),vo=VO.play('cheer',1);drop('#m1','#t1',2.6);drop('#m2','#t2',Math.max(3.8,d-.6));
    B.ready(sc,Math.max(d,5)+.4,vo)}};

/* back to today along a diagonal seam */
B.TR.seam=(a,b,done)=>{S.whoosh();gsap.set(a,{zIndex:2});gsap.set(b,{zIndex:3,opacity:1,clipPath:'polygon(0% 0%,0% 0%,-12% 100%,0% 100%)'});
  gsap.to(b,{clipPath:'polygon(0% 0%,112% 0%,100% 100%,0% 100%)',duration:1.3,ease:'power2.inOut',onComplete:done})};

/* ---------- 7 · same hands ---------- */
H.split={enter(sc){const yt=$$('.yt',sc),hg=$$('.hg',sc),ln=$('#dseam line'),im=['#hy img','#ho img'];gsap.set(yt,{opacity:0,y:-8});gsap.set(hg,{opacity:0});$('#link').innerHTML='';
    gsap.killTweensOf(im);gsap.set(im,{scale:1.25});
    if(!RM){gsap.fromTo('#hy',{xPercent:-14,opacity:0},{xPercent:0,opacity:1,duration:.9,delay:.15,ease:'power3.out'});
      gsap.fromTo('#ho',{xPercent:14,opacity:0},{xPercent:0,opacity:1,duration:.9,delay:.3,ease:'power3.out'});
      gsap.fromTo(ln,{attr:{x2:40,y2:0}},{attr:{x2:62,y2:100},duration:.7,delay:.7,ease:'power2.inOut',onStart:()=>S.whoosh()});
      gsap.to(im,{scale:1.3,duration:8,delay:1,ease:'sine.inOut'})}
    gsap.to(yt,{opacity:1,y:0,duration:.4,stagger:.25,delay:.3});
    later(()=>{if(!RM)gsap.fromTo(hg,{opacity:0,scale:.6},{opacity:1,scale:1,duration:.6,stagger:.5,yoyo:true,repeat:3,repeatDelay:.2});S.chime()},.9);
    later(()=>{const l=$('#link');B.strokes(l,['M52 87 C57 99 70 96 70 70'],{dur:1.1,snd:pencil});l.querySelectorAll('path').forEach(p=>p.style.strokeLinecap='round')},1.4);
    const d=B.writeIn(sc,2.4),vo=VO.play('split',2.4);B.ready(sc,d+.6,vo)}};

/* ---------- 8 · 2025 ---------- */
H.y2025={enter(sc){B.kb(sc,1.05);B.hide('#bq');$('#kroute').innerHTML='';ripple($('.rip',sc),3,1.1);
    later(()=>B.strokes($('#kroute'),['M18 88 L30 64 L52 58 L62 36 L84 16'],{dur:1,snd:d=>S.noise(d,'bandpass',2200,3000,.03,2)}),.8);
    B.wipe('#bq',2.6,1.3,d=>S.pen(d));const vo=VO.play('y25',2.6);B.ready(sc,4.4,vo)}};

/* ---------- 9 · the steps changed ---------- */
let motes=0;
function startMotes(cv){cancelAnimationFrame(motes);if(RM)return;const w=cv.width=cv.clientWidth*2,h=cv.height=cv.clientHeight*2,g=cv.getContext('2d');
  const P=Array.from({length:40},()=>({x:Math.random()*w,y:Math.random()*h,r:(.6+Math.random()*1.6)*w/540,v:.1+Math.random()*.3,p:Math.random()*6}));
  const f=t=>{g.clearRect(0,0,w,h);for(const m of P){m.y-=m.v*w/1000;m.x+=Math.sin(t/1400+m.p)*.25;if(m.y<0)m.y=h;g.globalAlpha=.35+.35*Math.sin(t/700+m.p);g.fillStyle='#fff1c8';g.beginPath();g.arc(m.x,m.y,m.r,0,7);g.fill()}motes=requestAnimationFrame(f)};motes=requestAnimationFrame(f)}
H.last={enter(sc){B.kb(sc,1.06);startMotes($('.motes',sc));const pu=$('#pu'),gl=$('.gl',pu),cd=$('.card',pu),bar=$('u',pu);
    gsap.set([gl,cd],{opacity:0});gsap.set(cd,{y:8});gsap.set(bar,{width:0});
    if(!RM)gsap.timeline({delay:2.2}).add(()=>S.buzz(1)).to(gl,{opacity:1,duration:.3}).to(cd,{opacity:1,y:0,duration:.4,ease:'back.out(2)'},'<.1')
      .to(bar,{width:'100%',duration:1.4,ease:'power1.inOut'}).add(()=>S.ting()).to([gl,cd],{opacity:0,duration:.8},'+=1.2');
    const d=B.writeIn(sc,.6),vo=VO.play('last',.6);B.ready(sc,d+.6,vo)},
  leave(){cancelAnimationFrame(motes)}};

H.end={enter(sc){const c=$('#copy');c.textContent='Copy link';VO.play('end',.6)}};

B.boot();
}
