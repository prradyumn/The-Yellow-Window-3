/* The Yellow Window: 3D layer.
   One WebGL canvas, moved to whichever page is open. Three modes:
   depth  : pop-up parallax on a painting (depth map + tilt / mouse / slow drift)
   fly    : Mira's drawing becomes a pop-up and the camera flies in through the yellow window
   city   : the 30 home drawings fold up into a paper neighbourhood at night
   If WebGL is missing, the phone is slow, or reduced motion is on, GL.ok stays false and the
   book plays its 2D version. Build: npx esbuild src/gl.js --bundle --minify --format=iife --outfile=lib/gl.js */
import {WebGLRenderer,Scene,OrthographicCamera,PerspectiveCamera,PlaneGeometry,BoxGeometry,CircleGeometry,Mesh,Group,
  ShaderMaterial,MeshBasicMaterial,Texture,CanvasTexture,Color,Vector2,Vector3,CatmullRomCurve3,
  SRGBColorSpace,NoColorSpace,LinearFilter,RepeatWrapping,AdditiveBlending} from 'three';

const W=window,D=document;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FORCE=/[?&]gl=force/.test(location.search);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GL={ok:false,depthOff:false,tilt:{x:0,y:0}};W.GL=GL;
let R=null,canvas=null,dprCap=2,loopOn=false,mode=null,last=0,ema=16,slowT=0,gen=0;

/* ---------- renderer ---------- */
function init(){
  if(RM||!W.gsap)return;
  const lite=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2);
  if(lite)dprCap=1.25;
  canvas=D.createElement('canvas');canvas.className='glc';canvas.setAttribute('aria-hidden','true');
  try{R=new WebGLRenderer({canvas,antialias:!lite,alpha:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!FORCE})}catch(e){R=null;return}
  R.setClearColor(0x000000,0);R.outputColorSpace=SRGBColorSpace;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();GL.ok=false;idle()});
  GL.ok=true;['p1','p2','p3','p4','p5','p6','p7','p8','p9'].forEach(loadDepth);
}
function size(w,h){R.setPixelRatio(Math.min(W.devicePixelRatio||1,dprCap));R.setSize(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),false)}
function put(el,after){ // put the canvas over an element, same box
  if(after){if(canvas.previousElementSibling!==after)after.after(canvas)}else if(canvas.parentNode!==el)el.appendChild(canvas);
  const s=canvas.style,ref=after||el;s.position='absolute';
  if(after){s.left=after.offsetLeft+'px';s.top=after.offsetTop+'px';s.width=after.offsetWidth+'px';s.height=after.offsetHeight+'px';s.zIndex=(parseInt(getComputedStyle(after).zIndex)||0)+1}
  else{s.left='0';s.top='0';s.width='100%';s.height='100%'}
  size(ref.offsetWidth||el.clientWidth,ref.offsetHeight||el.clientHeight)}
function idle(){gen++;if(mode&&mode.end)mode.end();mode=null;loopOn=false;if(canvas&&canvas.parentNode)canvas.remove();if(canvas)canvas.style.opacity=''}
GL.idle=idle;GL.el=()=>canvas;
GL.freeze=()=>{loopOn=false};
GL.resize=()=>{if(mode&&mode.resize)mode.resize()};

/* ---------- tilt: gyroscope on phones, mouse on desktop, slow drift otherwise ---------- */
const tgt={x:0,y:0},cur=GL.tilt;let gyro=false,base=null,mouseAt=-1e9;
function ori(e){if(e.beta==null||e.gamma==null)return;gyro=true;if(!base)base={b:e.beta,g:e.gamma};
  base.b+=(e.beta-base.b)*.003;base.g+=(e.gamma-base.g)*.003;
  tgt.x=clamp((e.gamma-base.g)/14,-1,1);tgt.y=clamp((e.beta-base.b)/14,-1,1)}
