/* Crayon sketch engine: every drawing is a list of strokes that draw themselves.
   Coordinates are 0–100 on a square card. */
(function(){
const rng=seed=>{let s=(seed*2654435761)>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));

function hatch(poly,ang,gap){
  const c=Math.cos(ang),s=Math.sin(ang);
  const rot=poly.map(([x,y])=>[x*c+y*s,-x*s+y*c]);
  const ys=rot.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),out=[];let f=false;
  for(let y=y0+gap*.5;y<y1;y+=gap){const xs=[];
    for(let i=0;i<rot.length;i++){const [ax,ay]=rot[i],[bx,by]=rot[(i+1)%rot.length];if((ay<=y&&by>y)||(by<=y&&ay>y))xs.push(ax+(y-ay)/(by-ay)*(bx-ax))}
    if(xs.length<2)continue;let a=Math.min(...xs)+.4,b=Math.max(...xs)-.4;if(b<a)continue;if(f)[a,b]=[b,a];f=!f;out.push([a,y],[b,y])}
  return out.map(([x,y])=>[x*c-y*s,x*s+y*c]);
}
function mk(seed){
  const r=rng(seed),ops=[];
  const W=(pts,amt=.55)=>{const out=[];let ox=0,oy=0;
    for(let i=0;i<pts.length-1;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1],d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/1.1));
      for(let k=0;k<n;k++){const t=k/n;ox=ox*.82+(r()-.5)*amt;oy=oy*.82+(r()-.5)*amt;out.push([x0+(x1-x0)*t+ox,y0+(y1-y0)*t+oy])}}
    const l=pts[pts.length-1];if(l)out.push([l[0]+ox,l[1]+oy]);return out};
  const g={r,ops,
    j:(a=1)=>(r()-.5)*2*a,
    line:(pts,c,w=1.5,a=1,x={})=>{if(pts.length>1)ops.push({pts:W(pts),c,w,a,...x})},
    fill:(poly,c,ang=.6,gap=2.2,w=2.2,a=.9,x={})=>{const h=hatch(poly,ang,gap);if(h.length>1)ops.push({pts:W(h,.3),c,w,a,...x})},
    box:(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],
    circ:(cx,cy,R,n=20,s=0,rx)=>Array.from({length:n},(_,i)=>{const t=s+i/n*Math.PI*2;return[cx+Math.cos(t)*(rx||R),cy+Math.sin(t)*R]}),
  };
  g.rect=(x,y,w,h,c,lw=1.5)=>g.line([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y-.5]],c,lw);
  g.ring=(cx,cy,R,c,lw=1.4,rx)=>{const p=g.circ(cx,cy,R,22,r()*6,rx);p.push(p[0],p[1]);g.line(p,c,lw)};
  g.grass=(y,c='#43a047',x0=3,x1=97)=>{const p=[];for(let x=x0;x<x1;x+=2.2)p.push([x,y+g.j(.6)],[x+1.1,y-2.4-r()*1.6]);g.line(p,c,1.25)};
  g.sky=(poly,c='#7fb8ee',a=.5)=>g.fill(poly,c,1.15,3,1.5,a*.9);
  g.tree=(x,y,R=8,c='#4caf50')=>{g.line([[x,y+R*.6],[x,y+R*1.9]],'#8b5a35',2.2);g.fill(g.circ(x,y,R,14),c,.9,2,2,.85);g.ring(x,y,R,'#2e7d32',1.1)};
  g.win=(x,y,w,h,glow)=>{ if(glow){g.fill(g.box(x,y,w,h),'#ffd23f',.7,1.15,1.7,1,{glow:[x+w/2,y+h/2]})}else g.fill(g.box(x,y,w,h),'#262626',.7,1.25,1.6,1);g.rect(x,y,w,h,'#262626',1.1)};
  g.done=(dx=0,dy=0,mirror=false,sc=1)=>{for(const o of ops){o.pts=o.pts.map(([x,y])=>{let X=50+(x-50)*sc+dx,Y=50+(y-50)*sc+dy;if(mirror)X=100-X;return[X,Y]});if(o.glow){let [x,y]=o.glow;x=50+(x-50)*sc+dx;y=50+(y-50)*sc+dy;if(mirror)x=100-x;o.glow=[x,y]}}return ops};
  return g;
}
const shade=(h,k)=>'#'+hex(h).map(v=>Math.round(v*k).toString(16).padStart(2,'0')).join('');

