import * as T from 'three';
import {PLACES as PL,SEA,SPUR,HOME,PAD,SPOTS,placeKm} from '../../data/places';
import landJson from './assets/land.json';
import letters from './assets/letters.json';
import landPng from './assets/land.png?url';
import roadsPng from './assets/roads.png?url';
import {Kit,D,clamp,lerp,ss,rgb,rng} from './kit.js';
import * as L from './land.js';
import {bike as mkBike,hooker,MARKS,fluke,workshop,postbox} from './models.js';
const {U}=L,$=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Photos come from the content collection: index.astro writes them into #shots-data, in road order.
const PLACES=PL.map(p=>({...p,photos:[]})),SHOTS=[];
for(const d of JSON.parse($('#shots-data').textContent)){const k=PLACES.findIndex(p=>p.id==d.p);if(k<0)continue;SHOTS.push({f:d.f,t:d.t,a:d.a,k,n:PLACES[k].photos.length,th:d.th,tex:d.tex});PLACES[k].photos.push([d.f,d.t,d.a])}
const TH=Object.fromEntries(SHOTS.map(s=>[s.f,s.th])),TX=Object.fromEntries(SHOTS.map(s=>[s.f,s.tex]));
const url=(f,s)=>s?TH[f]:TX[f],wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,ease=(dt,k)=>1-Math.exp(-dt*k);
const km=placeKm;

const stick=$('#stick');
$('#copy').onclick=async()=>{const b=$('#copy');try{await navigator.clipboard.writeText(b.dataset.email);b.textContent='Copied'}catch(e){b.textContent='Select it'}setTimeout(()=>b.textContent='Copy',2500)};
/* ---------- strip, contact sheet, viewer: ordinary HTML that works for any number of photos ---------- */
const strip=$('#strip'),thumbs=[...strip.querySelectorAll('button')];
thumbs.forEach((b,i)=>b.onclick=()=>{if(dragged)return;pick(i)});
document.querySelectorAll('#grid .set button').forEach((c,i)=>c.onclick=()=>open(i));
let dragged=false;{let x=0,sl=0,on=false;strip.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'){on=true;x=e.clientX;sl=strip.scrollLeft}dragged=false});addEventListener('pointermove',e=>{if(on){if(Math.abs(e.clientX-x)>5)dragged=true;strip.scrollLeft=sl-(e.clientX-x)}});addEventListener('pointerup',()=>{on=false;setTimeout(()=>dragged=false,0)});
  strip.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))strip.scrollLeft+=e.deltaY},{passive:true})}
const pages=$('#pages'),view=$('#view'),at=()=>Math.round(pages.scrollLeft/pages.clientWidth),turn=d=>pages.scrollTo({left:clamp(at()+d,0,SHOTS.length-1)*pages.clientWidth,behavior:calm?'auto':'smooth'});
function open(i){if(!view.open)view.showModal();pages.scrollTo({left:i*pages.clientWidth,behavior:'instant'})}
$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1);view.addEventListener('keydown',e=>{if(e.key=='ArrowRight'){turn(1);e.preventDefault()}if(e.key=='ArrowLeft'){turn(-1);e.preventDefault()}});
$('#view .x').onclick=()=>view.close();$('#grid .x').onclick=()=>$('#grid').close();$('#all').onclick=e=>{e.preventDefault();$('#grid').showModal()};

/* ---------- renderer ---------- */
const canvas=$('#land');let gl;try{gl=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch(e){}
if(!gl){$('#veil').style.opacity=0;$('#grid').show();$('#grid .x').hidden=true;throw Error('No WebGL here, so the plain photo pages are shown instead')}
T.ColorManagement.enabled=false;gl.outputColorSpace=T.LinearSRGBColorSpace;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.2,900);scene.fog=new T.FogExp2(0xffffff,.01);
const sun=new T.DirectionalLight(0xffffff,3),hemi=new T.HemisphereLight(0xffffff,0x888888,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:140});sun.shadow.bias=-.0012;sun.shadow.normalBias=.04;scene.add(sun,sun.target,hemi);
const water=L.sea(scene);
const LIGHTS={dusk:{zen:'3c7cae',hor:'f8bd8c',glow:'ffd79a',sun:'ffc489',si:3.5,sky:'b9c7e6',gnd:'a87f63',hi:2.25,az:248,alt:17,deep:'1d6478',shal:'77c0ae',n:0,next:'Night'},night:{zen:'0a1635',hor:'2f4a72',glow:'7f9cc8',sun:'9fbcf2',si:1.25,sky:'4a66a0',gnd:'1c2740',hi:1.75,az:222,alt:32,deep:'0c2a45',shal:'2a6175',n:1,next:'Day'},day:{zen:'3f97d6',hor:'d6ecf3',glow:'fff6df',sun:'fff1d2',si:3.5,sky:'cfe4f5',gnd:'a39a7c',hi:2.2,az:205,alt:44,deep:'17708f',shal:'7fd6c6',n:0,next:'Dusk'}};
const keyOf=l=>[...rgb(l.zen),...rgb(l.hor),...rgb(l.glow),...rgb(l.sun),...rgb(l.sky),...rgb(l.gnd),...rgb(l.deep),...rgb(l.shal),l.si,l.hi,l.az,l.alt,l.n];
let light='dusk',lit=keyOf(LIGHTS.dusk);$('#light').onclick=()=>{light={dusk:'night',night:'day',day:'dusk'}[light];$('#light').textContent=LIGHTS[light].next};
const skyU={...U,uZen:{value:new T.Color()},uIVP:{value:new T.Matrix4()},uC:{value:new T.Vector3()}};
{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
 const m=new T.ShaderMaterial({uniforms:skyU,depthWrite:false,depthFunc:T.LessEqualDepth,vertexShader:'uniform mat4 uIVP;uniform vec3 uC;varying vec3 vD;void main(){vec4 a=uIVP*vec4(position.xy,1.,1.);vD=a.xyz/a.w-uC;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec3 vD;uniform vec3 uZen,uFogC,uGlowC,uSunD;uniform float uNight,uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 d=normalize(vD);float e=d.y+.10;vec3 c=mix(uFogC,uZen,1.-exp(-max(e,0.)*3.));float s=max(dot(d,uSunD),0.),a=max(dot(normalize(d.xz),normalize(uSunD.xz)),0.);c=mix(c,uGlowC,clamp(pow(a,5.)*exp(-max(e,0.)*5.)*.75+pow(s,8.)*.4,0.,1.));
 vec2 p=d.xz/(max(d.y,0.)+.16);float k=n(p*vec2(1.1,2.2)+uT*.008)*.6+n(p*vec2(3.1,6.)-uT*.01)*.28+n(p*9.)*.12;c=mix(c,mix(uFogC*1.06,uGlowC,pow(s,3.)),smoothstep(.56,.80,k)*smoothstep(.02,.2,d.y)*(.62-.4*uNight));
 c=mix(c,mix(uGlowC,vec3(1.),.7),smoothstep(.9985,.9989,s));c+=uGlowC*pow(s,260.)*.35;
 vec2 q=vec2(atan(d.x,-d.z)*46.,d.y*60.),i=floor(q);float r=h(i);c+=uNight*step(.965,r)*smoothstep(.25,.0,length(fract(q)-.5-.3*(vec2(h(i+3.),h(i+7.))-.5)))*smoothstep(.0,.25,d.y)*(.6+.4*sin(uT*3.+r*99.));gl_FragColor=vec4(c,1.);}`});const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=50;scene.add(o)}
/* tilt-shift: what makes a landscape read as a model on a table */
const rt=new T.WebGLRenderTarget(4,4,{samples:4}),post=new T.Scene(),pcam=new T.Camera(),pU={t:{value:rt.texture},px:{value:new T.Vector2()},amt:{value:1},foc:{value:new T.Vector2(.45,.16)}};
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:pU,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 px,foc;uniform float amt;
 void main(){float b=smoothstep(foc.y,foc.y+.40,abs(v.y-foc.x))*amt;vec3 c=texture2D(t,v).rgb;if(b>.02){float w=1.;for(int i=1;i<15;i++){float f=float(i),r=sqrt(f/14.),a=f*2.39996;c+=texture2D(t,v+vec2(cos(a),sin(a))*r*b*px).rgb;w+=1.;}c/=w;}
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c=(c-.5)*1.04+.5;c*=1.-.20*pow(length((v-.5)*vec2(.9,1.)),2.2);gl_FragColor=vec4(c,1.);}`})));
post.children[0].frustumCulled=false;