GL.enableTilt=()=>{const O=W.DeviceOrientationEvent;if(!O||!GL.ok)return;
  if(typeof O.requestPermission==='function')O.requestPermission().then(s=>{if(s==='granted')addEventListener('deviceorientation',ori)}).catch(()=>{});
  else addEventListener('deviceorientation',ori)};
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const a=D.getElementById('app');if(!a)return;const r=a.getBoundingClientRect();
  tgt.x=clamp(((e.clientX-r.left)/r.width-.5)*2.2,-1,1);tgt.y=clamp(((e.clientY-r.top)/r.height-.5)*2.2,-1,1);mouseAt=performance.now()});
function tilt(t,dt){if(!gyro&&t-mouseAt>2500){const s=t/1000;tgt.x=Math.sin(s*.42)*.75;tgt.y=Math.sin(s*.31+1.3)*.5}
  const k=1-Math.exp(-dt/1000*2.6);cur.x+=(tgt.x-cur.x)*k;cur.y+=(tgt.y-cur.y)*k}

/* ---------- loop + slow-phone watchdog ---------- */
function loop(t){if(!loopOn)return;requestAnimationFrame(loop);const dt=Math.min(100,last?t-last:16);last=t;if(D.hidden)return;
  tilt(t,dt);if(mode&&mode.frame)mode.frame(t,dt);
  if(mode&&mode.render){ema=ema*.94+dt*.06;if(ema>42){slowT+=dt;if(slowT>2000){slowT=0;degrade()}}else slowT=Math.max(0,slowT-dt)}}
function run(){if(!loopOn){loopOn=true;last=0;ema=16;slowT=0;requestAnimationFrame(loop)}}
function degrade(){if(dprCap>1){dprCap=1;if(mode&&mode.resize)mode.resize();return}if(mode&&mode.kind==='depth'){GL.depthOff=true;idle()}}

/* ---------- textures ---------- */
const dcache={};
function loadDepth(n){if(dcache[n])return dcache[n].p;const o={};dcache[n]=o;
  o.p=new Promise(res=>{const im=new Image();im.onload=()=>{try{const t=new Texture(im);t.colorSpace=NoColorSpace;t.minFilter=t.magFilter=LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;o.tex=t;
    const c=D.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,64,64);o.data=x.getImageData(0,0,64,64).data;res(o)}catch(e){res(null)}};
    im.onerror=()=>res(null);im.src='art/depth/'+n+'.jpg'});return o.p}