/* The page-12 house: sun, smoke, mountains, triangle roof. */
function textbook(seed,roof='#e53935'){
  const g=mk(seed),{j,line,fill,box,circ,ring,rect}=g;
  g.sky([[5,5],[60,5],[5,44]]);
  line([[4,57],[12,45],[20,53],[28,43],[35,52]],'#3d8fe0',1.7);
  line([[65,51],[72,42],[80,51],[88,41],[96,53]],'#3d8fe0',1.7);
  const sx=79+j(1.5),sy=17+j(1.5);
  fill(circ(sx,sy,6.6,14),'#ffd02f',.4,1.7,1.9,.95);ring(sx,sy,7,'#efb300',1.3);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2;line([[sx+Math.cos(a)*9.6,sy+Math.sin(a)*9.6],[sx+Math.cos(a)*13.2,sy+Math.sin(a)*13.2]],'#efb300',1.5)}
  line([[sx-2.6,sy-1.8],[sx-2.3,sy-.9]],'#b86b00',1.5);line([[sx+2.3,sy-1.8],[sx+2.6,sy-.9]],'#b86b00',1.5);
  line([[sx-3,sy+1.6],[sx-1.4,sy+3.2],[sx+1.4,sy+3.2],[sx+3,sy+1.6]],'#b86b00',1.2);
  line([[31,44],[31,26.5],[37,26.5],[37,38]],'#474747',1.5);
  for(let i=0;i<3;i++)ring(33.5+i*5.4,22-i*4.2,2.8+i*.7,'#7d7d7d',1.2);
  fill([[22,52],[50,31],[78,52]],roof,.32,2,2.3,.95);line([[21,52.4],[50,30.6],[79,52.4],[21,52.4]],shade(roof,.72),1.5);
  rect(28,52.5,44,31.5,'#474747',1.6);
  rect(34,59,9,8,'#474747',1.3);line([[38.5,59],[38.5,67]],'#474747',1);
  line([[52,84],[52,63],[61.5,63],[61.5,84]],'#474747',1.5);
  fill(box(4,79,17,7),'#4caf50',1.25,1.7,1.6,.9);fill(box(79,79,17,7),'#4caf50',1.25,1.7,1.6,.9);
  g.grass(87);
  return g.done(j(2.5),j(1.5),false,1+j(.03));
}