/* ---------- words ---------- */
let sel=-1,spot=null,tab='photos',uiKey='';
const SP=id=>SPOTS.find(q=>q.id==id);
function label(){const s=SHOTS[sel],sp=SP(spot),parked=mode=='park',key=[sel,spot,tab,parked,mode].join();if(key==uiKey)return;uiKey=key;
  thumbs.forEach((b,i)=>b.setAttribute('aria-current',i==sel));document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==tab));
  $('#place').hidden=!(s||sp);strip.hidden=tab!='photos';$('#card').hidden=!(sp?.id=='contact'&&parked);$('#enter').hidden=!(sp?.id=='apps'&&parked);$('#hint').hidden=!(mode=='home'&&tab=='photos');
  if(sp){$('#shot').textContent='';$('#ga').textContent=sp.ga;$('#en').textContent=sp.en;$('#km').textContent='';return}
  if(!s)return;const p=PLACES[s.k];$('#shot').textContent=s.t;$('#ga').textContent=p.ga;$('#en').textContent=p.en;$('#km').textContent=km(p);const b=thumbs[sel];strip.scrollTo({left:b.offsetLeft-strip.clientWidth/2+b.offsetWidth/2,behavior:calm?'auto':'smooth'})}
const fade=(go,ms=280)=>{const v=$('#veil');v.style.background='#'+LIGHTS[light].hor;v.style.transition='opacity .25s';v.style.opacity=1;setTimeout(()=>{go();v.style.transition='opacity .8s';v.style.opacity=0},ms)};
function enter(){if($('#enter').dataset.closed!=null)return;const v=$('#veil');v.style.background='#2a2018';v.style.transition='opacity .45s';v.style.opacity=1;setTimeout(()=>location.href=SP('apps').href,470)}
$('#sign').onclick=()=>{if(spot=='apps'&&mode=='park')enter();else if(spot&&mode=='park')return;else if(mode=='park')open(sel);else if(path)arrive()};$('#enter').onclick=enter;
/* addresses: #<photo-slug>, #apps, #contact. A new place adds a history entry, so Back rides back. */
let fromPop=false;
function mark(h,push){if(fromPop)return;if(location.hash.slice(1)==h)return;try{history[push?'pushState':'replaceState'](null,'',h?'#'+h:location.pathname+location.search)}catch(e){}}
function address(first){const h=decodeURIComponent(location.hash.slice(1)),i=SHOTS.findIndex(s=>s.f==h);
  if(h=='apps'||h=='contact'){if(first)parkAt(h);else if(spot!=h)go(h)}
  else if(i>=0){if(first)parkPhoto(i);else if(i!=sel)pick(i)}
  else if(!first&&(sel>=0||spot))home()}
addEventListener('popstate',()=>{fromPop=true;try{address(false)}finally{fromPop=false}});
function go(t){tab=t;mark(t=='photos'?'':t,true);if(t=='photos'){if(spot&&mode!='park'){path=null;mode='free';B.v=0}spot=null;label();return}sel=-1;toSpot(t)}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));
function toSpot(id){const q=SP(id);spot=id;label();if(mode=='park'&&Math.hypot(q.node[0]-B.x,q.node[1]-B.z)<1)return;path=route(B.x,B.z,'spot:'+id);path.k=-1;path.spot=id;vmax=clamp(path.L/5.2,9,95);mode='ride';if(calm)arrive()}
function parkPhoto(i){const k=SHOTS[i].k;sel=i;spot=null;tab='photos';[B.x,B.z]=PLACES[k].xz;B.v=0;B.boat=0;path=null;mode='park';snap=true}
function parkAt(id){const q=SP(id);spot=id;sel=-1;tab=id;[B.x,B.z]=q.node;B.h=q.th;B.v=0;B.boat=0;path=null;mode='park';snap=true}

/* ---------- the road network ---------- */
const nodes={},edges=[];const len=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s};
function network(J){const N=(k,p)=>nodes[k]=p;for(const k in J.towns)N(k,J.towns[k]);PLACES.forEach(p=>{p.xz=L.px(...p.at);N('p:'+p.id,p.xz)});N('home',L.px(...HOME));
  const E=(a,b,p)=>{p[0]=nodes[a];p[p.length-1]=nodes[b];edges.push({a,b,p,l:len(p)})};
  for(const[a,b,q]of J.roads){const p=[];for(let i=0;i<q.length;i+=2)p.push([q[i],q[i+1]]);E(a,b,p)}
  const fine=(p,n=3)=>{const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(q[0],0,q[1])),false,'centripetal'),k=Math.max(4,Math.ceil(c.getLength()/n));return c.getSpacedPoints(k).map(v=>[v.x,v.z])};
  for(const[a,b]of SPUR){const A=a.replace('!',''),B=b=='home'?b:'p:'+b;E(A,B,fine([nodes[A],nodes[B]],1.5))}
  const K=k=>PLACES.some(p=>p.id==k)?'p:'+k:k;for(const[a,b,m]of SEA)E(K(a),K(b),fine([nodes[K(a)],...m.map(q=>L.px(...q)),nodes[K(b)]]))
  for(const q of SPOTS){const[hx,hz]=nodes.home;q.xz=q.home?[hx+q.home[0],hz+q.home[1]]:L.px(...q.at);q.th=q.look*D;const[dx,dz]=dir(q.th);q.node=[q.xz[0]-dx*q.dist,q.xz[1]-dz*q.dist];N('spot:'+q.id,q.node);const f=q.home?'home':Object.keys(J.towns).reduce((a,b)=>Math.hypot(J.towns[a][0]-q.node[0],J.towns[a][1]-q.node[1])<Math.hypot(J.towns[b][0]-q.node[0],J.towns[b][1]-q.node[1])?a:b);E(f,'spot:'+q.id,fine([nodes[f],q.node],1.2))}}
function route(x,z,to){let best=1e9,be,bi;for(const e of edges)for(let i=0;i<e.p.length;i++){const d=Math.hypot(e.p[i][0]-x,e.p[i][1]-z);if(d<best){best=d;be=e;bi=i}}
  const half={[be.a]:be.p.slice(0,bi+1).reverse(),[be.b]:be.p.slice(bi)},dist={},prev={},todo=new Set(Object.keys(nodes));for(const k of todo)dist[k]=1e9;for(const k in half){dist[k]=len(half[k]);prev[k]=half[k]}
  while(todo.size){let u,m=1e9;for(const k of todo)if(dist[k]<m){m=dist[k];u=k}if(!u||u==to)break;todo.delete(u);for(const e of edges){const v=e.a==u?e.b:e.b==u?e.a:null;if(v&&m+e.l<dist[v]){dist[v]=m+e.l;prev[v]=[u,e]}}}
  let out=[],k=to;while(1){const q=prev[k];if(typeof q[0]=='string'){const[u,e]=q;out=[...(e.b==k?e.p:[...e.p].reverse()),...out];k=u}else{out=[...q,...out];break}}
  out.unshift([x,z]);const p=[out[0]];for(const q of out)if(Math.hypot(q[0]-p[p.length-1][0],q[1]-p[p.length-1][1])>.05)p.push(q);
  for(let s=0;s<2;s++)for(let i=1;i<p.length-1;i++)p[i]=[p[i][0]*.5+(p[i-1][0]+p[i+1][0])*.25,p[i][1]*.5+(p[i-1][1]+p[i+1][1])*.25];
  const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,c,L:c[c.length-1],s:0,i:0}}