const depthAt=(o,u,v)=>o.data[(clamp(Math.floor(v*64),0,63)*64+clamp(Math.floor(u*64),0,63))*4]/255;
const ctex=new Map();
function imgTex(img,srgb){const k=img.src+(srgb?'#s':'');let t=ctex.get(k);if(!t){t=new Texture(img);t.colorSpace=srgb?SRGBColorSpace:NoColorSpace;t.needsUpdate=true;ctex.set(k,t)}return t}
function cv(w,h,draw){const c=D.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
const rnd=(s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296)(7);
function grain(g,w,h,n,col){for(let i=0;i<n;i++){g.fillStyle=col.replace('A',(rnd()*.08).toFixed(3));g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}}
function hatch(g,w,h,col,a,ang,gap,lw){g.save();g.strokeStyle=col;g.globalAlpha=a;g.lineWidth=lw;g.lineCap='round';g.translate(w/2,h/2);g.rotate(ang);
  for(let y=-w;y<w;y+=gap){g.beginPath();g.moveTo(-w,y+rnd()*gap*.5);for(let x=-w;x<w;x+=12)g.lineTo(x,y+(rnd()-.5)*gap*.6);g.stroke()}g.restore()}
const texPaper=()=>{const t=cv(256,256,(g,w,h)=>{g.fillStyle='#f6efe5';g.fillRect(0,0,w,h);grain(g,w,h,1400,'rgba(120,90,60,A)')});t.wrapS=t.wrapT=RepeatWrapping;return t};
const texSky=()=>cv(512,256,(g,w,h)=>{g.fillStyle='#f6efe5';g.fillRect(0,0,w,h);hatch(g,w,h,'#7fb4e8',.45,-.5,7,3);grain(g,w,h,900,'rgba(120,90,60,A)')});
const texWall=top=>cv(256,256,(g,w,h)=>{g.fillStyle='#f3ece6';g.fillRect(0,0,w,h);hatch(g,w,h,top?'#a59c9c':'#9a9090',.55,top?.3:1.1,5,2.6);
  g.strokeStyle='#3a3434';g.lineWidth=7;g.strokeRect(3,3,w-6,h-6)});
const texGlow=()=>cv(128,128,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(255,236,150,1)');r.addColorStop(.35,'rgba(255,210,63,.75)');r.addColorStop(1,'rgba(255,190,40,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
const texShadow=()=>cv(64,64,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(40,20,5,.55)');r.addColorStop(1,'rgba(40,20,5,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
const texCork=(gw,gh)=>{const t=cv(256,256,(g,w,h)=>{g.fillStyle='#a9632f';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=rnd();g.fillStyle=v<.5?`rgba(60,25,5,${rnd()*.35})`:`rgba(230,170,110,${rnd()*.25})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2.5,1+rnd()*2.5)}});
  t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(gw/1.6,gh/1.6);return t};
// cut a piece out of a drawing; paper turns transparent so crayon strokes stand on their own
function cutout(img,x,y,w,h,alpha,mask){return cv(w,h,(g)=>{g.drawImage(img,x,y,w,h,0,0,w,h);if(!alpha)return;
  const id=g.getImageData(0,0,w,h),d=id.data;for(let i=0;i<d.length;i+=4){const r=d[i],gg=d[i+1],b=d[i+2],mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),lum=(r+gg+b)/3;
    let a=clamp((226-lum)/34+(mx-mn-26)/40,0,1);const p=i/4;if(mask&&mask(x+p%w,y+Math.floor(p/w)))a=0;d[i+3]=a*255}g.putImageData(id,0,0)})}

/* ---------- mode 1: depth parallax on a painting ---------- */
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FS=`precision highp float;uniform sampler2D map,dmap;uniform vec2 off,cover;uniform float zoom,os,focus;varying vec2 vUv;
void main(){vec2 c=vec2(.5),uv=c+(vUv-c)*cover,s=uv;
 for(int i=0;i<4;i++){float d=texture2D(dmap,s).r;float z=os*(1.+(zoom-1.)*(.3+1.4*d));s=c+(uv-c)/z-off*(d-focus);}
 gl_FragColor=texture2D(map,clamp(s,.002,.998));}`;
let dS=null,dM=null,dC=null;
function depthSetup(){if(dS)return;dS=new Scene();dC=new OrthographicCamera(-1,1,1,-1,0,1);
  dM=new ShaderMaterial({uniforms:{map:{value:null},dmap:{value:null},off:{value:new Vector2()},cover:{value:new Vector2(1,1)},zoom:{value:1},os:{value:1},focus:{value:.5}},vertexShader:VS,fragmentShader:FS,depthTest:false,depthWrite:false});
  dS.add(new Mesh(new PlaneGeometry(2,2),dM))}
GL.depth=async(img,name,o={})=>{
  if(!GL.ok||GL.depthOff||!img)return;const tok=++gen;const dd=await loadDepth(name);if(tok!==gen||!dd||!img.isConnected)return;
  if(mode&&mode.end)mode.end();depthSetup();
  dM.uniforms.map.value=imgTex(img);dM.uniforms.dmap.value=dd.tex;dM.uniforms.focus.value=o.focus??.5;
  const frame=img.parentElement,fr=frame.classList.contains('fr');
  const ov=fr?[...frame.children].filter(e=>e!==img&&e!==canvas&&!e.classList.contains('sun')).map(el=>({el})):[];
  const measure=()=>{put(frame,img);const A=img.offsetWidth/img.offsetHeight,I=img.naturalWidth/img.naturalHeight;dM.uniforms.cover.value.set(A<I?A/I:1,A<I?1:I/A);
    for(const q of ov){q.p=[(q.el.offsetLeft+q.el.offsetWidth/2)/frame.clientWidth,(q.el.offsetTop+q.el.offsetHeight/2)/frame.clientHeight];q.d=depthAt(dd,q.p[0],q.p[1])}};
  measure();canvas.style.opacity='0';canvas.style.transition='opacity .35s';
  const amp=(o.amp??1)*.026,focus=o.focus??.5,t0=performance.now();let shown=false;
  mode={kind:'depth',render:true,resize:measure,
    frame(t){const e=(t-t0)/1000,r=Math.min(1,e/1.4),ez=r*r*(3-2*r);
      const zoom=1+.06*(.5-.5*Math.cos(Math.min(1,e/14)*Math.PI)),os=1+.03*ez,ox=-cur.x*amp*ez,oy=cur.y*amp*ez,u=dM.uniforms;
      u.off.value.set(ox,oy);u.zoom.value=zoom;u.os.value=os;R.render(dS,dC);
      if(!shown){shown=true;canvas.style.opacity='1'}
      const fw=frame.clientWidth,fh=frame.clientHeight;
      for(const q of ov){const z=os*(1+(zoom-1)*(.3+1.4*q.d));
        q.el.style.translate=`${(((q.p[0]-.5)*(z-1)+ox*(q.d-focus)*z)*fw).toFixed(2)}px ${(((q.p[1]-.5)*(z-1)-oy*(q.d-focus)*z)*fh).toFixed(2)}px`;q.el.style.scale=z.toFixed(4)}},
    end(){for(const q of ov){q.el.style.translate='';q.el.style.scale=''}}};
  run()};

/* ---------- mode 2: through the yellow window ---------- */
let F=null;
const v3=(x,y,z)=>new Vector3(x,y,z);
function flyBuild(img){const s=new Scene();s.background=new Color('#f4ede3');
  const basic=(map,x={})=>new MeshBasicMaterial({map,...x}),card=(t,w,h,x,y,z,o={})=>{const m=new Mesh(new PlaneGeometry(w,h),basic(t,{transparent:true,depthWrite:false,...o}));m.position.set(x,y,z);s.add(m);return m};
  const paper=texPaper();paper.repeat.set(10,10);const ground=new Mesh(new PlaneGeometry(44,44),basic(paper));ground.rotation.x=-Math.PI/2;s.add(ground);
  card(texSky(),44,20,0,10,-9,{transparent:false,depthWrite:true});
  const sh=texShadow();const blob=(x,z,w,d,o=1)=>{const m=card(sh,w,d,x,.01,z,{opacity:o});m.rotation.x=-Math.PI/2};
  blob(0,-1.2,7.4,5.2,.9);blob(-3.25,1.25,2.6,1.1);blob(3.58,1.05,2.6,1.1);blob(.85,2.35,9.4,1.2,.8);
  const side=texWall(false),top=texWall(true),face=cutout(img,293,195,464,675,false);
  const b=new Mesh(new BoxGeometry(4.64,6.75,3),[side,side,top,side,face,side].map(t=>basic(t)));b.position.set(0,3.375,-1.5);s.add(b);
  card(cutout(img,452,118,140,80,true),1.4,.8,-.03,7.13,-1.3);
  card(cutout(img,95,500,210,395,true),2.1,3.95,-3.25,1.95,1.25);
  card(cutout(img,778,478,210,390,true),2.1,3.9,3.58,1.92,1.05);
  card(cutout(img,175,822,870,215,true,(x,y)=>x<245&&y>975),8.7,2.15,.85,1.06,2.3);
  const glow=card(texGlow(),2.2,1.6,1.08,5.92,.03,{blending:AdditiveBlending,opacity:.7});
  return {s,glow,
    pos:new CatmullRomCurve3([v3(.25,3.4,17.5),v3(6.4,3.3,11.2),v3(4.4,5.5,5.4),v3(1.7,5.95,1.7),v3(1.08,5.92,.1)],false,'centripetal'),
    look:new CatmullRomCurve3([v3(.25,3.4,0),v3(.5,3.5,0),v3(.95,5.3,0),v3(1.08,5.92,0),v3(1.08,5.92,-1)],false,'centripetal')}}
GL.fly=(frame,after,img,{onNear}={})=>new Promise(res=>{
  if(!GL.ok){res(false);return}idle();const tok=gen;if(!F)F=flyBuild(img);
  const cam=new PerspectiveCamera(36,1,.03,90),st={p:0};let near=false;
  put(frame,after);canvas.style.zIndex='1';canvas.style.transition='';canvas.style.opacity='0';
  const resize=()=>{put(frame,after);canvas.style.zIndex='1';cam.aspect=frame.clientWidth/frame.clientHeight;cam.updateProjectionMatrix()};resize();
  mode={kind:'fly',render:true,resize,frame(t){const p=st.p;cam.position.copy(F.pos.getPointAt(p));cam.position.x+=cur.x*.35*(1-p);cam.position.y-=cur.y*.25*(1-p);
      cam.lookAt(F.look.getPointAt(p));F.glow.material.opacity=.55+.25*Math.sin(t/260)+.4*p*p;F.glow.scale.setScalar(1+p*p*1.6);R.render(F.s,cam)},
    end(){gsap.killTweensOf(st);gsap.killTweensOf(canvas)}};
  run();gsap.to(canvas,{opacity:1,duration:.5,delay:.45});
  gsap.to(st,{p:1,duration:4.6,delay:.5,ease:'power1.inOut',onUpdate(){if(!near&&st.p>.84){near=true;onNear&&onNear()}},onComplete(){if(tok===gen)res(true)}})});
GL.room=(a,b)=>{idle();if(!GL.ok)return;mode={kind:'room',frame(){a.style.translate=`${(-cur.x*5).toFixed(2)}px ${(-cur.y*4).toFixed(2)}px`;b.style.translate=`${(-cur.x*14).toFixed(2)}px ${(-cur.y*9).toFixed(2)}px`},
  end(){a.style.translate='';b.style.translate=''}};run()};

/* ---------- mode 3: thirty homes become a city at night ---------- */
const PINS=['#d83a3a','#2f6fd6','#f2b632','#3aa35b'];
GL.city=(gv,cards,mi,{onLight,onDone}={})=>{
  if(!GL.ok)return null;idle();const tok=gen,U=100,Wp=gv.clientWidth,Hp=gv.clientHeight,gw=Wp/U,gh=Hp/U,gr=gv.getBoundingClientRect();
  const s=new Scene(),dusk=new Color('#e8cfa6'),sky=new Color(),night=new Color('#16203f'),cork=new Color('#ffffff'),moon=new Color('#56618a');
  s.background=null;   // the sky is painted behind the canvas by the page (app.js, #sky2)
  const cam=new PerspectiveCamera(30,Wp/Hp,.02,120),dist=(gh/2)/Math.tan(15*Math.PI/180);
  const world=new Group();s.add(world);const tint=[];
  const desk=new Mesh(new PlaneGeometry(80,gh+10.4),new MeshBasicMaterial({color:'#6b3f22'}));desk.position.set(0,-4.9,-.03);world.add(desk);tint.push(desk.material);
  const board=new Mesh(new PlaneGeometry(gw,gh),new MeshBasicMaterial({map:texCork(gw,gh)}));world.add(board);tint.push(board.material);
  const wood=new MeshBasicMaterial({color:'#7b4f2c'});tint.push(wood);
  const t=gw*0.035;[[0,gh/2-t/2,gw,t],[0,-gh/2+t/2,gw,t],[-gw/2+t/2,0,t,gh],[gw/2-t/2,0,t,gh]].forEach(([x,y,w,h])=>{const m=new Mesh(new BoxGeometry(w,h,.05),wood);m.position.set(x,y,.02);world.add(m)});
  const shT=texShadow(),glT=texGlow(),pinG=new CircleGeometry(1,16),items=[];
  cards.forEach((c,i)=>{const r=c.el.getBoundingClientRect(),cw=c.el.offsetWidth/U,cx=(r.left+r.width/2-gr.left)/U-gw/2,cy=gh/2-(r.top+r.height/2-gr.top)/U;
    const rot=-(parseFloat(c.el.style.getPropertyValue('--r'))||0)*Math.PI/180,tex=new CanvasTexture(c.canvas);tex.colorSpace=SRGBColorSpace;
    const mat=new MeshBasicMaterial({map:tex});tint.push(mat);
    const sh=new Mesh(new PlaneGeometry(cw*1.25,cw*1.25),new MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}));sh.position.set(cx+.02,cy-.05,.004);world.add(sh);
    const pv=new Group();pv.position.set(cx,cy-cw/2,.01+i*.0004);world.add(pv);
    const m=new Mesh(new PlaneGeometry(cw,cw),mat);m.position.y=cw/2;m.rotation.z=rot;pv.add(m);
    const pin=new Mesh(pinG,new MeshBasicMaterial({color:PINS[i%4]}));pin.scale.setScalar(cw*.055);pin.position.set(0,cw/2-cw*.02,.006);m.add(pin);
    let g=null;if(c.glow){g=new Mesh(new PlaneGeometry(cw*.62,cw*.62),new MeshBasicMaterial({map:glT,transparent:true,depthWrite:false,blending:AdditiveBlending,opacity:0}));
      g.position.set((c.glow[0]/100-.5)*cw,(.5-c.glow[1]/100)*cw,.003);m.add(g)}
    items.push({pv,m,sh,pin,g,cw,cx,cy,i,row:Math.round((gh/2-cy)/cw),stand:0,lit:0})});
  const rows=Math.max(...items.map(q=>q.row));
  const cw0=items.length?items[0].cw:.6,c0=v3(0,0,dist),l0=v3(0,0,0),c1=v3(gw*.1,gh*.46,gh*.5+gh*1.05),l1=v3(0,cw0*.35,-gh*.1),pos=new Vector3(),look=new Vector3();
  const st={fold:0,cam:0,night:0};
  put(gv);canvas.style.zIndex='8';canvas.style.transition='';canvas.style.opacity='0';
  const resize=()=>{put(gv);canvas.style.zIndex='8';cam.aspect=gv.clientWidth/gv.clientHeight;cam.updateProjectionMatrix()};resize();
  mode={kind:'city',render:true,resize,frame(tm){
      world.rotation.x=-st.fold*Math.PI/2;
      const k=st.cam;pos.lerpVectors(c0,c1,k);look.lerpVectors(l0,l1,k);pos.x+=cur.x*.45*k;pos.y+=-cur.y*.2*k;cam.position.copy(pos);cam.lookAt(look);
      sky.copy(dusk).lerp(night,st.night);const tc=cork.clone().lerp(moon,st.night*.92);for(const m of tint){if(!m.userData.base)m.userData.base=m.color.clone();m.color.copy(m.userData.base).multiply(tc)}
      for(const q of items){q.pv.rotation.x=q.stand*Math.PI/2;q.sh.scale.set(1,1-.72*q.stand,1);q.sh.position.y=q.cy-.05-(q.cw/2-.05)*q.stand;
        if(q.g){q.g.material.opacity=q.lit*(.85+.15*Math.sin(tm/420+q.i));q.g.scale.setScalar(.6+.4*q.lit+(q.i===mi?.35*q.lit:0))}}
      R.render(s,cam)},
    end(){tl.kill()}};
  run();
  const tl=gsap.timeline({onComplete(){if(tok===gen&&onDone)onDone()}});
  tl.to(canvas,{opacity:1,duration:.35})
    .to(items.map(q=>q.pin.scale),{x:0,y:0,duration:.35,stagger:.012,ease:'back.in(2)'},.2)
    .to(st,{fold:1,duration:2.4,ease:'power2.inOut'},.45).to(st,{cam:1,duration:2.8,ease:'power2.inOut'},.45);
  items.forEach(q=>tl.to(q,{stand:1,duration:.85,ease:'back.out(1.5)'},1.25+(rows-q.row)*.14+(q.cx+gw/2)/gw*.18));
  tl.to(st,{night:1,duration:2.2,ease:'sine.inOut'},2.9);
  const order=items.filter(q=>q.g&&q.i!==mi).sort(()=>rnd()-.5);let n=0;
  order.forEach((q,j)=>tl.to(q,{lit:1,duration:.5,ease:'power2.out',onStart:()=>{if(onLight&&n++%3===0)onLight(q.i)}},4.1+j*.045));
  const mq=items[mi];if(mq&&mq.g)tl.to(mq,{lit:1,duration:.8,ease:'power2.out',onStart:()=>onLight&&onLight(mi)},4.1+order.length*.045+.35);
  return {skip(){tl.progress(1)}}};

init();