/* Apartment block with one yellow window (Mira's home is one of these). */
function apartment(seed,o={}){
  const g=mk(seed),{j,line,fill,box,rect}=g,fl=o.floors||4,wall=o.wall||'#a9a9a9',x0=o.x0||31,x1=o.x1||69,base=80,fh=Math.min(12,(base-14)/fl),top=base-fl*fh;
  g.sky([[5,5],[95,5],[95,62],[5,62]],'#4f9fea',.5);
  fill(box(x0,top,x1-x0,base-top),wall,1.25,2.3,2.2,.85);rect(x0,top,x1-x0,base-top,'#2f2f2f',1.6);
  for(let f=1;f<fl;f++)line([[x0+.6,top+f*fh],[x1-.6,top+f*fh]],'#f4f4f4',1.1,.9);
  const cols=o.cols||2,ww=Math.min(8,(x1-x0)/(cols*1.8)),yw=o.yellow||[0,cols-1];let Y;
  for(let f=0;f<fl;f++)for(let c=0;c<cols;c++){const wx=x0+(x1-x0)*(c+.5)/cols-ww/2,wy=top+f*fh+fh*.25;if(f===yw[0]&&c===yw[1]){Y=[wx,wy];continue}g.win(wx,wy,ww,fh*.5)}
  const tx=(x0+x1)/2+3;rect(tx-5,top-8,10,6.5,'#2f2f2f',1.3);fill(box(tx-5,top-8,10,6.5),'#555',.6,1.6,1.5,.85);
  line([[x0-1,top-1.6],[x1+1,top-1.6]],'#2f2f2f',1.2);for(let x=x0;x<=x1;x+=4)line([[x,top-1.6],[x,top]],'#2f2f2f',.9);
  if(!o.noTrees){g.tree(15+j(),60,7.5);g.tree(85+j(),60,7.5)}
  fill(box(6,72,37,8),'#9a9a9a',1.3,2.4,1.6,.55);fill(box(57,72,37,8),'#9a9a9a',1.3,2.4,1.6,.55);
  line([[6,72],[43,72]],'#2f2f2f',1.2);line([[57,72],[94,72]],'#2f2f2f',1.2);
  rect(43,71,14,9,'#2f2f2f',1.3);for(let x=45;x<57;x+=2.4)line([[x,71],[x,80]],'#2f2f2f',.9);
  g.grass(84,'#7cb342');
  g.win(Y[0],Y[1],ww,fh*.5,true);
  return g.done(o.dx??j(1.5),j(1),o.mirror);
}
function hut(seed,o={}){
  const g=mk(seed),{j,line,fill,box,circ,rect}=g;
  g.sky([[5,5],[95,5],[95,40],[5,48]],'#86c5f0',.5);
  fill(box(26,56,48,26),'#c9824e',1.3,2.6,2,.8);rect(26,56,48,26,'#5d3a1e',1.5);
  const dome=[];for(let i=0;i<=16;i++){const t=Math.PI+i/16*Math.PI;dome.push([50+Math.cos(t)*31,57+Math.sin(t)*26])}
  fill(dome,'#d9a441',.45,2,2.3,.95);line(dome.concat([dome[0]]),'#7a5524',1.5);
  for(let i=1;i<6;i++){const t=Math.PI+i/6*Math.PI;line([[50,32],[50+Math.cos(t)*30,57+Math.sin(t)*25]],'#9a6a2a',1)}
  fill(box(45,64,10,18),'#5b3a1e',.3,1.4,1.8,1);
  line([[86,84],[84,60],[85,40]],'#8b5a35',2.6);
  for(const a of [-2.6,-2,-1.2,-.5,.1])line([[85,40],[85+Math.cos(a)*13,40+Math.sin(a)*9+5]],'#3c9a40',1.7);
  g.grass(84,'#5aa83e');
  g.win(31,63,8,7,true);
  return g.done(j(2),j(1),o.mirror);
}
function chawl(seed,o={}){
  const g=mk(seed),{j,line,fill,box,rect,r}=g,wall=o.wall||'#e8c37a';
  g.sky([[5,5],[95,5],[95,34],[5,34]],'#7fb8ee',.5);
  fill(box(7,36,86,46),wall,1.25,2.8,2.1,.7);rect(7,36,86,46,'#3a2f25',1.6);
  line([[7,59],[93,59]],'#3a2f25',1.4);line([[5,36],[95,36]],'#3a2f25',1.8);
  const dc=['#3d7bd9','#2e9e6a','#8e44ad','#d7312c','#3d7bd9','#2e9e6a'];let Y;const yi=Math.floor(r()*5);
  for(const fy of [41,64])for(let i=0;i<5;i++){const x=12+i*16.5;
    if(fy===41&&i===yi){Y=[x,fy+3];continue}
    if(r()<.5){fill(box(x,fy+1,6,13),dc[(i+fy)%6],.3,1.3,1.6,.95);rect(x,fy+1,6,13,'#3a2f25',1)}else g.win(x,fy+3,7,6)}
  for(let x=8;x<93;x+=3)line([[x,52],[x,59]],'#3a2f25',.8);line([[7,52],[93,52]],'#3a2f25',1.1);
  line([[10,46],[90,47.5]],'#666',.8);
  const cl=['#e53935','#ffd23f','#3d7bd9','#ff8a65'];for(let i=0;i<4;i++){const x=20+i*17;fill(box(x,47,5,6),cl[i],.4,1.3,1.5,.95)}
  g.grass(85,'#7cb342');
  g.win(Y[0],Y[1],7,6,true);
  return g.done(0,j(1),o.mirror);
}
function village(seed,o={}){
  const g=mk(seed),{j,line,fill,box,rect}=g,roof=o.roof||'#d4572a';
  g.sky([[5,5],[95,5],[95,40],[5,40]],'#7fb8ee',.5);
  fill(box(20,52,60,30),'#f2d7a2',1.3,2.8,2,.75);rect(20,52,60,30,'#5d3a1e',1.5);
  const rp=[[13,53],[28,33],[72,33],[87,53]];fill(rp,roof,.25,2,2.3,.95);line(rp.concat([rp[0]]),shade(roof,.65),1.5);
  for(let x=32;x<72;x+=5)line([[x,34],[x-6,52]],shade(roof,.6),.8);
  line([[20,58],[80,58]],'#5d3a1e',1);for(const x of [24,40,60,76])line([[x,58],[x,82]],'#8b5a35',1.8);
  fill(box(45,64,10,18),'#6d4425',.3,1.4,1.8,1);
  fill(box(64,74,7,8),'#c0663a',.3,1.4,1.6,1);line([[67.5,74],[67.5,69],[65,67],[67.5,69],[70,66.5]],'#2e7d32',1.3);
  g.tree(10,52,6.5,'#3f9b45');
  g.grass(85,'#5aa83e');
  g.win(28,63,9,7,true);
  return g.done(j(2),j(1),o.mirror);
}
function tower(seed,o={}){
  const g=mk(seed),{j,line,fill,box,rect,r}=g,wall=o.wall||'#9fb6cf';
  g.sky([[5,5],[95,5],[95,70],[5,70]],'#4f9fea',.45);
  fill(box(64,46,24,36),'#d6b48f',1.2,2.8,2,.7);rect(64,46,24,36,'#333',1.3);for(let y=50;y<80;y+=7)for(const x of [68,77])g.win(x,y,5,3.5);
  fill(box(30,10,30,72),wall,1.3,2.8,2.1,.75);rect(30,10,30,72,'#2c2c2c',1.6);
  let Y;const yr=1+Math.floor(r()*5),yc=Math.floor(r()*3);
  for(let row=0;row<8;row++)for(let c=0;c<3;c++){const x=33+c*9.2,y=13+row*8.4;if(row===yr&&c===yc){Y=[x,y];continue}g.win(x,y,5.6,4.2)}
  line([[24,82],[24,6]],'#e0a500',1.4);line([[24,6],[48,6]],'#e0a500',1.4);line([[24,10],[30,6]],'#e0a500',1);
  g.grass(85,'#7cb342');
  g.win(Y[0],Y[1],5.6,4.2,true);
  return g.done(j(2),0,o.mirror);
}
function bungalow(seed,o={}){
  const g=mk(seed),{j,line,fill,box,rect}=g,wall=o.wall||'#f6a5b5';
  g.sky([[5,5],[95,5],[95,40],[5,40]],'#7fb8ee',.5);
  fill(box(18,40,64,42),wall,1.25,2.8,2.1,.75);rect(18,40,64,42,'#333',1.6);
  line([[15,40],[85,40]],'#333',2);line([[18,61],[82,61]],'#333',1.2);
  for(let x=20;x<81;x+=3.5)line([[x,54],[x,61]],'#333',.8);line([[18,54],[82,54]],'#333',1.1);
  fill(g.circ(26,36,3.5,10),'#3f9b45',1,1.4,1.6,.9);fill(g.circ(74,36,3.5,10),'#3f9b45',1,1.4,1.6,.9);
  g.win(26,45,10,7);fill(box(44,66,12,16),'#8b5a35',.3,1.4,1.8,1);rect(44,66,12,16,'#333',1.2);g.win(64,67,10,7);
  rect(5,74,13,8,'#333',1);rect(82,74,13,8,'#333',1);
  g.grass(85,'#7cb342');
  g.win(64,45,10,7,true);
  return g.done(j(2),j(1),o.mirror);
}
const mira=seed=>apartment(seed,{floors:4,wall:'#a9a9a9',yellow:[0,1],dx:0});

