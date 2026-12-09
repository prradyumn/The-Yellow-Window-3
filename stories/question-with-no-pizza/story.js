/* The Question With No Pizza: scenes. Engine: ../_lib/core.js */
{
const B=Book,{$,$$,S,VO,st,RM}=B;
const H=B.H,later=B.later,here=B.here,scene=B.scene;
let pick=null;try{pick=sessionStorage.getItem('pz-pick')}catch(e){}

B.LINES={
  ask:{t:'Ma’am… what is one divided by half?',v:'mira'},
  slate:'Thirty minutes before.',
  share:'Maths period. Ms. Rao makes it simple. Dividing means sharing.',
  share2:{t:'Chapter: Fractions. One divided by two. One pizza, shared by two friends. Each gets half.',v:'rao'},
  ten1:{t:'And one divided by ten? One pizza, ten friends.',v:'rao'},
  ten2:{t:'Each gets one-tenth.',v:'rao'},
  rule:{t:'Dividing by a fraction? Flip, and multiply. One divided by half, is one times two. Two.',v:'rao'},
  write:{t:'Write it down. It’s coming in Monday’s test.',v:'rao'},
  pens:'Thirty pens move at once.',
  think1:{t:'If dividing means sharing…',v:'mira'},
  think2:{t:'how do you share one pizza with half a friend?',v:'mira'},
  think3:{t:'And how did one pizza turn into two?',v:'mira'},
  freeze:'Ms. Rao stops, chalk in hand. You’re Ms. Rao now. What do you say?',
  pick_rule:{t:'Just remember the rule.',v:'rao'},pick_find:{t:'Let’s find out together.',v:'rao'},
  then:'She once asked the same question.',old:{t:'Just remember the rule.',v:'old'},
  bell:{t:'Remember the rule, Mira. It’s important.',v:'rao'},bell2:'The bell rings.',
  test:'One divided by two, point five. One divided by half, two. Full marks.',
  margin:'The question is still in the margin.',
  last:'The answer got full marks. The question got none. Which one will Mira stop bringing to class?',
  end:'The Question With No Pizza. Some questions are worth more than full marks.'};
B.VOICE={mira:{pitch:1.3,rate:.95},rao:{pitch:1.05,rate:.9},old:{pitch:.8,rate:.8},n:{pitch:1,rate:.9}};
B.DEPTH={ask:['p2'],think:['p5'],freeze:['p6c'],then:['p7',0,{amp:.8}],bell:['p8'],margin:['p10'],last:['p11']};
B.IMGS=['p1','p2','p3','p4','p5','p6c','p7','p8','p9','p10','p11'].map(n=>`art/${n}.webp`);

/* copy a clean piece of the picture over a spot (to wipe chalk that we redraw live). boxes in % of the frame */
function patch(fr,img,[sx,sy,sw,sh],[dx,dy,dw,dh]){const c=document.createElement('canvas');c.className='patch';fr.insertBefore(c,img.nextSibling);
  const W=c.width=Math.round(fr.clientWidth*2),Hh=c.height=Math.round(fr.clientHeight*2),g=c.getContext('2d'),iw=img.naturalWidth,ih=img.naturalHeight;
  const m=document.createElement('canvas');m.width=Math.round(dw/100*W);m.height=Math.round(dh/100*Hh);const mg=m.getContext('2d');
  mg.drawImage(img,sx/100*iw,sy/100*ih,sw/100*iw,sh/100*ih,0,0,m.width,m.height);
  mg.globalCompositeOperation='destination-in';const R=Math.max(m.width,m.height)/2,r=mg.createRadialGradient(m.width/2,m.height/2,R*.72,m.width/2,m.height/2,R);
  r.addColorStop(0,'#000');r.addColorStop(1,'rgba(0,0,0,0)');mg.save();mg.translate(m.width/2,m.height/2);mg.scale(m.width/(2*R),m.height/(2*R));mg.translate(-R,-R);mg.fillStyle=r;mg.fillRect(0,0,2*R,2*R);mg.restore();
  g.drawImage(m,dx/100*W,dy/100*Hh);return c}
/* the same, with soft straight edges (for wiping a rectangle of the board) */
function patchRect(fr,img,[sx,sy,sw,sh],[dx,dy,dw,dh],f=.14){const c=document.createElement('canvas');c.className='patch';fr.insertBefore(c,img.nextSibling);
  const W=c.width=Math.round(fr.clientWidth*2),Hh=c.height=Math.round(fr.clientHeight*2),g=c.getContext('2d'),iw=img.naturalWidth,ih=img.naturalHeight;
  const m=document.createElement('canvas'),mw=m.width=Math.max(2,Math.round(dw/100*W)),mh=m.height=Math.max(2,Math.round(dh/100*Hh)),mg=m.getContext('2d');
  mg.drawImage(img,sx/100*iw,sy/100*ih,sw/100*iw,sh/100*ih,0,0,mw,mh);mg.globalCompositeOperation='destination-in';
  [[mw,0],[0,mh]].forEach(([x,y])=>{const gr=mg.createLinearGradient(0,0,x,y);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(f,'#000');gr.addColorStop(1-f,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');mg.fillStyle=gr;mg.fillRect(0,0,mw,mh)});
  g.drawImage(m,dx/100*W,dy/100*Hh);return c}
const whenImg=(img,fn)=>img.complete&&img.naturalWidth?fn():img.addEventListener('load',fn,{once:true});
/* a wall clock drawn in svg; setClock turns the hands */
function clockSVG(svg){if(svg.firstChild)return svg;svg.innerHTML='<circle cx="50" cy="50" r="44" fill="#f1e6cd" stroke="#6b3f22" stroke-width="8"/><circle cx="50" cy="50" r="39.5" fill="none" stroke="#c9a77a" stroke-width="1.2"/><g stroke="#2b2622" stroke-width="2.6" stroke-linecap="round">'+
  Array.from({length:12},(_,i)=>`<line x1="50" y1="${i%3?10:9}" x2="50" y2="${i%3?15:17}" transform="rotate(${i*30} 50 50)"/>`).join('')+
  '</g><line class="hh" x1="50" y1="50" x2="50" y2="29" stroke="#2b2622" stroke-width="4.6" stroke-linecap="round"/><line class="mh" x1="50" y1="50" x2="50" y2="15" stroke="#2b2622" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3.4" fill="#2b2622"/>';return svg}
function setClock(svg,mins){clockSVG(svg);const h=mins/60;svg.querySelector('.hh').setAttribute('transform',`rotate(${(h%12)*30} 50 50)`);svg.querySelector('.mh').setAttribute('transform',`rotate(${(mins%60)*6} 50 50)`)}
const wait=s=>new Promise(r=>later(r,s));
/* a circle as four curves (so Book.strokes can scale it) */
const circ=(x,y,r)=>{const k=.5523*r;return `M${x-r} ${y} C${x-r} ${y-k} ${x-k} ${y-r} ${x} ${y-r} C${x+k} ${y-r} ${x+r} ${y-k} ${x+r} ${y} C${x+r} ${y+k} ${x+k} ${y+r} ${x} ${y+r} C${x-k} ${y+r} ${x-r} ${y+k} ${x-r} ${y}`};
const clearPatches=sc=>$$('.patch',sc).forEach(c=>c.remove());

/* ---------- 1 · the question ---------- */
H.ask={enter(sc){B.kb(sc);const sv=$('#spark');sv.innerHTML='';
    if(!RM){sv.innerHTML='<g fill="#fff8d6">'+[[64,8,3],[67,15.5,2],[58.5,17.5,1.6]].map(([x,y,r])=>`<path d="M${x} ${y-r*2} Q${x} ${y} ${x+r*2} ${y} Q${x} ${y} ${x} ${y+r*2} Q${x} ${y} ${x-r*2} ${y} Q${x} ${y} ${x} ${y-r*2}Z"/>`).join('')+'</g>';
      gsap.fromTo('#spark path',{scale:0,transformOrigin:'50% 50%',opacity:0},{scale:1,opacity:1,duration:.5,stagger:.15,delay:.7,ease:'back.out(3)',yoyo:true,repeat:3,repeatDelay:.3});later(()=>S.ting(),.8)}
    const ck=$('#clk2'),o={m:12*60+29};setClock(ck,o.m);later(()=>{S.tick();gsap.to(o,{m:12*60+30,duration:.3,ease:'back.out(4)',onUpdate:()=>setClock(ck,o.m)})},1.1);
    const d=B.writeIn(sc,.5);B.auto(sc,d+.4,VO.play('ask',.4),.5)}};

/* half an hour earlier: a slate with the clock running back from 12:30 to 12:00 */
B.TR.rewind=(a,b,done)=>{const sl=document.createElement('div');sl.className='slate';sl.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"></svg><p class="w">30 minutes before</p>';$('#app').appendChild(sl);
  const ck=$('svg',sl),o={m:12*60+30};setClock(ck,o.m);const tx=$('p',sl);tx.style.setProperty('--r','-12%');const vo=VO.play('slate',.5);S.whoosh();
  let last=30;gsap.timeline()
    .to(sl,{opacity:1,duration:.45,ease:'power1.out'})
    .fromTo(ck,{scale:.8,rotation:-6},{scale:1,rotation:0,duration:.6,ease:'back.out(2)'},'<')
    .add(()=>B.wipe(tx,0,1,d=>S.pen(d)),.4)
    .to(o,{m:12*60,duration:1.9,ease:'power2.inOut',onUpdate:()=>{setClock(ck,o.m);const mm=Math.round(o.m%60);if(mm!==last&&mm%5===0){last=mm;S.tick()}}},.7)
    .add(()=>{gsap.set(b,{opacity:1,zIndex:3});gsap.set(a,{opacity:0});vo.then(()=>{done();gsap.to(sl,{opacity:0,duration:.6,ease:'power1.inOut',onComplete:()=>sl.remove()})})},3.1)};

/* ---------- 2 · share: cut the pizza ---------- */
const P={cx:41.4,cy:27.2,r:10.6};
const FIGS=['M55.5 18.9 C64 18.4 76 19.1 86.5 18.5',   // under the chapter name
  circ(42,52.5,3.2),'M39.7 50.2 L39 48.4 M41.3 49.4 L41.1 47.6 M43 49.4 L43.4 47.6 M44.5 50.2 L45.3 48.6','M40.6 53.8 Q42 55.1 43.4 53.8','M42 55.8 L42 65.2','M42 58.2 L35.8 49.6','M42 58.2 L48.2 49.6','M42 65.2 L38.6 72.2','M42 65.2 L45.4 72.2',
  circ(74,52.5,3.2),'M77 50.8 C80.2 49.8 81.4 53.2 79.6 55.8','M72.6 53.8 Q74 55.1 75.4 53.8','M74 55.8 L69.4 66.6 L78.6 66.6 Z','M72.8 58.6 L67.8 49.6','M75.2 58.6 L80.2 49.6','M72.3 66.6 L72.3 72.2','M75.7 66.6 L75.7 72.2'];
H.share={cut:false,enter(sc){this.cut=false;clearPatches(sc);$('#cutzone').style.pointerEvents='';const fr=$('#shareFr'),img=$('img',fr);
    whenImg(img,()=>{if(here(sc)&&!$('.patch',fr))patchRect(fr,img,[62,44,24,22],[32,43.5,24,21.5])});   // wipe the old stick figures; we draw them again, further apart
    gsap.set('#shareFr .half',{opacity:0,x:0,y:0,rotation:0,scale:1});$('#cutline path').setAttribute('d','');$('#shfx').innerHTML='';setClock($('#clk3'),12*60);
    B.hide(['#s0','#s1','#s2','#s3']);B.cue(sc,'');B.aw(sc,false);
    const d=B.writeIn(sc,.4);this.vo=VO.play('share',.3);
    B.wipe('#s0',.9,1.1,x=>S.chalk(x));
    later(()=>B.strokes($('#shfx'),FIGS,{dur:.24,gap:.04,ease:'power1.inOut',snd:x=>S.chalk(x*.8)}),2.1);
    B.wipe('#s1',2.6,.8,x=>S.chalk(x));B.wipe('#s2',3.6,1,x=>S.chalk(x));
    B.after(sc,Math.max(d,6.2),this.vo,()=>{if(this.cut)return;B.cue(sc,'Drag down through the pizza');B.aw(sc,true);B.ready(sc,0)})},
  beat(sc){if(!this.cut){this.split(sc);return true}return false},
  split(sc){if(this.cut)return;this.cut=true;$('#cutzone').style.pointerEvents='none';B.aw(sc,false);B.unready(sc);const fr=$('#shareFr'),img=$('img',fr);
    const path=$('#cutline path');if(!path.getAttribute('d')){path.setAttribute('d',`M${P.cx-.8} ${P.cy-P.r-4} L${P.cx+.8} ${P.cy+P.r+4}`);
      if(!RM){const L=path.getTotalLength();gsap.fromTo(path,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:.35,ease:'power2.in'})}}
    S.chalk(.4);
    later(()=>{patchRect(fr,img,[62,40,24,32],[33,12,24,32],.1);patchRect(fr,img,[62,40,5,24],[28.6,13,5,24],.22);gsap.to(path,{opacity:0,duration:.3});
      const [a,b]=$$('.half',fr);gsap.set([a,b],{opacity:1});S.whoosh();
      gsap.to(a,{x:'3.4cqw',y:'14.2cqw',rotation:-6,scale:.56,duration:1.15,ease:'back.out(1.4)'});    // one half to each friend's raised hands
      gsap.to(b,{x:'29.8cqw',y:'14.2cqw',rotation:6,scale:.56,duration:1.15,ease:'back.out(1.4)',delay:.1});
      B.burst(fr,{x:P.cx,y:P.cy,n:34,spread:.8});later(()=>{S.ting();S.thud(.3);B.wipe('#s3',.2,.9,x=>S.chalk(x))},1.1)},.45);
    const v2=VO.play('share2',.9);B.cue(sc,'Tap to continue');B.ready(sc,3.4,v2)},
  leave(){gsap.killTweensOf('#shareFr .half')}};
/* drag a chalk line across the pizza */
{const z=$('#cutzone'),path=$('#cutline path');let pts=null,t0=0;
  const pt=e=>{const r=z.getBoundingClientRect();return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]};
  z.addEventListener('pointerdown',e=>{if(H.share.cut||!st.started||st.busy)return;pts=[pt(e)];t0=performance.now();z.setPointerCapture(e.pointerId);gsap.set(path,{opacity:1,clearProps:'strokeDasharray,strokeDashoffset'})});
  z.addEventListener('pointermove',e=>{if(!pts)return;const p=pt(e),l=pts[pts.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<.8)return;pts.push(p);path.setAttribute('d','M'+pts.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' L'));if(pts.length%4===0)S.noise(.05,'highpass',2600,4200,.06)});
  z.addEventListener('pointerup',()=>{if(!pts)return;const p=pts,quick=performance.now()-t0<260;pts=null;
    const ys=p.map(q=>q[1]),xs=p.map(q=>q[0]),through=Math.min(...ys)<P.cy-P.r*.4&&Math.max(...ys)>P.cy+P.r*.4&&xs.some(x=>Math.abs(x-P.cx)<P.r);
    if(through||quick||p.length<3){H.share.split(scene('share'))}else{gsap.to(path,{opacity:0,duration:.4});B.cue(scene('share'),'Cut it down the middle')}})}

/* ---------- 2b · one pizza, ten friends ---------- */
const T10={cx:50,cy:46,r:15.5},FR=[21,31,41,51,61].flatMap((y,i)=>[[i%2?19:10.5,y],[i%2?81:89.5,y]]);
const fig=(x,y)=>`<path d="${circ(x,y,1.7)}"/><path d="M${x} ${y+1.7} L${x} ${y+5.6} M${x-2.2} ${y+3.3} L${x+2.2} ${y+3.3} M${x} ${y+5.6} L${x-1.7} ${y+8.6} M${x} ${y+5.6} L${x+1.7} ${y+8.6}"/>`;
const pol=(a,r)=>[T10.cx+r*Math.cos(a*Math.PI/180),T10.cy+r*Math.sin(a*Math.PI/180)];
function tenBuild(){const svg=$('#tenfx'),{cx,cy,r}=T10;let h='<g class="friends">'+FR.map(([x,y])=>fig(x,y)).join('')+'</g>';
  const dots=[];for(let k=0;k<10;k++){const m=36*k;dots.push([...pol(m+8,r*.45),1.25],[...pol(m-10,r*.72),1.05])}
  h+=`<g class="whole"><circle cx="${cx}" cy="${cy}" r="${r}"/><circle cx="${cx}" cy="${cy}" r="${r*.86}" style="stroke-width:.3"/>${dots.map(([x,y,q])=>`<circle class="dot" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${q}"/>`).join('')}</g><g class="cuts"></g><g class="wedges" style="display:none">`;
  for(let k=0;k<10;k++){const a0=36*k-18,a1=a0+36,[x0,y0]=pol(a0,r),[x1,y1]=pol(a1,r),m=36*k,[d1x,d1y]=pol(m+8,r*.45),[d2x,d2y]=pol(m-10,r*.72);
    h+=`<g class="wedge" data-m="${m}"><path d="M${cx} ${cy} L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z"/><circle class="dot" cx="${d1x.toFixed(2)}" cy="${d1y.toFixed(2)}" r="1.25"/><circle class="dot" cx="${d2x.toFixed(2)}" cy="${d2y.toFixed(2)}" r="1.05"/></g>`}
  svg.innerHTML=h+'</g>';return svg}
const dash=(els,dur,delay=0,snd)=>{els.forEach(p=>{const L=(p.getTotalLength?p.getTotalLength():50)*1.06+2;p.style.strokeDasharray=L+' '+L;p.style.strokeDashoffset=RM?0:L});if(RM)return;
  gsap.to(els,{strokeDashoffset:0,duration:dur,stagger:dur*.6,delay,ease:'power1.inOut',onStart:()=>snd&&snd(dur*els.length*.6)})};
H.ten={cut:false,enter(sc){this.cut=false;const svg=tenBuild();B.hide(['#t10','#t10b',$$('.bub .w',sc)[1]]);B.cue(sc,'');B.aw(sc,false);
    const fr=$$('.friends path',svg),wh=[...$$('.whole circle:not(.dot)',svg)],dots=$$('.whole .dot',svg);gsap.set(dots,{opacity:0});
    B.wipe('#t10',.4,.9,x=>S.chalk(x));dash(fr,.16,1.2,x=>S.chalk(x));dash(wh,.7,2.4,x=>S.chalk(x));
    if(!RM)gsap.to(dots,{opacity:1,duration:.12,stagger:.04,delay:3.3});else gsap.set(dots,{opacity:1});
    const d=B.writeIn(sc,.6,el=>!el.closest('.bub')||el===$$('.bub .w',sc)[0]),vo=VO.play('ten1',.5);
    B.after(sc,4.2,vo,()=>{if(this.cut)return;B.cue(sc,'Tap the pizza to cut it for ten');B.aw(sc,true);B.ready(sc,0)})},
  beat(sc){if(!this.cut){this.slice(sc);return true}return false},
  slice(sc){if(this.cut)return;this.cut=true;B.aw(sc,false);B.unready(sc);B.cue(sc,'');const svg=$('#tenfx'),cg=$('.cuts',svg),{cx,cy,r}=T10;
    cg.innerHTML=[0,1,2,3,4].map(k=>{const a=36*k-18,[x0,y0]=pol(a,r+1.2),[x1,y1]=pol(a+180,r+1.2);return `<line x1="${x0.toFixed(2)}" y1="${y0.toFixed(2)}" x2="${x1.toFixed(2)}" y2="${y1.toFixed(2)}"/>`}).join('');
    const ls=$$('line',cg);ls.forEach(l=>{const L=2*r+3;l.style.strokeDasharray=L+' '+L;l.style.strokeDashoffset=RM?0:L});
    const tl=gsap.timeline();ls.forEach((l,k)=>tl.to(l,{strokeDashoffset:0,duration:.2,ease:'power2.in',onStart:()=>S.chalk(.25)},k*.26));
    tl.add(()=>{$('.whole',svg).style.display='none';cg.innerHTML='';$('.wedges',svg).style.display='';S.whoosh();
      const W=$$('.wedge',svg),L=W.filter(w=>Math.cos(w.dataset.m*Math.PI/180)<0).sort((a,b)=>Math.sin(a.dataset.m*Math.PI/180)-Math.sin(b.dataset.m*Math.PI/180)),
        R=W.filter(w=>Math.cos(w.dataset.m*Math.PI/180)>=0).sort((a,b)=>Math.sin(a.dataset.m*Math.PI/180)-Math.sin(b.dataset.m*Math.PI/180)),
        LF=FR.filter(f=>f[0]<50),RF=FR.filter(f=>f[0]>50);
      [[L,LF,1],[R,RF,-1]].forEach(([ws,fs,side])=>ws.forEach((w,i)=>{const m=+w.dataset.m,[wx,wy]=pol(m,r*.55),[fx,fy]=fs[i];
        gsap.to(w,{x:fx+side*7-wx,y:fy+3.6-wy,scale:.46,rotation:side*20,svgOrigin:`${wx} ${wy}`,duration:.9,delay:.15+i*.12+(side<0?.06:0),ease:'back.out(1.3)',onStart:()=>S.tap(.7)})}));
      later(()=>{S.ting();B.wipe('#t10b',0,1,x=>S.chalk(x));B.wipe($$('.bub .w',sc)[1],0,1);B.cue(sc,'Tap to continue');const v=VO.play('ten2',.1);B.ready(sc,1.4,v)},1.6)},'+=.15')},
  leave(){gsap.killTweensOf('#tenfx *')}};
$('#tenTap').addEventListener('click',e=>{e.stopPropagation();const sc=scene('ten');if(here(sc)&&!H.ten.cut&&!st.busy)H.ten.slice(sc)});

/* ---------- 3 · flip and multiply ---------- */
H.rule={enter(sc){const box=$('#box');box.innerHTML='';B.hide(['#r1','#r2','#e1','#e2','#e3','#e4','#pens']);
    gsap.set('#eq .in',{rotationX:0});gsap.set('#eq .dv',{opacity:1,rotation:0});gsap.set('#eq .ml',{opacity:0,rotation:-90});gsap.set('#pens',{x:0});
    const vo=VO.play('rule',.6);
    const tl=gsap.timeline({delay:.3});this.tl=tl;
    tl.add(()=>B.strokes(box,['M9 21 L91 20 L91.5 73 L8.5 73.5 Z'],{dur:1.1,ease:'power1.inOut',snd:d=>S.chalk(d)}))
      .add(()=>B.wipe($('#r1'),0,1.1,d=>S.chalk(d)),.6)
      .add(()=>B.wipe($('#r2'),0,1,d=>S.chalk(d)),1.9)
      .add(()=>{['#e1','#e2','#e3'].forEach((s,i)=>B.wipe($(s),i*.3,.45));S.chalk(1)},3.1)
      .add(()=>{S.whoosh()},4.4)
      .to('#eq .in',{rotationX:180,duration:.8,ease:'back.inOut(1.6)'},4.4)
      .to('#eq .dv',{opacity:0,rotation:90,duration:.4},4.5).to('#eq .ml',{opacity:1,rotation:0,duration:.4},4.7)
      .add(()=>{S.ting();B.wipe($('#e4'),0,1.2,d=>S.chalk(d))},5.4);
    B.after(sc,6.8,vo,()=>{const d=B.writeIn(sc,0,el=>el.id!=='pens');const v2=VO.play('write',.1);
      B.after(sc,d+.2,v2,()=>{B.setLine($('#pens'),'Thirty pens move at once.');VO.play('pens');S.scribble(true,.09);
        if(!RM)gsap.fromTo('#pens',{x:0},{x:'.15em',duration:.08,repeat:15,yoyo:true,ease:'none'});
        later(()=>S.scribble(false),2.6);B.ready(sc,2.8)})})},
  leave(){this.tl&&this.tl.kill();S.scribble(false)}};

/* ---------- 4 · half a friend ---------- */
const DOODLE=['M50 12 C29 12 12 29 12 50 C12 71 29 88 50 88','M50 8 L50 92','M30 34 C33 31 37 34 34 37 C31 40 27 37 30 34','M24 56 C27 53 31 56 28 59 C25 62 21 59 24 56','M36 70 C39 67 43 70 40 73 C37 76 33 73 36 70',
  'M50 24 C61 24 69 31 69 41 C69 51 61 57 50 57','M59 37 L59 40','M54 47 C57 50 62 49 64 45','M67 33 C79 27 86 37 80 46 C77 41 73 38 69 38','M50 57 L63 82 L50 82','M55 82 L55 94','M61 82 L61 94'];
H.think={enter(sc){B.kb(sc);const dd=$('#doodle');dd.innerHTML='';gsap.set('#taps path',{opacity:0});gsap.set('.puffs i',{scale:1});
    if(!RM)[.4,1.0,1.6].forEach(t=>later(()=>{S.tap();gsap.fromTo('#taps path',{opacity:1},{opacity:0,duration:.25})},t));
    later(()=>{if(!RM)gsap.fromTo('.puffs i',{scale:0},{scale:1,duration:.35,stagger:.12,ease:'back.out(3)',transformOrigin:'50% 50%'});S.pop();
      B.strokes(dd,DOODLE,{dur:.32,gap:.04,ease:'power1.inOut',snd:d=>S.noise(d,'bandpass',700,1100,.05,1.2)})},2);
    const Q=['#q1','#q2','#q3'].map(q=>$(q));gsap.set(Q,{opacity:0,scale:.8});B.hide(Q.map(q=>$('.w',q)));const nav=st.nav;
    const pop=i=>{const q=Q[i],t=$('.w',q);if(st.nav!==nav)return Promise.resolve();S.pop();
      if(RM)gsap.set(q,{opacity:1,scale:1});else gsap.to(q,{opacity:1,scale:1,duration:.4,ease:'back.out(2.4)',transformOrigin:i===1?'85% 0%':'15% 0%'});
      const dur=Math.min(1.6,.35+t.textContent.length*.034);B.wipe(t,.15,dur);return Promise.all([VO.play('think'+(i+1),.2),wait(dur+.3)])};
    wait(.7).then(()=>pop(0)).then(()=>wait(.2)).then(()=>pop(1)).then(()=>wait(.2)).then(()=>{if(st.nav!==nav)return;B.auto(sc,0,pop(2),.9)})}};

/* ---------- 5 · the class giggles; you answer as Ms. Rao ---------- */
H.freeze={done:false,enter(sc){this.done=false;B.kb(sc);clearPatches(sc);const fr=$('#frzFr'),img=$('img',fr);whenImg(img,()=>{if(here(sc)&&!$('.patch',fr))patchRect(fr,img,[76,30,23,42],[48.5,-5,24,42],.12)});
    $('#qmark').innerHTML='';B.hide(['#f1','#f2']);
    $$('.pick',sc).forEach(b=>{b.setAttribute('aria-pressed',b.dataset.pick===pick);gsap.set(b,{opacity:0,y:20})});
    later(()=>B.strokes($('#qmark'),['M30 30 C30 12 70 10 70 30 C70 44 50 46 50 62','M50 82 L50 84'],{dur:.6,gap:.18,snd:d=>S.chalk(d)}),1.4);
    const d=B.setLine($('#f1'),'Ms. Rao stops, chalk in hand.',.6);const vo=VO.play('freeze',.6);
    later(()=>{B.setLine($('#f2'),'You’re Ms. Rao now. What do you say?');gsap.to($$('.pick',sc),{opacity:1,y:0,duration:.45,stagger:.15,ease:'back.out(2)'})},d+.6);
    if(pick)B.after(sc,d+1.4,vo,()=>this.answered(sc),.6)},
  beat(sc){if(this.done)return false;if(!this.nag){this.nag=1;gsap.fromTo($$('.pick',sc),{x:-10},{x:0,duration:.6,ease:'elastic.out(1,.3)'});return true}return false},
  answered(sc){if(this.done)return;this.done=true;B.auto(sc,.4,0,.2)}};
$$('.pick').forEach(b=>b.onclick=e=>{e.stopPropagation();const sc=scene('freeze');if(H.freeze.done||!here(sc))return;pick=b.dataset.pick;try{sessionStorage.setItem('pz-pick',pick)}catch(x){}
  $$('.pick',sc).forEach(x=>{x.setAttribute('aria-pressed',x===b);if(x!==b)gsap.to(x,{opacity:.35,duration:.3})});S.thud(.5);
  const vo=VO.play('pick_'+pick,.1);H.freeze.done=true;B.unready(sc);B.after(sc,1.2,vo,()=>B.go(st.cur+1),.9)});

/* through her glasses into 1997 */
B.TR.lens=(a,b,done)=>{const o=B.pushOrigin(a);S.whoosh();later(()=>S.chime(),.55);
  gsap.set(a,{zIndex:2,transformOrigin:o});gsap.set(b,{zIndex:3,opacity:1,clipPath:`circle(0% at ${o})`});
  gsap.timeline({onComplete:done})
    .to(a,{scale:5,duration:1.3,ease:'power2.in'},0)
    .to(a,{filter:'sepia(1) brightness(1.3) blur(3px)',duration:1,ease:'power1.in'},.2)
    .to(b,{clipPath:`circle(150% at ${o})`,duration:1.1,ease:'power2.in'},.55)
    .fromTo(b,{scale:1.25,filter:'brightness(1.6) sepia(.6)'},{scale:1,filter:'brightness(1) sepia(0)',duration:1.4,ease:'power2.out'},.55)};

/* ---------- 6 · 1997 ---------- */
H.then={enter(sc){B.kb(sc,1.05);B.hide(['#p1','#p2']);gsap.set('#gb',{opacity:0,y:'3cqw',rotation:-3});
    if(!RM)this.fl=gsap.to($('.flick',sc),{opacity:.5,duration:.08,repeat:-1,yoyo:true,repeatDelay:1.3,ease:'steps(1)'});
    const d=B.writeIn(sc,.8),vo=VO.play('then',.6);
    B.after(sc,d,vo,()=>{S.thud(.35);gsap.to('#gb',{opacity:1,y:0,rotation:-1.5,duration:.6,ease:'back.out(1.8)'});B.wipe($('#p1'),.5,.7,x=>S.chalk(x));B.wipe($('#p2'),1.3,1,x=>S.chalk(x));const v2=VO.play('old',1.4);B.auto(sc,2.7,v2,1.2)})},
  leave(){this.fl&&this.fl.kill()}};

/* ---------- 7 · the bell ---------- */
H.bell={enter(sc){const tk=$('#ticks');if(!tk.childElementCount)tk.innerHTML=Array.from({length:12},(_,i)=>`<line x1="50" y1="${i%3?10:9}" x2="50" y2="${i%3?15:17}" transform="rotate(${i*30} 50 50)"/>`).join('');
    const mh=$('#mh'),o={a:342};mh.setAttribute('transform','rotate(342 50 50)');B.hide(['#n1','#n2']);
    B.wipe($('#n1'),.5,.8,x=>S.pen(x));B.wipe($('#n2'),1.3,.8,x=>S.pen(x));
    const d=B.writeIn(sc,.6,el=>el.id!=='b2'),vo=VO.play('bell',.6);
    [1.2,2.2,3.2].forEach((t,i)=>later(()=>{S.tick();gsap.to(o,{a:348+i*6,duration:.25,ease:'back.out(4)',onUpdate:()=>mh.setAttribute('transform',`rotate(${o.a} 50 50)`)})},t));
    B.after(sc,Math.max(d,3.6),vo,()=>{S.bell();if(!RM)gsap.fromTo('#bellFr',{x:0},{x:3,duration:.05,repeat:13,yoyo:true,ease:'none',clearProps:'x'});
      B.setLine($('#b2'),'The bell rings.');const v2=VO.play('bell2',.3);B.auto(sc,1.6,v2,.8)},.3)}};

/* ---------- 8 · full marks ---------- */
H.test={enter(sc){B.hide(['#t0','#t1']);$('#tick0').innerHTML='';$('#tick').innerHTML='';const art=$$('.art,.glc',sc);gsap.set(art,{scale:1,transformOrigin:'76% 64%'});
    B.wipe($('#t0'),.5,.9,x=>S.pen(x));later(()=>B.strokes($('#tick0'),B.TICK,{dur:.45,cb:()=>S.thud(.4)}),1.5);
    B.wipe($('#t1'),2.1,.9,x=>S.pen(x));later(()=>B.strokes($('#tick'),B.TICK,{dur:.45,cb:()=>S.thud(.5)}),3.1);
    const d=B.writeIn(sc,3.8),vo=VO.play('test',.6);
    B.after(sc,d,vo,()=>{if(!RM)gsap.to($$('.art,.glc',sc),{scale:1.35,duration:2.4,ease:'power1.inOut'});B.auto(sc,2.2,0,0)},.4)},
  leave(sc){gsap.killTweensOf($$('.art,.glc',sc))}};

/* ---------- 9 · the margin ---------- */
H.margin={enter(sc){const c=$('.closing',sc),g=$('.qglow',sc);gsap.set(c,{opacity:0,xPercent:-30,yPercent:-30});gsap.set(g,{opacity:0});
    if(!RM){gsap.to(g,{opacity:1,duration:.6,delay:.4,yoyo:true,repeat:3});gsap.to(c,{opacity:1,xPercent:0,yPercent:0,duration:3.2,delay:1.4,ease:'power2.inOut'});later(()=>S.thud(.4),4.5)}
    const d=B.writeIn(sc,2.2),vo=VO.play('margin',2);B.ready(sc,Math.max(d,4.6),vo)}};

/* ---------- 10 · which one ---------- */
let motes=0;
function startMotes(cv){cancelAnimationFrame(motes);if(RM)return;const w=cv.width=cv.clientWidth*2,h=cv.height=cv.clientHeight*2,g=cv.getContext('2d');
  const P=Array.from({length:46},()=>({x:Math.random()*w,y:Math.random()*h,r:(.6+Math.random()*1.6)*w/540,v:.1+Math.random()*.3,p:Math.random()*6}));
  const f=t=>{g.clearRect(0,0,w,h);for(const m of P){m.y-=m.v*w/1000;m.x+=Math.sin(t/1400+m.p)*.25;if(m.y<0)m.y=h;g.globalAlpha=.35+.35*Math.sin(t/700+m.p);g.fillStyle='#fff1c8';g.beginPath();g.arc(m.x,m.y,m.r,0,7);g.fill()}motes=requestAnimationFrame(f)};motes=requestAnimationFrame(f)}
H.last={enter(sc){B.kb(sc,1.06);startMotes($('.motes',sc));const sk=$('#sticky');gsap.set(sk,{opacity:0,scale:.6,rotation:3});
    sk.innerHTML=pick==='rule'?'<b>You said: “Just remember the rule.”</b><br>So did her teacher, in 1997.':pick==='find'?'<b>You said: “Let’s find out.”</b><br>Ms. Rao chose the rule.':'<b>You didn’t answer.</b><br>The bell did.';
    const d=B.writeIn(sc,.6),vo=VO.play('last',.6);later(()=>{S.thud(.5);gsap.to(sk,{opacity:1,scale:1,rotation:3,duration:.5,ease:'back.out(2)'})},Math.max(1.5,d*.7));B.ready(sc,d+.6,vo)},
  leave(){cancelAnimationFrame(motes)}};

H.end={enter(sc){const c=$('#copy');c.textContent='Copy link';VO.play('end',.6)}};
B.onRestart=()=>{pick=null;H.freeze.nag=0;try{sessionStorage.removeItem('pz-pick')}catch(e){}};

B.boot();
}