const along=(r,s)=>{s=clamp(s,0,r.L);let lo=0,hi=r.c.length-1;while(hi-lo>1){const m=(lo+hi)>>1;r.c[m]<=s?lo=m:hi=m}const t=(s-r.c[lo])/(r.c[hi]-r.c[lo]||1);return[lerp(r.p[lo][0],r.p[hi][0],t),lerp(r.p[lo][1],r.p[hi][1],t)]};

/* ---------- photographs, standing in a ring like a stone circle ---------- */
const stands=[];const tex={};let asp=1,tv=.5;
const picM=(t)=>new T.ShaderMaterial({uniforms:{...U,t:{value:t}},vertexShader:'uniform vec3 uEye;uniform float uBend;varying vec2 v;varying vec3 vW;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec2 d=w.xz-uEye.xz;w.y-=dot(d,d)*uBend;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'varying vec2 v;varying vec3 vW;uniform sampler2D t;uniform vec3 uFogC;uniform float uNight;void main(){vec3 c=texture2D(t,vec2(v.x,1.-v.y)).rgb;float f=1.-exp(-pow(length(vW-cameraPosition)*.0125,2.));gl_FragColor=vec4(mix(c*(1.-.06*uNight),uFogC,f),1.);}'});
const ready=f=>{const im=thumbs[SHOTS.findIndex(s=>s.f==f)].querySelector('img');if(!im.complete||!im.naturalWidth)return null;const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const t=new T.Texture(c);t.flipY=false;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};// the strip already has a small copy
async function pull(f,small){const k=f+(small?'-s':'');if(tex[k])return tex[k];tex[k]=(async()=>{const b=await(await fetch(url(f,small))).blob();let im;try{im=await createImageBitmap(b,{colorSpaceConversion:'none'})}catch(e){im=new Image();im.src=URL.createObjectURL(b);await im.decode()}const t=new T.Texture(im);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return t})();return tex[k]}
const grey=new T.DataTexture(new Uint8Array([210,200,186,255]),1,1);grey.needsUpdate=true;
const ringR=p=>Math.max(8,p.photos.length*.95);
function stand(k){const p=PLACES[k];if(stands[k])return stands[k];const g=new T.Group(),R=ringR(p),Dd=R+4.2,y0=Math.max(L.H(...p.xz),0),items=[];let tot=0;
  const dims=p.photos.map(([, ,a])=>{let w=.80*2*Dd*tv*asp,h=w/a;const mh=(port?.50:.52)*2*Dd*tv;if(h>mh){h=mh;w=h*a}if(w>9){w=9;h=w/a}tot+=(w+.9)/R;return[w,h]});let a=p.look*D-tot/2;
  p.photos.forEach(([f],n)=>{const[w,h]=dims[n],th=a+(w+.9)/R/2;a+=(w+.9)/R;const x=p.xz[0]+Math.sin(th)*R,z=p.xz[1]-Math.cos(th)*R,gy=Math.max(L.H(x,z),0),base=clamp(gy,y0-.2,y0+1.6)+.75,o=new T.Group();
    const F=new Kit();F.put('box','fbf9f2',0,h/2,-.05,w+.34,h+.34,.08).put('box','7a5f42',0,h/2,-.13,w+.1,.14,.08).put('box','7a5f42',0,h*.12,-.13,w+.1,.14,.08);for(const s of[-1,1])F.put('box','8a6c4a',s*w*.36,h/2-1.4,-.2,.2,h+3.2,.16);
    const fr=new T.Mesh(F.geo(),L.toon);fr.castShadow=true;fr.receiveShadow=true;const first=ready(f),m=picM(first||grey),q=new T.Mesh(new T.PlaneGeometry(w,h,6,4),m);q.position.set(0,h/2,.005);q.userData=n;fr.frustumCulled=q.frustumCulled=false;o.add(fr,q);o.position.set(x,base,z);o.rotation.y=-th;g.add(o);items.push({o,q,m,th,x,z,y:base,h,w,f});if(!first)pull(f,1).then(t=>{if(m.uniforms.t.value==grey)m.uniforms.t.value=t})});
  scene.add(g);return stands[k]={g,items,grow:0,k}}
function drop(k){const s=stands[k];if(!s)return;scene.remove(s.g);s.items.forEach(i=>{const t=tex[i.f];if(t){t.then(x=>x.dispose());delete tex[i.f]}i.o.traverse(m=>m.geometry?.dispose())});delete stands[k]}
const sharp=k=>stands[k].items.forEach(i=>pull(i.f).then(t=>{i.m.uniforms.t.value=t}));

/* ---------- riding ---------- */
const B={x:0,z:0,y:0,h:270*D,v:0,lean:0,pitch:0,boat:0,wheel:0,st:0};let mode='home',path=null,vmax=20,hold=null,keys={};
const C={yaw:270*D,back:13,up:12,ahead:9,look:0,shift:0,blur:1};let time=0,fovK=0;
const dir=h=>[Math.sin(h),-Math.cos(h)],near=()=>{let b=-1,d=1e9;PLACES.forEach((p,k)=>{if(!p.photos.length)return;const q=Math.hypot(p.xz[0]-B.x,p.xz[1]-B.z);if(q<d){d=q;b=k}});return[b,d]};
function pick(i){const s=SHOTS[i],same=path&&sel>=0&&SHOTS[sel].k==s.k;if(sel==i&&mode=='park'){open(i);return}if(sel==i&&path){arrive();return}const push=sel<0||SHOTS[sel].k!=s.k;sel=i;spot=null;tab='photos';mark(s.f,push);label();
  if(mode=='park'&&near()[1]<3&&near()[0]==s.k)return;if(same)return;ride(s.k)}
function ride(k){path=route(B.x,B.z,'p:'+PLACES[k].id);path.k=k;vmax=clamp(path.L/5.2,9,95);mode='ride';if(calm)arrive()}
function arrive(){if(!path)return;const k=path.k,v=$('#veil');v.style.background='#'+LIGHTS[light].hor;v.style.transition='opacity .25s';v.style.opacity=1;setTimeout(()=>{if(path){const r=path,s=Math.max(0,r.L-9);if(r.s<s){r.s=s;[B.x,B.z]=along(r,s);B.v=8;vmax=9;snap=true}}v.style.transition='opacity .7s';v.style.opacity=0},280);void k}
let snap=true;const ptr={x:0,y:0,t:0,m:0};
canvas.addEventListener('pointerdown',e=>{if(e.button)return;ptr.x=e.clientX;ptr.y=e.clientY;ptr.t=performance.now();ptr.e=e.timeStamp;ptr.m=0;hold={x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,touch:e.pointerType!='mouse',id:e.pointerId};canvas.setPointerCapture?.(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(hold){hold.x=e.clientX;hold.y=e.clientY;ptr.m=Math.max(ptr.m,Math.hypot(e.clientX-ptr.x,e.clientY-ptr.y))}});
const off=e=>{if(!hold)return;const dx=e.clientX-ptr.x,dt=e.timeStamp-ptr.e;hold=null;if(mode=='park'){if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(e.clientY-ptr.y))step(dx<0?1:-1);else if(dt<450&&ptr.m<12)tap(e)}else if(dt<450&&ptr.m<12)tapSpot(e)};canvas.addEventListener('pointerup',off);canvas.addEventListener('pointercancel',()=>hold=null);
const step=d=>{if(sel<0)return;const i=clamp(sel+d,0,SHOTS.length-1);if(i!=sel)pick(i)};
const ray=new T.Raycaster(),aim=e=>ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);function tapSpot(e){aim(e);const h=ray.intersectObjects(spotMesh)[0];if(h){const id=h.object.userData.spot;if(spot==id&&mode=='park'){if(id=='apps')enter()}else go(id)}}
function tap(e){aim(e);if(spot){tapSpot(e);return}const s=stands[SHOTS[sel]?.k];if(!s)return;const h=ray.intersectObjects(s.items.map(i=>i.q))[0];if(h){const i=SHOTS.findIndex(x=>x.k==s.k&&x.n==h.object.userData);pick(i)}}
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(/^(arrow(up|down|left|right)|[wasd])$/.test(k)){if(mode=='park'&&(k=='arrowleft'||k=='arrowright')){step(k=='arrowright'?1:-1);e.preventDefault();return}keys[{arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}[k]||k]=1;e.preventDefault()}else if(k=='enter'&&e.target==document.body&&mode=='park'){if(spot=='apps')enter();else if(sel>=0)open(sel)}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();delete keys[{arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}[k]||k]});addEventListener('blur',()=>{keys={};hold=null});

