// The ground: real coast and heights from assets/land.png, coloured by where in Ireland it is, built in tiles around the bike.
import * as T from 'three';
import {Kit,D,clamp,lerp,ss,rgb,rng} from './kit.js';
import {cottage,home} from './models.js';
export const UP=.0064;// model units per metre: about three times life, as a model maker would
export const U={uLand:{value:null},uRoad:{value:null},uEye:{value:new T.Vector3()},uBend:{value:.0019},uNight:{value:0},uLamp:{value:new T.Vector4(0,0,0,0)},uLampD:{value:new T.Vector2(0,1)},uT:{value:0},uSize:{value:new T.Vector2(1,1)},uFogC:{value:new T.Color()},uGlowC:{value:new T.Color()},uSunD:{value:new T.Vector3(0,1,0)}};
export let J,W,Hh,Y,SD,RD;
export const px=(la,lo)=>[(lo-J.lo0)*J.kx*J.s,(J.la1-la)*J.ky*J.s],geo=(x,z)=>[J.la1-z/(J.ky*J.s),J.lo0+x/(J.kx*J.s)];
const samp=(A,x,z,out)=>{x-=.5;z-=.5;const i=Math.floor(x),j=Math.floor(z);if(i<0||j<0||i>=W-1||j>=Hh-1)return out;const u=x-i,v=z-j,k=j*W+i;return(A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+W]*(1-u)+A[k+W+1]*u)*v};
export const H=(x,z)=>samp(Y,x,z,-.6),coast=(x,z)=>samp(SD,x,z,-4),road=(x,z)=>samp(RD,x,z,1.5);
export function load(json,img,rimg){{const c=document.createElement('canvas');c.width=rimg.width;c.height=rimg.height;const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(rimg,0,0);const d=k.getImageData(0,0,c.width,c.height).data,o=new Uint8Array(c.width*c.height);for(let i=0;i<o.length;i++)o[i]=d[i*4];const t=new T.DataTexture(o,c.width,c.height,T.RedFormat);t.unpackAlignment=1;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;U.uRoad.value=t}
  J=json;W=J.w;Hh=J.h;const c=document.createElement('canvas');c.width=W;c.height=Hh;const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(img,0,0);const d=k.getImageData(0,0,W,Hh).data,n=W*Hh;
  Y=new Float32Array(n);SD=new Float32Array(n);RD=new Float32Array(n);for(let i=0;i<n;i++){const r=d[i*4]/255,s=(d[i*4+2]-128)/127*4;SD[i]=s;RD[i]=d[i*4+1]/255*1.5;Y[i]=s>0?Math.min(s,.35)*.6+r*r*1100*UP:Math.max(-.7,s*1.3)}
  const t=new T.DataTexture(new Uint8Array(d.buffer.slice(0)),W,Hh);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;U.uLand.value=t;U.uSize.value.set(W,Hh)}

/* every material shares the same rolling horizon, haze and headlamp */
export function bend(m,extra=''){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uEye;uniform float uBend;varying vec3 vW;attribute float glow;varying float vG;').replace('#include <project_vertex>',`#include <project_vertex>
   {vec4 w=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;
   #endif
   w=modelMatrix*w;vW=w.xyz;vG=glow;vec2 d=w.xz-uEye.xz;mvPosition.xyz+=(viewMatrix*vec4(0.,-dot(d,d)*uBend,0.,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   uniform sampler2D uLand,uRoad;uniform vec2 uSize,uLampD;uniform vec3 uEye,uFogC,uGlowC,uSunD;uniform vec4 uLamp;uniform float uNight,uT;varying vec3 vW;varying float vG;
   vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
   float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}`)
   .replace('#include <color_fragment>','#include <color_fragment>\n'+extra)
   .replace('#include <opaque_fragment>',`{vec2 q=vW.xz-uLamp.xy;float a=dot(normalize(q+1e-4),uLampD),l=length(q);float b=smoothstep(.80,.97,a)*smoothstep(15.,2.,l)*smoothstep(.2,1.4,l)*uLamp.w;outgoingLight+=diffuseColor.rgb*vec3(1.,.90,.68)*b*.85;
    outgoingLight=mix(outgoingLight,mix(diffuseColor.rgb,vec3(1.,.88,.66),.5),vG*mix(.25,1.,uNight));}
   #include <opaque_fragment>`)
   .replace('#include <fog_fragment>',`{vec3 v=vW-cameraPosition;float l=length(v);vec3 n=v/l;float f=1.-exp(-pow(l*.0125,2.));float s=pow(max(dot(normalize(n.xz),normalize(uSunD.xz)),0.),5.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uFogC,uGlowC,s*.75),f);}`)};
  m.customProgramCacheKey=()=>'b'+extra.length;return m}
export const toon=bend(new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));