/* Renderer: draws a stroke list into a canvas a little at a time. */
const PAPER='#fffaf0';
class Sketch{
  constructor(canvas,ops,{onGlow}={}){this.cv=canvas;this.x=canvas.getContext('2d');this.ops=ops;this.onGlow=onGlow;this.k=canvas.width/100;this.pats={};
    let tot=0;for(const o of ops){o.cum=[0];for(let i=1;i<o.pts.length;i++)o.cum.push(o.cum[i-1]+Math.hypot(o.pts[i][0]-o.pts[i-1][0],o.pts[i][1]-o.pts[i-1][1]));o.len=o.cum[o.cum.length-1];tot+=o.len}
    this.total=tot;this.reset()}
  pat(c){if(this.pats[c])return this.pats[c];const t=document.createElement('canvas');t.width=t.height=48;const x=t.getContext('2d'),d=x.createImageData(48,48),[r,g,b]=hex(c);
    for(let i=0;i<d.data.length;i+=4){const v=Math.random();d.data[i]=r;d.data[i+1]=g;d.data[i+2]=b;d.data[i+3]=v<.6?205+Math.random()*50:v<.84?110:0}x.putImageData(d,0,0);return this.pats[c]=this.x.createPattern(t,'repeat')}
  reset(){const x=this.x,W=this.cv.width;x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle=PAPER;x.fillRect(0,0,W,W);
    for(let i=0;i<260;i++){x.fillStyle=`rgba(120,90,50,${Math.random()*.05})`;x.fillRect(Math.random()*W,Math.random()*W,1+Math.random()*2,1+Math.random()*2)}
    this.drawn=0;this.oi=0;this.pi=0;this.t0=null;this.active=false;this.complete=false;for(const o of this.ops){o.d=0;o.lastPt=null}}
  start(delay,dur){this.t0=performance.now()+delay*1000;this.dur=dur*1000;this.active=true}
  tick(now){if(!this.active||now<this.t0)return;let p=Math.min(1,(now-this.t0)/this.dur);p=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;p=.15*((now-this.t0)/this.dur)+.85*p;this.to(Math.min(1,p)*this.total);if(this.drawn>=this.total-1e-6){this.active=false;this.complete=true}}
  finish(){this.to(this.total);this.active=false;this.complete=true}
  to(L){const x=this.x,k=this.k;x.lineCap='round';x.lineJoin='round';
    while(this.oi<this.ops.length&&this.drawn<L-1e-6){const o=this.ops[this.oi],need=L-this.drawn,start=this.pi;let i=this.pi;
      const target=o.d+need;while(i<o.pts.length-1&&o.cum[i+1]<=target)i++;
      let endPt=null;if(i<o.pts.length-1&&target>o.cum[i]){const seg=o.cum[i+1]-o.cum[i],t=(target-o.cum[i])/seg;endPt=[o.pts[i][0]+(o.pts[i+1][0]-o.pts[i][0])*t,o.pts[i][1]+(o.pts[i+1][1]-o.pts[i][1])*t]}
      x.globalAlpha=o.a;x.strokeStyle=this.pat(o.c);x.lineWidth=o.w*k;x.beginPath();
      const sp=o.lastPt||o.pts[start];x.moveTo(sp[0]*k,sp[1]*k);for(let q=start+1;q<=i;q++)x.lineTo(o.pts[q][0]*k,o.pts[q][1]*k);if(endPt)x.lineTo(endPt[0]*k,endPt[1]*k);x.stroke();
      o.lastPt=endPt||o.pts[i];
      if(i>=o.pts.length-1){this.drawn+=o.len-o.d;o.d=o.len;this.oi++;this.pi=0;
        if(o.glow){const [gx,gy]=o.glow,gr=x.createRadialGradient(gx*k,gy*k,0,gx*k,gy*k,14*k);gr.addColorStop(0,'rgba(255,214,60,.45)');gr.addColorStop(1,'rgba(255,214,60,0)');x.globalAlpha=1;x.fillStyle=gr;x.fillRect(0,0,100*k,100*k);this.onGlow&&this.onGlow(o.glow)}}
      else{this.drawn+=target-o.d;o.d=target;this.pi=i}}
    x.globalAlpha=1}
}
window.Sk={Sketch,textbook,apartment,hut,chawl,village,tower,bungalow,mira};
})();