/* Mini map: the whole model in a corner, drawn once from the terrain (sea, land) and the road polylines, with the places that
   have photos (not the workshop or postbox: they crowd Galway, and the tabs reach them). The bike's arrow is redrawn when it
   moves. Tap near a place to ride there. The far-off islands are moved for the map only, like a world map folded round Ireland:
   New York in close on the left, Australia and New Zealand on the right. The arrow hides while the bike is out on the ocean. */
const MM=$('#mini'),MX0=385,MX1=1440,MOVE=[[138,372,200,466,262],[98,610,218,720,1117],[264,758,342,858,1086]];/* world box x0,z0,x1,z1 → shift east */
let mmBase=null,mmS=1,mmKey='',mmDots=[];
const fwd=(x,z)=>{for(const[a,b,c,d,dx]of MOVE)if(x>=a&&x<=c&&z>=b&&z<=d)return[x+dx,z];return x<MX0||x>L.W?null:[x,z]},
  back=(X,Z)=>{for(const[a,b,c,d,dx]of MOVE)if(X>=a+dx&&X<=c+dx&&Z>=b&&Z<=d)return[X-dx,Z];return X<=L.W?[X,Z]:null};
function miniInit(j){const cw=MM.clientWidth||150,r=Math.min(2,devicePixelRatio||1),w=Math.round(cw*r),h=Math.round(w*L.J.h/(MX1-MX0));mmS=w/(MX1-MX0);MM.width=w;MM.height=h;
  const c=document.createElement('canvas');c.width=w;c.height=h;const t=c.getContext('2d'),im=t.createImageData(w,h),d=im.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=back(MX0+(x+.5)/mmS,(y+.5)/mmS),e=p?L.H(...p):-1,i=(y*w+x)*4,land=e>-.05,v=land?Math.min(1,e/14):0;
    d[i]=land?132+v*60:22;d[i+1]=land?158+v*48:40;d[i+2]=land?118+v*58:48;d[i+3]=255}
  t.putImageData(im,0,0);t.lineJoin=t.lineCap='round';t.strokeStyle='#fbfaf5cc';t.lineWidth=Math.max(1,r*.9);t.beginPath();
  for(const[, ,pts]of j.roads)for(let i=0;i<pts.length;i+=2){const q=fwd(pts[i],pts[i+1]);if(!q)continue;const X=(q[0]-MX0)*mmS,Y=q[1]*mmS;i?t.lineTo(X,Y):t.moveTo(X,Y)}t.stroke();
  mmDots=[];PLACES.forEach((p,k)=>{const i=SHOTS.findIndex(s=>s.k==k),q=fwd(...L.px(...p.at));if(i<0||!q)return;mmDots.push({x:q[0],z:q[1],k,i,c:'#c8202c'})});
  mmBase=c;MM.hidden=false;mmKey='';miniDraw()}
function miniDraw(){if(!mmBase)return;const here=sel>=0?SHOTS[sel].k:-1,key=[Math.round(B.x),Math.round(B.z),Math.round(B.h*8),here].join();if(key==mmKey)return;mmKey=key;
  const t=MM.getContext('2d'),r=MM.width/(MM.clientWidth||1),P=(x,z)=>[(x-MX0)*mmS,z*mmS];t.drawImage(mmBase,0,0);
  for(const o of mmDots){const on=o.k==here,[x,y]=P(o.x,o.z);t.beginPath();t.arc(x,y,(on?4.2:3)*r,0,7);t.fillStyle=o.c;t.fill();t.lineWidth=(on?2:1.2)*r;t.strokeStyle='#fbfaf5';t.stroke()}
  const q=fwd(B.x,B.z);if(!q)return;const[dx,dz]=dir(B.h),[x,y]=P(...q),a=7*r,b=3.6*r;t.beginPath();t.moveTo(x+dx*a,y+dz*a);t.lineTo(x-dx*b-dz*b,y-dz*b+dx*b);t.lineTo(x-dx*b*.3,y-dz*b*.3);t.lineTo(x-dx*b+dz*b,y-dz*b-dx*b);t.closePath();
  t.fillStyle='#fbfaf5';t.fill();t.lineWidth=1.4*r;t.strokeStyle='#14171a';t.stroke()}
MM.onclick=e=>{const b=MM.getBoundingClientRect(),k=(MX1-MX0)/b.width,x=MX0+(e.clientX-b.left)*k,z=(e.clientY-b.top)*k;let best=null,bd=(22*k)**2;
  for(const o of mmDots){const d=(o.x-x)**2+(o.z-z)**2;if(d<bd){bd=d;best=o}}if(best&&(sel<0||SHOTS[sel].k!=best.k))pick(best.i)};
function home(){sel=-1;spot=null;tab='photos';mark('',true);label();path=null;mode='free';hold=null;B.v=0;leaving=true;fade(goHome)}
$('#home').onclick=home;
let leaving=false;function goHome(){leaving=false;[B.x,B.z]=nodes.home;B.h=270*D;B.v=0;B.boat=0;B.lean=0;B.y=L.H(B.x,B.z);mode='home';snap=true}

/* engine: two uneven thumps a cycle, like a 270-degree twin */
let ac,eng,eg,wind,wg;$('#snd').onclick=e=>{const b=e.currentTarget,on=b.getAttribute('aria-pressed')!='true';try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();const sr=ac.sampleRate,n=Math.floor(sr*.14),f=ac.createBuffer(1,n,sr),d=f.getChannelData(0);for(const[t,g]of[[0,1],[270/720,.8]])for(let i=0;i<n;i++){const q=(i/n-t+1)%1*.14;d[i]+=g*Math.exp(-q*42)*(Math.sin(q*2*Math.PI*62)+.5*Math.sin(q*2*Math.PI*128+1)+.22*(Math.random()-.5))}
  eng=ac.createBufferSource();eng.buffer=f;eng.loop=true;eg=ac.createGain();eg.gain.value=0;const lp=ac.createBiquadFilter();lp.frequency.value=900;eng.connect(lp).connect(eg).connect(ac.destination);eng.start();
  const m=sr*3,w=ac.createBuffer(1,m,sr),a=w.getChannelData(0);let z=0;for(let i=0;i<m;i++){z=.96*z+.04*(Math.random()*2-1);a[i]=z*3}for(let i=0;i<3000;i++)a[i]=a[i]*i/3000+a[m-3000+i]*(1-i/3000);wind=ac.createBufferSource();wind.buffer=w;wind.loop=true;wind.loopEnd=(m-3000)/sr;wg=ac.createGain();wg.gain.value=0;wind.connect(wg).connect(ac.destination);wind.start()}
  ac.resume();b.setAttribute('aria-pressed',on);b.textContent=on?'Sound off':'Sound';if(!on)for(const g of[eg,wg])g.gain.setTargetAtTime(0,ac.currentTime,.1)}catch(_){}};