const ground=bend(new T.MeshLambertMaterial({vertexColors:true,flatShading:true}),`
 {vec3 L=texture2D(uLand,vW.xz/uSize).rgb;float rd=vW.x>470.5?texture2D(uRoad,vec2((vW.x-470.)/(uSize.x-470.),vW.z/uSize.y)).r*.6:.6,sd=(L.b*255.-128.)/127.*4.,far=length(vW-cameraPosition),near=smoothstep(75.,25.,far);
  vec3 c=diffuseColor.rgb;float fld=vG;
  if(fld>.02&&near>0.){vec2 p=vW.xz*.47+vec2(ns(vW.xz*.2),ns(vW.xz*.2+9.))*.9;vec2 i=floor(p),f=fract(p);float a=8.,b=8.;vec2 id;
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(i+g)*.72+.14;float d=max(abs(g.x+o.x-f.x),abs(g.y+o.y-f.y))*.55+length(g+o-f)*.45;if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}
   vec2 r=h2(id+3.);vec3 t=r.x<.55?vec3(1.):r.x<.75?vec3(1.16,1.07,.78):r.x<.88?vec3(.84,.95,.82):vec3(1.24,1.10,.74);
   c*=mix(vec3(1.),t*(.92+.16*r.y),fld*near);float w=smoothstep(.055,.025,b-a)*fld*near;c=mix(c,vec3(.66,.65,.60)*(.8+.4*ns(vW.xz*9.)),w*.85);}
  else c*=.93+.14*ns(vW.xz*1.7);
  c*=.95+.1*ns(vW.xz*6.);
  c=mix(c,vec3(.93,.85,.68),smoothstep(.34,.20,sd)*step(vW.y,.9));
  float fw=fwidth(rd),w=.20+fw*.5;c=mix(c,vec3(.78,.77,.66),smoothstep(w+.07,w+.03,rd));c=mix(c,vec3(.36,.36,.39),smoothstep(w+.012+fw,w-.012,rd));c=mix(c,vec3(.97,.80,.34),smoothstep(.018+fw,.008,abs(rd-w+.045))*.8*near);c=mix(c,vec3(.93),smoothstep(.016+fw,.006,rd)*step(.45,fract(atan(vW.x-uEye.x,vW.z-uEye.z)*0.+(vW.x+vW.z)*.9))*.8*near);
  diffuseColor.rgb=c;}`);
ground.onBeforeCompile=(f=>s=>{f(s);s.fragmentShader=s.fragmentShader.replace('vG*mix(.25,1.,uNight)','0.')})(ground.onBeforeCompile);

const C={lush:rgb('86ad4e'),lush2:rgb('98b858'),bog:rgb('a98d4c'),bog2:rgb('8f8648'),heath:rgb('8a6f58'),rock:rgb('9b9588'),lime:rgb('c3c2b4'),red:rgb('c98552'),bush:rgb('8f9a5a'),snow:rgb('f7f8f8'),town:rgb('a9aaa4'),park:rgb('79a55a')};
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const hash=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b)};
export const region=(la,lo)=>lo<-11.3?(la>53.3?'ny':la>52.2?'au':'nz'):'ie';
export const burren=(la,lo)=>ss(.17,.10,Math.hypot((la-53.055)*1.35,(lo+9.17)*.72));
const boggy=(la,lo,m)=>clamp(Math.max(ss(-9.25,-9.75,lo)*ss(53.2,53.4,la)*.9,ss(-8.0,-8.35,lo)*ss(54.6,54.85,la)*.8,ss(90,300,m)));
let pad=[0,0];export const setPad=p=>pad=p;
function cover(x,z,m,steep){const[la,lo]=geo(x,z),r=region(la,lo),n=vn(x*.09,z*.09),n2=vn(x*.31+7,z*.31);
  if(r=='ny')return[mix(C.town,C.park,n2>.82?.8:.12),0];if(r=='au')return[mix(C.red,C.bush,ss(.35,.65,n)),0];
  if(r=='nz'){let c=mix(C.lush,C.heath,ss(110,330,m));c=mix(c,C.rock,ss(300,520,m));return[mix(c,C.snow,ss(430,560,m+n2*120)),ss(120,50,m)*.6]}
  if(Math.max(Math.abs(x-pad[0])/13.5,Math.abs(z-pad[1])/10)<1)return[mix(C.lush,C.lush2,n2*.5),0];
  const b=boggy(la,lo,m),u=burren(la,lo)*ss(6,40,m+20*n2);let c=mix(C.lush,C.lush2,n2);c=mix(c,mix(C.bog,C.bog2,n2),b*(.55+.45*n));c=mix(c,C.heath,ss(190,420,m)*.6);c=mix(c,C.rock,clamp(ss(330,680,m)*.7+ss(.75,1.5,steep)*.75));c=mix(c,C.lime,u*.92);
  return[c,clamp(1-b*1.25-u*1.2-ss(90,190,m))]}

