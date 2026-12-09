/* What Should I Become?: scenes. Engine: ../_lib/core.js */
{
const B=Book,{$,$$,S,VO,st,RM}=B;
const H=B.H,later=B.later,here=B.here,scene=B.scene;

B.LINES={
  door:{t:'Ma’am, what should I become?',v:'mira'},
  y08a:'Rohan, ninety-eight in maths.',y08b:{t:'Engineering. Join coaching in Kota. Crack I I T.',v:'tch'},
  y13a:'Sana, who loves computers.',y13s:{t:'Ma’am, what should I—',v:'sana13'},y13b:{t:'Computer Science. Bengaluru is hiring everyone.',v:'tch'},y13c:'She answers before Sana finishes the question.',
  y19a:'Arjun, who loves numbers.',y19b:{t:'Data science. It’s the job of the future.',v:'tch'},y19c:'Certain. Always certain.',
  mira:'Mira. Good at maths. Draws in every margin.',mira2:'Same question.',
  phone:{t:'Ma’am, they let half our team go. A I writes most of the code now. What should I learn next?',v:'sana'},
  answers:'Which answer do you give Mira?',
  ask:{t:'Mira… tell me. What kind of problem makes you forget to check the time?',v:'tch'},
  last:'Kota? Bengaluru? Data science?',last2:'What can we teach Mira that has no expiry date?',
  end:'What should I become?'};
B.VOICE={mira:{pitch:1.3,rate:.95},sana:{pitch:1.15,rate:.95},tch:{pitch:1.0,rate:.88},n:{pitch:1,rate:.9}};
B.DEPTH={door:['p2'],y2008:['p3'],y2013:['p4'],y2019:['p5'],mira:['p6'],answers:['p8'],ask:['p9'],last:['p10']};
B.IMGS=['p1','p2','p3','p4','p5','p6','p7','p8','p9','p10'].map(n=>`art/${n}.webp`);

/* write the caption lines of one step (data-s) and say its line */
const step=(sc,s,key,delay=.2)=>{const d=B.writeIn(sc,delay,el=>el.dataset.s===String(s));return {d,vo:VO.play(key,delay)}};
const hideBubs=sc=>gsap.set($$('.txt .bub',sc),{opacity:0});
const creak=()=>{S.noise(1.1,'bandpass',260,420,.05,9);S.noise(.5,'bandpass',520,380,.03,12,.5)};
const riffle=(n=8,gap=.07,v=.7)=>{for(let i=0;i<n;i++)later(()=>S.tap(v*(.6+Math.random()*.5)),i*gap)};

/* ---------- 1 · the question at the door ---------- */
H.door={enter(sc){if(!RM)gsap.fromTo($('.kb',sc),{scale:1.14,transformOrigin:'12% 60%'},{scale:1,duration:3.2,ease:'power2.out'});creak();
    const d=B.writeIn(sc,.9),vo=VO.play('door',.9);B.auto(sc,d+.4,vo,1.1)}};

/* ---------- the years ---------- */
const YRS=[2008,2013,2019,2026],YX=[12,37,62,87];
const yx=y=>{for(let i=0;i<3;i++)if(y<=YRS[i+1])return YX[i]+(YX[i+1]-YX[i])*(y-YRS[i])/(YRS[i+1]-YRS[i]);return YX[3]};
function rulerAt(sc,y){const r=$('.yr',sc);if(!r)return;if(!r.childElementCount)r.innerHTML='<i class="l0"></i><i class="l1"></i>'+YRS.map((v,i)=>`<span class="t" style="left:${YX[i]}%">${v}</span>`).join('')+'<i class="k"></i>';
  const x=yx(y);gsap.set($('.k',r),{left:x+'%'});gsap.set($('.l1',r),{width:(x-12)+'%'});$$('.t',r).forEach((t,i)=>t.classList.toggle('on',YRS[i]<=y))}
function rulerTo(sc,y0,y1,dur){rulerAt(sc,y0);const r=$('.yr',sc),o={y:y0};if(!r)return;
  gsap.to(o,{y:y1,duration:dur,ease:'power2.inOut',onUpdate:()=>{const x=yx(o.y);gsap.set($('.k',r),{left:x+'%'});gsap.set($('.l1',r),{width:(x-12)+'%'});$$('.t',r).forEach((t,i)=>t.classList.toggle('on',YRS[i]<=o.y+.01))}})}
/* cards on the cork board: the ones from earlier years are already pinned */
function cards(sc,flyK){$$('.card',sc).forEach((c,i)=>{gsap.killTweensOf(c);gsap.set(c,{rotation:+c.dataset.r,opacity:i<flyK?1:0,x:0,y:0,scale:1})})}
function pin(sc,k){const c=$$('.card',sc)[k];if(!c)return;S.whoosh();
  if(RM){gsap.set(c,{opacity:1});return}
  gsap.fromTo(c,{opacity:0,x:'-22cqw',y:'26cqw',scale:.4,rotation:-30},{opacity:1,x:0,y:0,scale:1,rotation:+c.dataset.r,duration:.75,ease:'back.out(1.5)',onComplete:()=>{S.pop();S.thud(.25);gsap.fromTo(c,{scale:1.08},{scale:1,duration:.25})}})}
const yHandler=(a,b,c,k)=>({enter(sc){const y=+sc.dataset.yr;rulerAt(sc,y);cards(sc,k);hideBubs(sc);
    const s1=step(sc,1,a,.3);
    B.after(sc,s1.d,s1.vo,()=>{const s2=step(sc,2,b,.1);
      B.after(sc,s2.d,s2.vo,()=>{pin(sc,k);
        if(!c){B.ready(sc,1);return}
        later(()=>{const s3=step(sc,3,c,0);B.ready(sc,s3.d,s3.vo)},.9)},.2)},.2)}});
H.y2008=yHandler('y08a','y08b',null,0);
/* 2013: Sana starts the same question; the teacher answers over it */
H.y2013={enter(sc){rulerAt(sc,2013);cards(sc,1);hideBubs(sc);const sb=$('.cutin .sana',sc),tb=$('.cutin .tch',sc);gsap.set(sb,{x:0,scale:1});
    const s1=step(sc,1,'y13a',.3);
    B.after(sc,s1.d,s1.vo,()=>{const s2=step(sc,2,'y13s',.1);
      B.after(sc,s2.d*.85,s2.vo,()=>{S.thud(.45);if(!RM){gsap.fromTo(tb,{x:'7cqw',rotation:2},{x:0,rotation:0,duration:.35,ease:'back.out(2.2)'});gsap.to(sb,{opacity:.5,scale:.96,x:'-1.4cqw',duration:.35,transformOrigin:'0% 50%'})}
        const s3=step(sc,3,'y13b',0);
        B.after(sc,s3.d,s3.vo,()=>{pin(sc,1);later(()=>{const s4=step(sc,4,'y13c',0);B.ready(sc,s4.d,s4.vo)},.9)},.2)})},.2)}};
H.y2019=yHandler('y19a','y19b','y19c',2);
/* ---------- 5 · Mira, 2026: her drawings walk out of the sketchbook onto the wall ---------- */
const DOME=['M10 92 L90 92','M20 92 L20 56','M40 92 L40 56','M60 92 L60 56','M80 92 L80 56','M13 56 L87 56','M18 56 C18 18 82 18 82 56','M50 24 L50 6','M44 8 L56 8'];
const LEAF=['M50 98 C47 70 53 40 50 6','M50 74 C28 66 22 50 28 40 C40 46 48 58 50 74','M50 52 C72 44 78 30 72 20 C60 26 52 38 50 52','M50 30 C34 22 32 10 37 4 C45 10 49 18 50 30'];
const BIRD=['M6 60 C22 20 40 20 50 58 C60 20 78 20 94 60'];
const STAR=['M50 6 L61 38 L94 38 L67 58 L78 92 L50 72 L22 92 L33 58 L6 38 L39 38 Z'];
const pencil=d=>S.noise(d,'bandpass',700,1100,.05,1.2);
H.mira={enter(sc){B.kb(sc,1.05);rulerAt(sc,2026);cards(sc,3);$$('.dd',sc).forEach(s=>s.innerHTML='');
    [['#d1',DOME,.26],['#d2',LEAF,.3],['#d3',BIRD,.4],['#d4',STAR,.7]].forEach(([s,p,du],i)=>later(()=>B.strokes($(s),p,{dur:du,gap:.03,ease:'power1.inOut',snd:pencil}),1.2+i*1.1));
    const s1=step(sc,1,'mira',.5);
    B.after(sc,Math.max(s1.d,4.6),s1.vo,()=>{const s2=step(sc,2,'mira2',0);B.ready(sc,s2.d+.3,s2.vo)},.3)}};

/* the yr bar: drag the knob on to the next year (a tap on it simply turns the page) */
$$('.yr').forEach(r=>{let p0=null,x0=0;
  r.addEventListener('pointerdown',e=>{const sc=r.closest('.sc');if(!here(sc)||st.busy||!sc.classList.contains('ready'))return;p0=e.clientX;x0=yx(+sc.dataset.yr);r.setPointerCapture(e.pointerId)});
  r.addEventListener('pointermove',e=>{if(p0==null)return;const sc=r.closest('.sc'),y=+sc.dataset.yr,i=YRS.indexOf(y);if(i>=3)return;
    const w=r.getBoundingClientRect().width,x=Math.max(x0,Math.min(YX[i+1],x0+(e.clientX-p0)/w*100));gsap.set($('.k',r),{left:x+'%'});gsap.set($('.l1',r),{width:(x-12)+'%'})});
  r.addEventListener('pointerup',e=>{if(p0==null)return;const sc=r.closest('.sc'),y=+sc.dataset.yr,i=YRS.indexOf(y),w=r.getBoundingClientRect().width,dx=(e.clientX-p0)/w*100;p0=null;
    if(Math.abs(dx)<2||dx>(YX[1]-YX[0])*.4||i>=3){B.forward();return}
    rulerAt(sc,y)})});

/* a page about to be shown under a transition: captions not yet written */
const blank=sc=>{hideBubs(sc);B.hide($$('.txt .w',sc))};
/* into the past: push into the calendar on the wall, its pages fly off back to 2008 */
const frRect=(sc,app)=>{const f=$(':scope>.body>.fr',sc).getBoundingClientRect();return {l:f.left-app.left,t:f.top-app.top,w:f.width,h:f.height}};
function tear(host,x,y,w,h,dir=-1){const p=document.createElement('i');p.className='ypg';Object.assign(p.style,{left:x-w/2+'px',top:y-h/2+'px',width:w+'px',height:h+'px'});host.appendChild(p);
  gsap.to(p,{x:dir*(w*.6+Math.random()*w*1.2),y:-(h*.2+Math.random()*h*.5),rotation:dir*(25+Math.random()*80),opacity:0,duration:.75+Math.random()*.3,ease:'power2.out',onComplete:()=>p.remove()});
  gsap.to(p,{y:'+='+h*1.4,duration:.8,ease:'power2.in',delay:.25})}
B.TR.years=(a,b,done)=>{const book=$('#book'),app=book.getBoundingClientRect(),[ox,oy]=B.pushOrigin(a).split(' ').map(parseFloat);
  const W=app.width*.5,Hh=W*.82,cx=app.width/2,cy=app.height*.4,fb=frRect(b,app),[bx,by,bw]=b.dataset.cal.split(' ').map(Number);
  const cal=document.createElement('div');cal.className='yfly';Object.assign(cal.style,{left:cx-W/2+'px',top:cy-Hh/2+'px',width:W+'px',height:Hh+'px'});cal.innerHTML='<div class="hd"></div><b>2026</b>';book.appendChild(cal);
  const num=$('b',cal);num.style.fontSize=W*.34+'px';const fa=frRect(a,app),s0=fa.w*.125/W;
  blank(b);cards(b,0);rulerAt(b,2008);gsap.set(a,{zIndex:3,transformOrigin:`${ox}px ${oy}px`});gsap.set(b,{zIndex:2,opacity:0});gsap.set(cal,{x:ox-cx,y:oy-cy,scale:s0,opacity:0});
  S.whoosh();const o={v:2026};let last=2026;
  gsap.timeline({onComplete:()=>{cal.remove();done()}})
    .to(a,{scale:3.4,duration:1.1,ease:'power2.in'},0).to(a,{opacity:0,duration:.45},.7)
    .to(cal,{opacity:1,duration:.25},.35).to(cal,{x:0,y:0,scale:1,duration:.85,ease:'power2.inOut'},.3)
    .to(o,{v:2008,duration:1.7,ease:'power1.inOut',onUpdate:()=>{const v=Math.round(o.v);if(v!==last){last=v;num.textContent=v;S.tap(.55);tear(book,cx,cy+Hh*.1,W,Hh*.8,Math.random()<.5?-1:1)}}},1.15)
    .add(()=>{S.chime()},2.85)
    .to(b,{opacity:1,duration:.7,ease:'power1.inOut'},2.85).fromTo(b,{scale:1.12},{scale:1,duration:1.1,ease:'power2.out'},2.85)
    .to(cal,{x:fb.l+fb.w*bx/100-cx,y:fb.t+fb.w*by/100-cy,scale:fb.w*bw/100/W,duration:.9,ease:'power2.inOut'},2.85).to(cal,{opacity:0,duration:.4},3.35)};

/* the years go by in the same room: crossfade, calendar pages fly, the year rolls on */
B.TR.lapse=(a,b,done)=>{const book=$('#book'),app=book.getBoundingClientRect(),fb=frRect(b,app),[bx,by,bw]=b.dataset.cal.split(' ').map(Number);
  const ya=+a.dataset.yr,yb=+b.dataset.yr,tg=$('.tag b',b),o={v:ya};tg.textContent=ya;
  blank(b);gsap.set(b,{zIndex:2,opacity:1});gsap.set(a,{zIndex:3});cards(b,+a.dataset.k+1);rulerTo(b,ya,yb,1.5);
  S.whoosh();riffle(9,.13,.5);
  const px=fb.l+fb.w*bx/100,py=fb.t+fb.w*by/100,pw=fb.w*bw/100;
  for(let i=0;i<7;i++)later(()=>tear(book,px,py,pw,pw*.8,1),.1+i*.17);
  gsap.timeline({onComplete:done})
    .to(o,{v:yb,duration:1.4,ease:'power1.inOut',onUpdate:()=>tg.textContent=Math.round(o.v)},.1)
    .to(a,{opacity:0,duration:1.6,ease:'power1.inOut'},0)
    .fromTo(b,{filter:'brightness(1.25) saturate(.8)'},{filter:'brightness(1) saturate(1)',duration:1.8,ease:'power1.out'},0)};

/* ---------- 6 · the phone ---------- */
H.phone={open:false,miss:0,enter(sc){this.open=false;this.miss=0;B.kb(sc,1.05);hideBubs(sc);B.cue(sc,'');B.aw(sc,false);
    const c=$('#call'),mi=$('#miraIn');c.classList.remove('live');$('.tm',c).textContent='00:00';clearInterval(this.ti);
    gsap.set(c,{opacity:0,scale:.18,y:'14cqw'});gsap.set(mi,{opacity:0,x:'-6cqw',y:0,rotation:-6});
    const buzz=()=>{if(this.open||!here(sc))return;S.buzz(2);if(!RM){gsap.fromTo($$('.rings ellipse',sc),{scale:.6,opacity:.9},{scale:1.7,opacity:0,duration:1.3,stagger:.25,ease:'power1.out'});gsap.fromTo(c,{x:0},{x:'.5cqw',duration:.05,repeat:9,yoyo:true,ease:'none',clearProps:'x'})}later(buzz,2.6)};
    later(()=>{S.whoosh();gsap.to(mi,{opacity:1,x:0,rotation:-2.5,duration:.7,ease:'back.out(1.6)'})},.4);              // Mira is still standing there
    later(()=>{gsap.to(c,{opacity:1,scale:1,y:0,duration:.7,ease:'back.out(1.5)'});buzz()},1.2);                    // the call comes up from the desk
    B.after(sc,2.4,0,()=>{if(this.open)return;B.cue(sc,'Tap the green button to answer');B.aw(sc,true);B.ready(sc,0)})},
  beat(sc){if(this.open)return false;if(++this.miss>1)this.read(sc);return true},
  read(sc){if(this.open||!here(sc)||st.busy)return;this.open=true;B.aw(sc,false);B.unready(sc);B.cue(sc,'Tap to continue');S.click();S.ting();
    const c=$('#call');c.classList.add('live');let t=0;clearInterval(this.ti);this.ti=setInterval(()=>{t++;$('.tm',c).textContent='00:'+String(t).padStart(2,'0');if(t>58)clearInterval(this.ti)},1000);
    if(!RM){gsap.fromTo(c,{scale:1.04},{scale:1,duration:.4,ease:'back.out(2)'});gsap.to('#miraIn',{y:'.6cqw',duration:1.6,yoyo:true,repeat:-1,ease:'sine.inOut'})}
    const d=B.writeIn(sc,.8),vo=VO.play('phone',.8);B.ready(sc,d+.4,vo)},
  leave(){clearInterval(this.ti);gsap.killTweensOf('#miraIn')}};
$('#phz').onclick=$('#acc').onclick=e=>{e.stopPropagation();H.phone.read(scene('phone'))};

/* ---------- 7 · three old answers, inside one big question mark: give one, watch it expire ---------- */
const QW={L:0,mid:[]};
function layQ(){const p=$('#qpath'),L=QW.L=p.getTotalLength(),ws=$$('#bigq .qw'),lens=ws.map(w=>w.getComputedTextLength()||12),gap=(L-lens.reduce((a,b)=>a+b,0))/4;
  let o=gap;QW.mid=ws.map((w,i)=>{$('textPath',w).setAttribute('startOffset',o.toFixed(2));const m=o+lens[i]/2,pt=p.getPointAtLength(m);o+=lens[i]+gap;return [pt.x,pt.y]});
  $$('#bigq .qhits circle').forEach((c,i)=>{c.setAttribute('cx',QW.mid[i][0]);c.setAttribute('cy',QW.mid[i][1])});
  $$('#ansFr .stamp.qs').forEach((s,i)=>{s.style.left=QW.mid[i][0]+'%';s.style.top=QW.mid[i][1]+'%'});const qp=$('#qptr');if(qp){qp.style.setProperty('--x',QW.mid[0][0]+'%');qp.style.setProperty('--y',(QW.mid[0][1]+3)+'%')}}
H.answers={done:false,armed:false,enter(sc){this.done=false;this.armed=false;later(()=>{this.armed=true},3.4);B.cue(sc,'');B.aw(sc,false);layQ();const ws=$$('#bigq .qw'),st0=$$('.stamp.qs',sc),band=$$('#bigq use'),dot=$('#bigq .qdot');
    ws.forEach(w=>{gsap.killTweensOf(w);gsap.set(w,{opacity:0,y:0})});gsap.set(st0,{opacity:0,y:0,scale:2.6,rotation:-14});$$('#bigq .qhits circle').forEach(c=>c.style.pointerEvents='');
    gsap.set($('.qglow',sc),{opacity:0});const L=QW.L+12;band.forEach(b=>{b.style.strokeDasharray=L+' '+L;b.style.strokeDashoffset=RM?0:L});gsap.set(dot,{scale:RM?1:0,transformOrigin:'50% 50%'});
    if(!RM){gsap.to(band,{strokeDashoffset:0,duration:1.3,delay:.4,ease:'power1.inOut',onStart:()=>S.pen(1.2)});gsap.to(dot,{scale:1,duration:.4,delay:1.7,ease:'back.out(3)',onStart:()=>S.pop()})}
    ws.forEach((w,i)=>later(()=>{S.pen(.5);gsap.fromTo(w,{opacity:0},{opacity:1,duration:.45,ease:'power1.out'})},2.1+i*.6));
    later(()=>{if(!RM)gsap.to($('.qglow',sc),{opacity:.7,duration:.8,yoyo:true,repeat:1})},3.6);
    const d=B.writeIn(sc,3.8),vo=VO.play('answers',3.8);
    B.after(sc,d,vo,()=>{if(this.done)return;B.cue(sc,'Tap an answer in the question mark');B.aw(sc,true);B.ready(sc,0);
      if(!RM)ws.forEach((w,i)=>gsap.to(w,{y:-.8,duration:1.1,yoyo:true,repeat:-1,ease:'sine.inOut',delay:i*.3}))})},
  beat(sc){if(this.done)return false;return true},
  give(sc,k){if(this.done||!here(sc)||st.busy)return;this.done=true;B.aw(sc,false);B.unready(sc);B.cue(sc,'Tap to continue');const ws=$$('#bigq .qw'),sts=$$('.stamp.qs',sc),fr=$('#ansFr');
    ws.forEach(w=>gsap.killTweensOf(w));$$('#bigq .qhits circle').forEach(c=>c.style.pointerEvents='none');
    const order=[k,...[0,1,2].filter(i=>i!==k)];
    order.forEach((i,n)=>{const t=n?1+n*.55:.1,[fx,fy]=QW.mid[i];
      later(()=>gsap.to(sts[i],{opacity:1,scale:1,rotation:-12,duration:.2,ease:'power4.in',onComplete:()=>{S.thud(.7);if(!RM)gsap.fromTo(fr,{x:-4},{x:0,duration:.3,ease:'elastic.out(1,.3)'})}}),t);
      later(()=>{S.noise(.5,'bandpass',900,260,.12,.8);B.burst(fr,{x:fx,y:fy,n:40,color:'#e7d4ac',spread:.5,up:.2,size:.8});B.burst(fr,{x:fx,y:fy,n:18,color:'#6b5040',spread:.4,up:.1,size:.6});
        gsap.to(ws[i],{opacity:0,y:3,duration:.7,ease:'power2.in'});gsap.to(sts[i],{opacity:0,y:'3cqw',duration:.7,delay:.2,ease:'power2.in'})},t+.75)});
    later(()=>{if(!RM)gsap.to($('.qglow',sc),{opacity:1,duration:.6});S.chime()},3.2);       // only the question is left
    B.ready(sc,4.2)}};
$$('#bigq .qhits circle').forEach(c=>c.addEventListener('click',e=>{e.stopPropagation();const sc=scene('answers');if(!H.answers.armed)return;H.answers.give(sc,+c.dataset.a)}));
$$('#bigq .qw').forEach(w=>w.addEventListener('click',e=>{e.stopPropagation();const sc=scene('answers');if(!H.answers.armed)return;H.answers.give(sc,+w.dataset.a)}));

/* ---------- 8 · the real question: the clock stops, her drawings come back ---------- */
H.ask={enter(sc){B.kb(sc,1.05);$$('.dd',sc).forEach(s=>s.innerHTML='');
    let n=0;const tick=()=>{if(!here(sc)||n>9)return;S.tick();n++;later(tick,.5+n*.06)};later(tick,.3);
    [['#q1',DOME,.22],['#q2',LEAF,.28],['#q3',STAR,.6]].forEach(([s,p,du],i)=>later(()=>B.strokes($(s),p,{dur:du,gap:.03,ease:'power1.inOut',snd:pencil}),3.4+i*1));
    const d=B.writeIn(sc,.8),vo=VO.play('ask',.8);B.ready(sc,Math.max(d+.6,6.6),vo)}};

/* ---------- 9 · the empty desk ---------- */
let motes=0;
function startMotes(cv){cancelAnimationFrame(motes);if(RM)return;const w=cv.width=cv.clientWidth*2,h=cv.height=cv.clientHeight*2,g=cv.getContext('2d');
  const P=Array.from({length:46},()=>({x:Math.random()*w,y:Math.random()*h,r:(.6+Math.random()*1.6)*w/540,v:.1+Math.random()*.3,p:Math.random()*6}));
  const f=t=>{g.clearRect(0,0,w,h);for(const m of P){m.y-=m.v*w/1000;m.x+=Math.sin(t/1400+m.p)*.25;if(m.y<0)m.y=h;g.globalAlpha=.35+.35*Math.sin(t/700+m.p);g.fillStyle='#fff1c8';g.beginPath();g.arc(m.x,m.y,m.r,0,7);g.fill()}motes=requestAnimationFrame(f)};motes=requestAnimationFrame(f)}
H.last={enter(sc){B.kb(sc,1.06);startMotes($('.motes',sc));const lf=$('.leaf',sc);gsap.killTweensOf(lf);gsap.set(lf,{opacity:0,x:0,y:0,rotation:0});
    const ls=$$('.txt .w',sc),d=B.writeIn(sc,.6,el=>el===ls[0]),vo=VO.play('last',.6);
    B.after(sc,d,vo,()=>{const d2=B.writeIn(sc,.1,el=>el!==ls[0]);B.ready(sc,d2+.6,VO.play('last2',.2))},.3);
    later(()=>{if(RM)return;gsap.set(lf,{opacity:1});S.rip();
      gsap.timeline().to(lf,{rotation:-8,y:'1cqw',duration:.25,ease:'power2.out',boxShadow:'0 .6cqw 1.2cqw rgba(0,0,0,.35)'})
        .to(lf,{y:'62cqw',x:'-14cqw',rotation:-160,duration:2.6,ease:'power1.in'})
        .to(lf,{opacity:0,duration:.5},'-=.5')},2.4)},
  leave(){cancelAnimationFrame(motes)}};

H.end={enter(sc){const c=$('#copy');c.textContent='Copy link';VO.play('end',.6)}};

B.boot();
}