/* ---------- the scene ---------- */
let rider,boat,flukes=[],stones=[],dust,port=true,gulls,post3;
const puffs=Array.from({length:40},()=>({l:0,x:0,y:0,z:0,vx:0,vz:0,s:1}));let pi=0;
function furnish(letters){const bkt=new Map(),K=(x,z)=>{const k=Math.floor(x/70)+','+Math.floor(z/70);if(!bkt.has(k))bkt.set(k,new Kit());return bkt.get(k)},by=id=>PLACES.find(p=>p.id==id).xz,off=(id,b,r)=>{const p=PLACES.find(p=>p.id==id),a=(p.look+b)*D;return[p.xz[0]+Math.sin(a)*r,p.xz[1]-Math.cos(a)*r,a]},M=MARKS,H=L.H;
  PLACES.forEach(p=>L.keepClear(...p.xz,ringR(p)+3.2));let[x,z]=L.px(53.277,-9.045);M.town(K(x,z),H,x,z);L.keepClear(x,z,11);[x,z]=nodes.dublin;M.dublin(K(x,z),H,x,z);L.keepClear(x,z,9);[x,z]=off('galwaybay',62,9);M.tower(K(x,z),x,z,.6);
  [x,z]=off('burren',128,5);M.dolmen(K(x,z),H,x,z);for(const[b,r]of[[100,5],[-105,5.4],[-122,6.6],[86,9]]){const[u,v,a]=off('burren',b,r);M.goat(K(u,v),H,u,v,a+b,b<-110?'6a5a4a':'e9dfcc')}
  [x,z]=off('ballyconneely',62,8);M.plane(K(x,z),H,x,z);[x,z]=L.px(53.826,-9.990);M.light(K(x,z),H,x,z);L.keepClear(x,z,4);[x,z]=L.px(53.7596,-9.6586);M.chapel(K(x,z),H,x,z);L.keepClear(x,z,4);
  [x,z]=off('carrowniskey',-72,7);M.camp(K(x,z),H,x,z);[x,z]=off('dunluce',58,9);M.castle(K(x,z),H,x,z);[x,z]=L.px(51.771,-10.541);M.spikes(K(x,z),x,z);
  [x,z]=nodes.manhattan;M.city(K(x,z),H,x,z,(u,v)=>L.coast(u,v)>.25);M.bridge(K(x,z),[159,437],[178,449]);[x,z]=[205,686];M.opera(K(x,z),x,z);[x,z]=nodes.kaikoura;M.pines(K(x,z),H,x-8,z);
  for(const[a,o]of[[53.29,-9.33],[53.305,-9.37],[53.30,-9.29],[52.75,-9.35],[54.06,-9.62]]){const[x,z]=L.px(a,o),y=H(x,z),k=K(x,z);k.bar([x,y,z],[x,y+3.4,z],.07,'f3f3ee');turb.push([x,y+3.4,z])}
  for(const k of bkt.values()){const m=new T.Mesh(k.geo(),L.toon);m.geometry.boundingSphere.radius+=22;m.castShadow=m.receiveShadow=true;scene.add(m);marks.push(m)}
  const bl=new Kit();for(let i=0;i<3;i++){const a=i*120*D;bl.bar([0,0,.05],[Math.cos(a)*1.5,Math.sin(a)*1.5,.05],.05,'f7f7f2','box',0,.015)}const bg=bl.geo();for(const t of turb){const m=new T.Mesh(bg,L.toon);m.position.set(t[0],t[1],t[2]+.12);m.castShadow=true;m.frustumCulled=false;scene.add(m);t.m=m}
  for(const[b,r]of[[78,10],[-74,12]]){const[u,v]=off('sydney',b,r),m=fluke(L.toon);m.position.set(u,0,v);m.rotation.y=b;m.frustumCulled=false;scene.add(m);flukes.push(m)}
  const r=mkBike(L.toon);rider=r;scene.add(r.g);boat=hooker(L.toon);scene.add(boat);
  const sg=new T.IcosahedronGeometry(.5,0),n=sg.attributes.position.count;sg.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));sg.setAttribute('glow',new T.BufferAttribute(new Float32Array(n),1));
  const og=new T.OctahedronGeometry(.5,0);og.setAttribute('color',new T.BufferAttribute(new Float32Array(72).fill(1),3));og.setAttribute('glow',new T.BufferAttribute(new Float32Array(24).fill(.8),1));
  stones=new T.InstancedMesh(og,L.toon,5200);stones.castShadow=stones.receiveShadow=true;stones.frustumCulled=false;scene.add(stones);
  dust=new T.InstancedMesh(sg,L.toon,puffs.length);dust.frustumCulled=false;scene.add(dust);
  const w=new Kit();w.tri('f4f4f0',[0,0,.16],[.7,.12,-.06],[0,0,-.16]).tri('8b9096',[.7,.12,-.06],[1.15,.05,-.2],[.45,.08,-.16]).tri('f4f4f0',[0,0,-.16],[.7,.12,-.06],[0,0,.16]).tri('8b9096',[1.15,.05,-.2],[.7,.12,-.06],[.45,.08,-.16]);const wg=w.geo();gulls=[];for(let i=0;i<9;i++){const g=new T.Group(),a=new T.Mesh(wg,L.toon),b=new T.Mesh(wg,L.toon);b.scale.x=-1;const t=new Kit().put('ball','fafaf6',0,0,0,.2,.18,.7).geo();g.add(a,b,new T.Mesh(t,L.toon));g.traverse(o=>{o.frustumCulled=false;o.castShadow=true});g.userData={a,b,r:rng(i+4)()};scene.add(g);gulls.push(g)}
  for(const q of SPOTS){const m=q.id=='apps'?workshop(L.toon,$('#enter').dataset.closed==null):postbox(L.toon),y=L.H(...q.xz);m.position.set(q.xz[0],Math.max(y,0)-.05,q.xz[1]);m.rotation.y=-q.th;if(q.id=='apps'){m.add(board());m.scale.setScalar(SHED)}m.traverse(o=>o.userData.spot=q.id);scene.add(m);spotMesh.push(m);L.keepClear(...q.xz,q.id=='apps'?6*SHED:2.5);L.keepClear(...q.node,2)}
  name(letters);post3=finger()}