const N=40;export const tiles=new Map();const gidx=(()=>{const a=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;a.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}return a})();
const keep=[];export const keepClear=(x,z,r)=>keep.push([x,z,r]);
function build(cx,cz){const g=new T.BufferGeometry(),n=(N+1)**2,p=new Float32Array(n*3),c=new Float32Array(n*3),f=new Float32Array(n);let any=false;
  for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++,k++){const x=cx*N+i+.5,z=cz*N+j+.5,y=H(x,z);if(y>0)any=true;p[k*3]=x;p[k*3+1]=y;p[k*3+2]=z;const st=Math.hypot(H(x+1,z)-H(x-1,z),H(x,z+1)-H(x,z-1))/2,[q,a]=cover(x,z,Math.max(0,y)/UP,st);c.set(q,k*3);f[k]=a}
  if(!any)return{};g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('glow',new T.BufferAttribute(f,1));g.setIndex(gidx);g.computeVertexNormals();g.computeBoundingSphere();g.boundingSphere.radius+=22;
  const m=new T.Mesh(g,ground);m.receiveShadow=true;return{m,d:dress(cx,cz)}}
function dress(cx,cz){const k=new Kit(),r=rng(cx*7919+cz*104729+1);let homes=0;
  for(let i=0;i<620;i++){const x=(cx+r())*N,z=(cz+r())*N,q=r(),s=r(),a=r()*6.28,sd=coast(x,z);if(sd<.4)continue;const rd=road(x,z);if(rd<.40)continue;if(keep.some(([u,v,w])=>Math.hypot(x-u,z-v)<w)||Math.max(Math.abs(x-pad[0])/14,Math.abs(z-pad[1])/10.5)<1)continue;
    const y=H(x,z),m=y/UP,[la,lo]=geo(x,z),R=region(la,lo),st=Math.abs(H(x+1,z)-H(x-1,z))+Math.abs(H(x,z+1)-H(x,z-1));
    if(R=='ny')continue;if(R=='au'){if(q<.10)k.put('ball','7d8f55',x,y+.55,z,.9,.6,.9,a).put('cyl','c9b89a',x,y+.2,z,.09,.7,.09);else if(q<.14)k.put('ico','b5633a',x,y+.1,z,.6+s,.5+s*.6,.7,a);continue}
    const b=R=='ie'?boggy(la,lo,m):ss(60,200,m),u=R=='ie'?burren(la,lo):0;
    if(rd>.66&&rd<1.25&&q<.30&&homes<9&&st<.45&&m<130&&R=='ie'){homes++;/* cottages, bungalows and new builds; around Galway the newer ones win out */let v=hash(x*3.7,z*2.3);if(Math.hypot((la-53.275)*111,(lo+9.05)*67)<14)v=.35+v*.65;
    if(!home(k,x,y,z,a,s,v)){cottage(k,x,y,z,a,s<.8?'f6f3ea':s<.9?'f0d9a8':'d8e4e4',1.7+s*.5,.72,.92,s<.35?'b99a5e':'565c64');if(s>.5)k.put('box','e9e4d6',x+Math.cos(a)*1.8,y+.2,z-Math.sin(a)*1.8,.9,.6,.7,a).put('roof','7d3b30',x+Math.cos(a)*1.8,y+.5,z-Math.sin(a)*1.8,1,.3,.8,a)}continue}
    if(u>.3){if(q<.30)k.put('ico',s<.5?'b4b3a6':'a5a497',x,y+.05,z,.4+s*.8,.25+s*.5,.5+s*.4,a);else if(q<.34)k.put('cone',s<.5?'5d7d45':'6b8a4a',x,y+.4,z,.6,.9,.6,a);continue}
    if(b<.45&&m<150){if(q<.21){const h=.8+s*.7;k.put('cyl','6b553f',x,y+.2,z,.1,.5,.1).put(s<.55?'ball':'ico',s<.3?'5f8a43':s<.6?'6f9a48':'557c45',x+.1,y+.35+h*.45,z,h*.95,h*.85,h*.9,a,0,.2)}else if(q<.29)k.put('ico','d9b62e',x,y+.14,z,.55,.42,.5,a);else if(q<.40)sheep(k,x,y,z,a,s)}
    else if(m<430){if(q<.10)sheep(k,x,y,z,a,s);else if(q<.24)k.put('ico',s<.6?'97907f':'847d70',x,y+.02,z,.35+s*.9,.3+s*.5,.5+s*.3,a);else if(q<.32)k.put('ico',s<.5?'c9a233':'8a7a3e',x,y+.1,z,.5,.35,.5,a);else if(q<.335&&m<90&&st<.3){for(let t=0;t<4;t++)k.put('cone','47392c',x+t*.45,y+.16,z+((t*7)%3)*.14,.34,.42,.34,a)}}}
  if(!k.p.length)return null;const g=k.geo();g.boundingSphere.radius+=22;const m=new T.Mesh(g,toon);m.castShadow=m.receiveShadow=true;return m}