/* the workshop is modelled big; this brings it in line with the cottages (SPOTS.apps dist/eye in places.ts match it) */
const SHED=.6,spotMesh=[];
function board(){const c=document.createElement('canvas');c.width=512;c.height=144;const t=c.getContext('2d');t.fillStyle='#e9e2d0';t.fillRect(0,0,512,144);t.fillStyle='#1d2023';t.font='800 104px Shoulders,Impact,sans-serif';t.textAlign='center';t.textBaseline='middle';t.fillText('APPS',256,80);const x=new T.CanvasTexture(c);x.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(1.62,.44),new T.MeshBasicMaterial({map:x}));m.position.set(0,2.55,1.77);return m}
const turb=[],marks=[];
/* the name in whitewashed stones, the way EIRE was written on headlands for passing aircraft in the 1940s */
let glyphs;function name(G){glyphs=G||glyphs;const c=document.createElement('canvas'),k=c.getContext('2d',{willReadFrequently:true}),Wd=port?9.2:17,dp=port?14.4:7.4,q=40;c.width=Wd*q;c.height=dp*q;const rows=port?['CIAN','BRASSIL']:['CIAN BRASSIL'];k.fillStyle='#fff';
  rows.forEach((t,n)=>{let w=0;for(const ch of t)w+=ch==' '?.25:glyphs[ch].w+.07;w-=.07;const s=Wd*q/w,ht=(port?[7.4,6.4][n]:7.2)*q,sy=ht/.8,y=(port?[7.4,14.35][n]:7.35)*q;let x=0;for(const ch of t){if(ch==' '){x+=.25*s;continue}k.save();k.transform(s,0,0,-sy,x,y);k.beginPath();for(const[o,...a]of glyphs[ch].c)o=='M'?k.moveTo(...a):o=='L'?k.lineTo(...a):o=='Q'?k.quadraticCurveTo(...a):o=='C'?k.bezierCurveTo(...a):k.closePath();k.fill();k.restore();x+=(glyphs[ch].w+.07)*s}});
  const d=k.getImageData(0,0,c.width,c.height).data,[hx,hz]=nodes.home,r=rng(9),m=new T.Matrix4(),e=new T.Euler(),Q=new T.Quaternion(),col=new T.Color();let i=0;const put=(u,v,s)=>{if(i>=5200)return;const x=hx-3.0-(dp-v),z=hz+Wd/2-u;e.set((r()-.5)*.5,r()*6,(r()-.5)*.5);m.compose(new T.Vector3(x,L.H(x,z)+.06,z),Q.setFromEuler(e),new T.Vector3(s,s*.75,s));stones.setMatrixAt(i,m);const g=.94+r()*.1;stones.setColorAt(i++,col.setRGB(g,g,g*.97))};
  const st=.165;for(let v=0;v<dp;v+=st)for(let u=0;u<Wd;u+=st){const a=u+(r()-.5)*.05,b=v+(r()-.5)*.05,o=(Math.floor(b*q)*c.width+Math.floor(a*q))*4+3;if(d[o]>120)put(a,b,.21+r()*.06)}
  for(let u=-.9;u<=Wd+.9;u+=.42){put(u,-.9,.3);put(u,dp+.9,.3)}for(let v=-.9;v<=dp+.9;v+=.42){put(-.9,v,.3);put(Wd+.9,v,.3)}stones.count=i;stones.instanceMatrix.needsUpdate=true;stones.instanceColor.needsUpdate=true}
/* fingerpost: arms really point where they say */
function finger(){const[hx,hz]=nodes.home,g=new T.Group(),x=hx-(port?20.5:13.5),z=hz+(port?3.4:8),y=L.H(x,z),k=new Kit();k.bar([0,0,0],[0,4.2,0],.075,'f4f2ea').put('ball','f4f2ea',0,4.25,0,.26,.26,.26).bar([0,.0,0],[0,.5,0],.10,'22262a');
  const c=document.createElement('canvas');c.width=512;c.height=512;const t=c.getContext('2d');t.fillStyle='#fbfaf5';t.fillRect(0,0,512,512);t.fillStyle='#14171a';const A=['galwaybay','burren','ballyconneely','carrowniskey','skellig','newyork'];const tx=new T.CanvasTexture(c);tx.anisotropy=8;
  A.forEach((id,i)=>{const p=PLACES.find(p=>p.id==id);t.font='italic 600 22px Hanken,Arial';t.textBaseline='alphabetic';t.fillText(p.ga,18,i*85+27);t.font='800 44px Shoulders,Impact,sans-serif';t.fillText(p.en.toUpperCase(),18,i*85+70);const s=km(p);t.fillText(s,494-t.measureText(s).width,i*85+70);t.fillRect(0,i*85+80,512,5);
    const b=Math.atan2(p.xz[0]-x,-(p.xz[1]-z)),w=2.7,h=.46,a=new T.Group();for(const f of[0,1]){const G=new T.PlaneGeometry(w,h);const uv=G.attributes.uv;for(let j=0;j<4;j++){uv.setY(j,1-(i*85+(1-uv.getY(j))*80)/512)}const m=new T.Mesh(G,new T.MeshBasicMaterial({map:tx}));m.position.set(w/2+.1,0,f?-.03:.03);m.rotation.y=f*Math.PI;a.add(m)}a.position.y=3.95-i*.52;a.rotation.y=Math.PI/2-b;g.add(a)});tx.needsUpdate=true;
  const m=new T.Mesh(k.geo(),L.toon);m.castShadow=true;g.add(m);g.position.set(x,y,z);g.scale.setScalar(1.35);scene.add(g);return g}

/* ---------- layout ---------- */
/* field of view: portrait phones need it wide; 50 on landscape shows more of the model than the mockup's 42 */
const fov=()=>port?58:50;
let dpr=1;function size(){const w=innerWidth,h=innerHeight,p=w/h<.9,ch=p!=port;port=p;asp=w/h;dpr=Math.min(dpr||2,devicePixelRatio||1,2);gl.setPixelRatio(dpr);gl.setSize(w,h,false);rt.setSize(Math.round(w*dpr),Math.round(h*dpr));tv=Math.tan(fov()*D/2);pU.px.value.set(.020*Math.min(1,h/w),.020*Math.min(1,w/h)).multiplyScalar(port?1.15:1);
  for(const k in stands)if(stands[k]&&(ch||Math.abs((stands[k].asp||asp)-asp)>.05))drop(+k);if(glyphs&&ch){name();scene.remove(post3);post3=finger()}}

/* ---------- each frame ---------- */
const m4=new T.Matrix4(),q4=new T.Quaternion(),v3=new T.Vector3(),s3=new T.Vector3();
function frame(dt){time+=dt;label();miniDraw();U.uT.value=time;const J=B.h;
  // light
  const tgt=keyOf(LIGHTS[light]),k=snap&&time<1?1:ease(dt,1.6);for(let i=0;i<tgt.length;i++)lit[i]+=(tgt[i]-lit[i])*k;const c=lit,col=(o,i)=>o.setRGB(c[i],c[i+1],c[i+2]);col(skyU.uZen.value,0);col(U.uFogC.value,3);col(U.uGlowC.value,6);col(sun.color,9);col(hemi.color,12);col(hemi.groundColor,15);col(water.u.uDeep.value,18);col(water.u.uShal.value,21);sun.intensity=c[24];hemi.intensity=c[25];U.uNight.value=c[28];
  const az=c[26]*D,al=c[27]*D;U.uSunD.value.set(Math.sin(az)*Math.cos(al),Math.sin(al),-Math.cos(az)*Math.cos(al));
  // ride
  const steerKey=(keys.d?1:0)-(keys.a?1:0),drive=(hold&&performance.now()-ptr.t>(mode=='park'?450:140)&&(mode!='park'||ptr.m<14))||keys.w||keys.s||(steerKey&&mode!='park');
  if(drive&&mode!='free'){path=null;mode='free';sel=-1;spot=null}
  if(mode=='ride'&&path){const r=path,rem=r.L-r.s,ac=vmax/1.5,a=along(r,r.s),b=along(r,r.s+1.4),d=along(r,r.s+6+B.v*.16),h=Math.atan2(b[0]-a[0],-(b[1]-a[1])),h2=Math.atan2(d[0]-b[0],-(d[1]-b[1])),bendy=Math.abs(wrap(h2-h)),lim=vmax*(1-.55*ss(.25,1.5,bendy));
    const want=Math.min(lim,Math.sqrt(2*ac*Math.max(rem,0)*.62)+.35);B.v+=clamp(want-B.v,-ac*1.9*dt,ac*dt);r.s+=B.v*dt;[B.x,B.z]=along(r,r.s);if(rem>.3)B.h+=wrap(h-B.h)*ease(dt,7+B.v*.12);
    if(rem<.12){path=null;mode='park';B.v=0;if(r.spot)spot=r.spot;else sharp(r.k)}}
  else if(mode=='free'){let want=B.h,th=0;
    /* touch: a joystick anchored where the thumb landed, so steering never covers the view. Hold still to ride on, drag to steer. */
    if(hold&&hold.touch&&performance.now()-ptr.t>140){const dx=hold.x-hold.ox,dy=hold.oy-hold.y,r=Math.hypot(dx,dy);if(r<14){want=B.h;th=.55}else{want=C.yaw+Math.atan2(dx,dy);th=clamp(r/(Math.min(innerWidth,innerHeight)*.16),.3,1)}}
    /* mouse: point at where to go */
    else if(hold&&performance.now()-ptr.t>140){v3.set(B.x,B.y+.8,B.z).project(cam);const sx=(v3.x*.5+.5)*innerWidth,sy=(-v3.y*.5+.5)*innerHeight,dx=hold.x-sx,dy=sy-hold.y;want=C.yaw+Math.atan2(dx,Math.max(dy,-40)+(dy<0?0:30));th=clamp(Math.hypot(dx,dy)/(innerHeight*.28),.25,1)}
    if(keys.w)th=1;if(keys.s)th=-.6;if(steerKey){want=B.h+steerKey*1.2;th=th||.5}const onr=L.road(B.x,B.z)<.3,up=(L.H(B.x+dir(B.h)[0],B.z+dir(B.h)[1])-L.H(B.x,B.z));const top=(onr?21:15)*(1-clamp(up*.45,-.15,.6));B.v+=clamp(th*top-B.v,-22*dt,(th?13:9)*dt);B.h+=clamp(wrap(want-B.h),-2.5*dt,2.5*dt)*Math.min(1,Math.abs(B.v)/3);
    const[a,b]=dir(B.h);B.x=clamp(B.x+a*B.v*dt,20,L.W-20);B.z=clamp(B.z+b*B.v*dt,20,L.Hh-20);const[n,d]=near();if(!leaving&&tab=='photos'&&!hold&&Math.abs(B.v)<.6&&d<11&&!keys.w){sel=SHOTS.findIndex(s=>s.k==n);mark(SHOTS[sel].f,false);label();ride(n)}}
  {const on=!!(hold&&hold.touch&&mode=='free');if(on==stick.hidden)stick.hidden=!on;if(on){const dx=hold.x-hold.ox,dy=hold.y-hold.oy,r=Math.hypot(dx,dy),k=r>46?46/r:1;stick.style.transform=`translate(${hold.ox}px,${hold.oy}px)`;stick.firstElementChild.style.transform=`translate(${dx*k}px,${dy*k}px)`}}
  if(mode=='park'&&spot)B.h+=wrap(SP(spot).th-B.h)*ease(dt,2.6);
  if(mode=='park'&&sel>=0&&stands[SHOTS[sel].k])B.h+=wrap(stands[SHOTS[sel].k]?.items[SHOTS[sel].n].th+(B.boat>.5?1.75:0)-B.h)*ease(dt,2.2)||0;
  const g0=L.H(B.x,B.z),wet=L.coast(B.x,B.z)<-.02&&g0<.06?1:0;B.boat+=(wet-B.boat)*ease(dt,5);const bob=Math.sin(time*1.7)*.07+Math.sin(time*1.1+1)*.05,gy=lerp(Math.max(g0,0),.36+bob,ss(.15,.85,B.boat));B.y+=(gy-B.y)*(snap?1:ease(dt,18));
  const turnv=wrap(B.h-J)/Math.max(dt,.004);B.lean+=(clamp(turnv*Math.min(B.v,24)*.035,-.75,.75)*(1-B.boat)-B.lean)*ease(dt,6);B.st+=(clamp(turnv*.25,-.5,.5)-B.st)*ease(dt,8);const[fx,fz]=dir(B.h),pt=(L.H(B.x+fx*.9,B.z+fz*.9)-L.H(B.x-fx*.9,B.z-fz*.9))/1.8*(1-B.boat)+clamp((B.vp||0),-.2,.25);B.pitch+=(Math.atan(clamp(pt,-1,1))-B.pitch)*ease(dt,9);
  rider.g.position.set(B.x,B.y+(1-B.boat)*Math.abs(Math.sin(time*23))*.03*ss(2,12,B.v)*(L.road(B.x,B.z)>.35?1.6:.3),B.z);rider.g.rotation.set(0,-B.h,0);rider.lean.rotation.set(B.lean,0,B.pitch+B.boat*Math.sin(time*1.3)*.04);B.wheel-=B.v*dt/.30*(1-B.boat);rider.fw.rotation.z=rider.rw.rotation.z=B.wheel;rider.steer.rotation.y=-B.st-(mode=='home'||mode=='park'?.28:0);
  {const f=mode=='park'?.03:1;B.sail=lerp(B.sail??1,f,snap?1:ease(dt,3));boat.userData.sails.scale.y=B.sail;const q=boat.userData.sails,a=.55*B.sail;q.position.set(1.05*(1-Math.cos(a)),.75*(1-B.sail),1.05*Math.sin(a));q.rotation.y=a}boat.visible=B.boat>.02;boat.scale.setScalar(Math.max(.01,ss(0,.8,B.boat)));boat.position.set(B.x,-.05+bob-(1-B.boat)*1.2,B.z);boat.rotation.set(0,-B.h,0);boat.children[0].rotation.set(Math.sin(time*1.1)*.04+clamp(turnv*.1,-.2,.2),Math.PI/2,Math.sin(time*1.3)*.04+.02*Math.min(B.v*.2,2));
  U.uLamp.value.set(B.x+fx*.5,B.z+fz*.5,0,U.uNight.value);U.uLampD.value.set(Math.sin(B.h+B.st*.6),-Math.cos(B.h+B.st*.6));
  // photographs near the bike
  const[nk,nd]=near(),rem=path?path.L-path.s:0,act=path?(rem<60?path.k:-1):nd<34?nk:-1;for(const s in stands){const st=stands[s];if(!st)continue;const on=path?+s==path.k&&rem<10:mode=='park'?+s==SHOTS[sel]?.k:+s==nk&&nd<11;st.grow+=((on?1:0)-st.grow)*ease(dt,on?3.6:9);if(!on&&st.grow<.01&&+s!=act){drop(+s);continue}st.items.forEach((i,n)=>{const e=ss(0,1,clamp(st.grow*1.25-n*.03));i.o.position.y=i.y-(1-e)*(i.h+3.5);i.o.visible=e>.01})}
  if(act>=0&&!stands[act]){stand(act).asp=asp}if(mode=='park'&&sel>=0&&!tex[SHOTS[sel].f])stands[SHOTS[sel].k]&&sharp(SHOTS[sel].k);
  // camera
  let w;if(mode=='home'){const s=Math.sin(time*.12)*.05;w={yaw:270*D+s,back:port?9.2:8.5,up:port?13.8:10,ahead:port?9.4:6.5,look:0,shift:port?-.15:-.06,blur:.5}}
  else if(mode=='park'&&spot){const q=SP(spot);w={yaw:q.th+(q.side||0)*(port?1:.8),back:q.eye[0],up:q.eye[1],ahead:q.dist,look:q.eye[2],shift:port?-.2:-.2,blur:.35}}
  else if(mode=='park'&&sel>=0&&stands[SHOTS[sel].k]){const i=stands[SHOTS[sel].k].items[SHOTS[sel].n];w={yaw:i.th,back:4.2,up:2.9,ahead:ringR(PLACES[SHOTS[sel].k]),look:i.y+i.h/2-B.y,shift:port?-.24:-.27,blur:.35}}
  else w={yaw:B.h+(mode=='ride'?.42*B.boat:0),back:(port?9.4:8.4)+B.boat*2.5,up:lerp(4.4,6.4,ss(20,80,B.v))+B.boat*1.6,ahead:7,look:.6,shift:port?-.10:-.06,blur:1};
  if(import.meta.env.DEV&&window.__cam)w={...w,...window.__cam};
  const kk=snap?1:ease(dt,mode=='ride'||mode=='free'?2.1:1.9);C.yaw+=wrap(w.yaw-C.yaw)*(snap?1:ease(dt,mode=='park'?2.6:mode=='free'?1.5:2.4));for(const i of['back','up','ahead','look','shift','blur'])C[i]+=(w[i]-C[i])*kk;
  const[cx,cz]=dir(C.yaw),ex=B.x-cx*C.back,ez=B.z-cz*C.back,floor=Math.max(L.H(ex,ez),L.H((ex+B.x)/2,(ez+B.z)/2),0)+1.5;let ey=Math.max(B.y+C.up,floor);C.ey=snap||C.ey==null?ey:Math.max(floor-.6,C.ey+(ey-C.ey)*ease(dt,5));
  fovK+=(ss(22,90,B.v)-fovK)*ease(dt,3);cam.fov=fov()+fovK*12;cam.aspect=asp;cam.near=.3;cam.updateProjectionMatrix();cam.projectionMatrix.elements[9]=C.shift;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.position.set(ex,C.ey,ez);cam.lookAt(B.x+cx*C.ahead,B.y+C.look,B.z+cz*C.ahead);if(!calm)cam.rotateZ(-B.lean*.10);cam.updateMatrixWorld();U.uEye.value.set(B.x,0,B.z);skyU.uIVP.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);skyU.uC.value.copy(cam.position);
  const lx=B.x+cx*9,lz=B.z+cz*9;sun.target.position.set(lx,B.y,lz);sun.position.set(lx,B.y,lz).addScaledVector(U.uSunD.value,70);water.o.position.set(Math.round(B.x/3)*3,0,Math.round(B.z/3)*3);
  // small life
  for(const t of turb){t.m.visible=Math.abs(t[0]-B.x)<130;t.m.rotation.z=time*1.1+t[0]}flukes.forEach((f,i)=>{const a=(time*.22+i*.5)%1,u=ss(0,.2,a)*ss(.75,.5,a);f.position.y=-2.4+u*2.3;f.rotation.x=lerp(-.5,.5,a);f.visible=u>.01});
  {const r=SHOTS[sel]?.k==10||nk==10&&nd<60;gulls.forEach((g,i)=>{const q=g.userData.r,a=time*(.22+q*.16)+i*.9,R=(r?9:13)+q*9,ox=mode=='park'?cx*8:0,oz=mode=='park'?cz*8:0;g.visible=nd<70||B.boat>.5||mode=='home';g.position.set(B.x+ox+Math.cos(a)*R,Math.max(B.y,0)+6.5+q*5+Math.sin(time+i)*.5,B.z+oz+Math.sin(a)*R);g.rotation.set(0,-a+Math.PI,0);const f=Math.sin(time*(6+q*3)+i)*.5*(.3+.7*(Math.sin(time*.5+i*2)>0));g.userData.a.rotation.z=f+.1;g.userData.b.rotation.z=-f-.1})}
  if(B.v>5&&Math.random()<dt*Math.min(B.v,18)*1.6){const o=puffs[pi++%puffs.length],w=B.boat>.5;Object.assign(o,{l:1,x:B.x-fx*(w?2.6:.8)+(Math.random()-.5)*(w?1.2:.2),y:w?.05:B.y+.1,z:B.z-fz*(w?2.6:.8)+(Math.random()-.5)*(w?1.2:.2),vx:fx*B.v*.15+(Math.random()-.5)*2.2,vz:fz*B.v*.15+(Math.random()-.5)*2.2,s:(w?.42:L.road(B.x,B.z)>.35?.28:.10)*(.6+Math.random()*.7),w});dust.setColorAt((pi-1)%puffs.length,new T.Color(w?'#ffffff':'#e6d8ba'));dust.instanceColor.needsUpdate=true}
  puffs.forEach((o,i)=>{o.l-=dt*1.5;if(o.l>0){o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=dt*(o.w?.1:.9);const s=o.s*Math.sin(Math.min(1,(1-o.l)*1.6+.25)*Math.PI*.5)*Math.min(1,o.l*2.2);m4.compose(v3.set(o.x,o.y,o.z),q4,s3.set(s,s*(o.w?.35:1),s))}else m4.makeScale(0,0,0);dust.setMatrixAt(i,m4)});dust.instanceMatrix.needsUpdate=true;
  if(eng&&$('#snd').getAttribute('aria-pressed')=='true'){const t=ac.currentTime,gear=B.v<1?0:(B.v%14)/14;eng.playbackRate.setTargetAtTime(1.05+gear*1.1+Math.min(B.v,40)*.028,t,.08);eg.gain.setTargetAtTime((B.boat>.5?0:.16+.12*Math.min(1,B.v/14)),t,.12);wg.gain.setTargetAtTime(.02+Math.min(B.v,70)*.0035+B.boat*.07,t,.2)}
  L.stream(scene,B.x+cx*38,B.z+cz*38,port?92:100,snap?400:2);pU.amt.value=C.blur;pU.foc.value.set(mode=='park'?.58:.46,mode=='park'?.26:.15);snap=false;
  gl.setRenderTarget(rt);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(post,pcam)}