const sheep=(k,x,y,z,a,s)=>{const c=Math.cos(a),n=Math.sin(a);k.put('ico','f5f2e8',x,y+.26,z,.46,.32,.32,a).put('box','2a2725',x+c*.25,y+.33,z-n*.25,.16,.14,.13,a).put('box','2a2725',x,y+.06,z,.28,.16,.16,a);if(s<.6)k.put('box',s<.3?'d2433a':'3a78c2',x-c*.08,y+.415,z+n*.08,.13,.03,.18,a)};
export function stream(scene,x,z,R,max){const cx=Math.floor(x/N),cz=Math.floor(z/N),r=Math.ceil(R/N),want=[];let made=0;
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const a=cx+i,b=cz+j,d=Math.hypot((a+.5)*N-x,(b+.5)*N-z);if(d<R+N*.7)want.push([d,a,b])}want.sort((p,q)=>p[0]-q[0]);
  for(const[,a,b]of want){const k=a+','+b;if(tiles.has(k))continue;if(made>=max)break;const t=build(a,b);tiles.set(k,t);if(t.m){scene.add(t.m);if(t.d)scene.add(t.d);made++}}
  for(const[k,t]of tiles){const[a,b]=k.split(',');if(Math.hypot((+a+.5)*N-x,(+b+.5)*N-z)>R+N*1.8){for(const o of[t.m,t.d])if(o){scene.remove(o);o.geometry.dispose()}tiles.delete(k)}}return made}

export function sea(scene){const g=new T.PlaneGeometry(300,300,90,90);g.rotateX(-Math.PI/2);const C=n=>({value:new T.Color(n)}),u={...U,uDeep:C('#1f6f80'),uShal:C('#6fc3b4'),uFoam:C('#fff')};
  const m=new T.ShaderMaterial({uniforms:u,vertexShader:`uniform vec3 uEye;uniform float uBend;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec2 d=w.xz-uEye.xz;w.y-=dot(d,d)*uBend;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D uLand;uniform vec2 uSize,uLampD;uniform vec3 uDeep,uShal,uFoam,uFogC,uGlowC,uSunD,uEye;uniform vec4 uLamp;uniform float uT,uNight;varying vec3 vW;
  vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}
  void main(){vec2 q=vW.xz/uSize;float sd=q.x<0.||q.y<0.||q.x>1.||q.y>1.?-4.:(texture2D(uLand,q).b*255.-128.)/127.*4.;float o=-sd;
   float n=ns(vW.xz*.55+uT*vec2(.12,.2)),n2=ns(vW.xz*1.7-uT*vec2(.3,.1));vec3 v=vW-cameraPosition;float l=length(v);vec3 d=v/l;
   vec3 c=mix(uShal,uDeep,smoothstep(.05,1.5,o+(n-.5)*.35));c*=.93+.14*n2;
   vec3 N=normalize(vec3((n-.5)*.5+(n2-.5)*.35,1.,(ns(vW.zx*.6+uT*.2)-.5)*.55));float F=pow(1.-max(dot(N,-d),0.),4.);c=mix(c,uFogC,F*.62);
   vec3 R=reflect(d,N);float s=max(dot(R,uSunD),0.);c+=uGlowC*(pow(s,70.)*.9+pow(s,9.)*.16)*(1.-.5*uNight);
   float k=o*3.1+uT*.32+n*.9;float w=smoothstep(.16,.06,abs(fract(k)-.5))*smoothstep(1.05,.1,o)*smoothstep(.35,.62,ns(vW.xz*1.1+4.)+(.6-o)*.5);w=max(w,smoothstep(.13,.05,o+(n2-.5)*.07));
   float cap=smoothstep(.80,.88,ns(vW.xz*vec2(.8,1.9)+uT*vec2(.2,.5)))*smoothstep(.8,2.,o)*smoothstep(70.,25.,l)*.45;c=mix(c,uFoam*(1.-.45*uNight),max(w*.85,cap));
   vec2 e=vW.xz-uLamp.xy;float a=dot(normalize(e+1e-4),uLampD),le=length(e);c+=uShal*smoothstep(.8,.97,a)*smoothstep(15.,2.,le)*uLamp.w*.6;
   float f=1.-exp(-pow(l*.0125,2.));float g=pow(max(dot(normalize(d.xz),normalize(uSunD.xz)),0.),5.);gl_FragColor=vec4(mix(c,mix(uFogC,uGlowC,g*.75),f),1.);}`});
  const o=new T.Mesh(g,m);o.frustumCulled=false;scene.add(o);return{o,u}}