/* Battery: once nothing has moved for 8 s, draw about ten frames a second instead of sixty. Any input wakes it. */
let t0=0,acc=0,fr=0,lastAct=0,idleAcc=0;for(const ev of['pointerdown','pointermove','keydown','wheel'])addEventListener(ev,()=>lastAct=performance.now(),{passive:true});
const moving=()=>mode=='ride'||Math.abs(B.v)>.05||hold||Object.keys(keys).length>0||leaving||Object.values(stands).some(s=>s&&s.grow>.01&&s.grow<.99);
function loop(t){const raw=t-t0;t0=t;requestAnimationFrame(loop);if(document.querySelector('dialog[open]')||document.hidden)return;const now=performance.now();if(moving())lastAct=now;let dt=Math.min(.05,raw/1000||.016);
  if(now-lastAct>8000){idleAcc+=raw;if(idleAcc<95)return;dt=Math.min(.12,idleAcc/1000);idleAcc=0;frame(dt);return}idleAcc=0;
  frame(dt);if(raw<200&&time>4){acc+=raw;if(++fr==45){const ms=acc/45,w=dpr;acc=fr=0;if(ms>22&&dpr>.75)dpr=Math.max(.75,dpr*.85);else if(ms<11.5)dpr=Math.min(2,devicePixelRatio,dpr*1.08);if(Math.abs(w-dpr)>.01)size()}}}
(async()=>{const get=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r}),[j,ls,bl,rl]=await Promise.all([landJson,letters,get(landPng).then(r=>r.blob()),get(roadsPng).then(r=>r.blob()),document.fonts.load('800 40px Shoulders'),document.fonts.load('italic 600 20px Hanken')]);
  const pic=async b=>{try{return await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})}catch(e){const i=new Image();i.src=URL.createObjectURL(b);await i.decode();return i}},im=await pic(bl),rm=await pic(rl);
  port=innerWidth/innerHeight<.9;L.load(j,im,rm);L.setPad(L.px(...PAD));network(j);dpr=Math.min(devicePixelRatio||1,1.6);size();furnish(ls);goHome();label();miniInit(j);addEventListener('resize',size);address(true);label();
  /* development only (stripped from builds): window.__map.go(x,z,heading) parks the camera anywhere for inspection */
  if(import.meta.env.DEV)window.__map={B,C,L,nodes,PLACES,SPOTS,go:(x,z,h=0)=>{[B.x,B.z]=[x,z];B.h=h;B.v=0;path=null;mode='free';sel=-1;spot=null;tab='inspect';snap=true;label()}};
  frame(.016);requestAnimationFrame(t=>{t0=t;loop(t);$('#veil').style.opacity=0})})().catch(e=>{console.error(e);$('#veil').style.opacity=0});
