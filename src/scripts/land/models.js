// The things that move and the things worth stopping for.
import * as T from 'three';
import {Kit,D,rng} from './kit.js';

/* An adventure bike, drawn in metres, nose along +x */
export function bike(mat){const g=new T.Group(),lean=new T.Group(),b=new Kit(),W='f3f1ea',R='c8202c',U='1c3f94',K='1d2023',A='b9bec2',G='c79a3c';
  b.put('box',K,.02,.52,0,.46,.34,.30).put('box','3a3f43',.10,.70,0,.34,.22,.22,0,0,-.5).put('box',A,.10,.29,0,.62,.05,.30,0,0,.10).put('box',A,.42,.40,0,.05,.26,.28,0,0,-.35);
  for(const s of[-1,1]){b.bar([.45,.95,s*.16],[.30,.42,s*.19],.018,'30353a').bar([.30,.42,s*.19],[-.12,.34,s*.18],.018,'30353a').bar([-.1,.80,s*.12],[-.75,.34,s*.11],.032,'2a2e32');
    b.put('box',R,.36,.86,s*.175,.46,.24,.05,s*.12,0,-.32).put('box',U,.20,.76,s*.19,.30,.12,.045,s*.1,0,-.45).put('box',W,.46,.99,s*.165,.30,.12,.045,s*.14,0,-.25);
    b.put('box',A,-.68,.74,s*.335,.44,.38,.20).put('box','8f9599',-.68,.935,s*.335,.45,.02,.21).put('box','70767a',-.68,.80,s*.44,.05,.06,.012)}
  b.put('box',W,.17,1.0,0,.50,.20,.30,0,0,.14).put('box',R,.12,1.085,0,.38,.06,.22,0,0,.14).put('box',K,-.30,.935,0,.56,.09,.27,0,0,-.04).put('box',K,-.66,1.0,0,.34,.09,.24,0,0,.05).put('box',W,-.70,.93,0,.40,.07,.22,0,0,.12).put('box','e02020',-.93,.97,0,.03,.05,.14,0,0,0,.9);
  b.bar([-.15,.40,.20],[-.45,.50,.22],.03,A).bar([-.45,.50,.22],[-.98,.80,.24],.058,A).put('cyl','d8722a',-.86,1.13,0,.22,.62,.22,0,Math.PI/2).bar([-.74,.95,0],[-.98,.95,0],.16,'70767a','box');
  // rider
  const J='d9c9a3',J2='3b4248';for(const s of[-1,1]){b.bar([-.22,1.06,s*.13],[.16,.95,s*.23],.088,J2).bar([.16,.95,s*.23],[-.04,.50,s*.21],.066,J2).bar([-.04,.52,s*.21],[-.06,.36,s*.21],.07,'191b1d').put('box','191b1d',.03,.35,s*.21,.27,.09,.11).put('box','d8722a',.17,.95,s*.235,.10,.14,.12,0,0,.6);
    b.bar([.0,1.50,s*.20],[.16,1.24,s*.36],.062,J).bar([.16,1.24,s*.36],[.40,1.22,s*.35],.052,J).put('ball','191b1d',.42,1.22,s*.35,.11,.11,.11)}
  b.bar([-.22,1.04,0],[-.04,1.56,0],.145,J,'cyl',0,.215).put('box','d8722a',-.10,1.36,0,.30,.06,.42,0,0,-.33).put('box',J2,-.28,1.33,0,.13,.36,.30,0,0,-.33);
  b.put('orb',W,.02,1.755,0,.30,.31,.27).put('orb','14181c',.065,1.745,0,.255,.17,.24).put('box',W,.20,1.86,0,.20,.025,.20,0,0,.12).put('box',R,.0,1.885,0,.26,.06,.07).put('box',W,.13,1.64,0,.12,.09,.15);
  const body=new T.Mesh(b.geo(),mat);lean.add(body);
  const wheel=(r,w)=>{const k=new Kit();k.put('tyre','17191b',0,0,0,r*.84,r*.84,r*w).put('rim',G,0,0,0,r*.70,r*.70,r*.8).put('drum',A,0,0,0,.09,.09,.12,0,Math.PI/2);for(let i=0;i<12;i++){const a=i*30*D;k.bar([0,0,(i%2?1:-1)*.035],[Math.cos(a)*r*.7,Math.sin(a)*r*.7,0],.006,'c9cdd0')}
    for(const s of[-1,1])k.put('drum','8a9094',0,0,s*.07,r*.62,.008,r*.62,0,Math.PI/2);for(let i=0;i<20;i++){const a=i*18*D;k.put('box','0f1112',Math.cos(a)*r*.99,Math.sin(a)*r*.99,0,.035,.045,r*w*.36,0,0,a)}const m=new T.Group();m.add(new T.Mesh(k.geo(),mat));return m};
  const rw=wheel(.335,1.5),fw=wheel(.365,1.1);rw.position.set(-.76,.335,0);lean.add(rw);
  const steer=new T.Group();steer.position.set(.50,1.06,0);const f=new Kit(),q=(x,y,z=0)=>[x-.50,y-1.06,z];
  for(const s of[-1,1])f.bar(q(.48,1.10,s*.11),q(.68,.66,s*.11),.030,'2a2e32').bar(q(.66,.70,s*.11),q(.82,.37,s*.11),.036,G).bar(q(.42,1.17,s*.1),q(.40,1.22,s*.40),.016,K).put('box',W,.0,.17,s*.40,.10,.13,.17,0,0,-.25).bar(q(.44,1.2,s*.22),q(.40,1.42,s*.33),.008,K).put('box',K,-.10,.38,s*.35,.02,.09,.15);
  f.put('box',K,.17,.0,0,.16,.26,.27,0,0,-.12).put('box',W,.22,.13,0,.14,.09,.30,0,0,-.5).put('box',W,.43,-.10,0,.46,.035,.17,0,0,-.22).put('box',R,.36,-.075,0,.30,.03,.08,0,0,-.22).put('box','cfe3ea',.10,.30,0,.02,.40,.32,0,0,.42);
  for(const s of[-1,1])f.put('ball','fff6dd',.26,.02,s*.065,.05,.085,.10,0,0,0,1);
  steer.add(new T.Mesh(f.geo(),mat));fw.position.set(.32,-.695,0);steer.add(fw);lean.add(steer);
  const inner=new T.Group();inner.add(lean);inner.rotation.y=-Math.PI/2;g.add(inner);g.scale.setScalar(.86);g.traverse(o=>{o.castShadow=true;o.frustumCulled=false});// nose now along +z? see app: heading 0 = -z
  inner.rotation.y=Math.PI/2;return{g,lean,steer,fw,rw}}

/* A Galway hooker, black hull and tan sails */
export function hooker(mat){const k=new Kit(),B='17181a',n=14,L=3.1,sec=[];
  for(let i=0;i<=n;i++){const t=i/n*2-1,w=.92*Math.pow(1-Math.pow(Math.abs(t*.97),2.6),.62)*(t>0?1-.12*t:1),sh=.62+.30*t*t+(t>0?.12*t:0);sec.push([[t*L,sh,-w],[t*L*.97,.12,-w*1.04],[t*L*.9,-.45,0],[t*L*.97,.12,w*1.04],[t*L,sh,w]])}
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){k.quad(B,sec[i][j],sec[i+1][j],sec[i+1][j+1],sec[i][j+1]);k.quad(B,sec[i][j+1],sec[i+1][j+1],sec[i+1][j],sec[i][j])}
  for(let i=0;i<n;i++){const a=sec[i],b=sec[i+1],y=.34;k.quad('a5835a',[a[0][0],y,a[0][2]*.96],[a[0][0],y,a[4][2]*.96],[b[0][0],y,b[4][2]*.96],[b[0][0],y,b[0][2]*.96]);for(const j of[0,4])k.bar(a[j],b[j],.045,'8a6a45')}
  const K2=new Kit(),sail=(c,...v)=>{K2.tri(c,...v);K2.tri(c,v[0],v[2],v[1])},bel=.35;K2.bar([1.05,.3,0],[.95,5.4,0],.06,'8a6a45').bar([.95,1.0,0],[-3.5,1.15,0],.045,'8a6a45').bar([.95,4.3,0],[-1.9,5.9,0],.04,'8a6a45');k.bar([2.9,.95,0],[4.5,1.25,0],.045,'8a6a45');
  const t1='a5402c',t2='943524';const A=[.9,1.1,0],C=[.9,4.25,0],E=[-1.85,5.8,0],F=[-3.4,1.25,0],m=[-1.1,3,bel];sail(t1,A,C,m);sail(t2,C,E,m);sail(t1,E,F,m);sail(t2,F,A,m);
  sail(t1,[2.9,1.0,0],[1.0,5.1,0],[1.15,1.2,.32]);sail(t2,[4.45,1.28,0],[1.0,5.35,0],[2.2,1.6,.4]);
  const g=new T.Group(),o=new T.Mesh(k.geo(),mat);o.rotation.y=Math.PI/2;const s=new T.Mesh(K2.geo(),mat);s.position.y=0;o.add(s);g.userData.sails=s;for(const q of[o,s]){q.castShadow=true;q.frustumCulled=false}g.add(o);return g}

/* Landmarks. Each gets its own patch of kit, in world units, centred on its spot (x east, z south). */
const house=(k,x,y,z,a,c,w=2,h=.85,d=1,r='5b6068')=>{const C=Math.cos(a),Sn=Math.sin(a),at=(u,v)=>[x+u*C+v*Sn,z-u*Sn+v*C];k.put('box',c,x,y+h/2-.3,z,w,h+.6,d,a).put('roof',r,x,y+h,z,w*1.06,.55,d*1.16,a);for(const s of[-1,1]){const[p,q]=at(s*w*.42,0);k.put('box',c,p,y+h+.5,q,.2,.42,.26,a)}
  let[p,q]=at(0,d*.505);k.put('box',['b3262e','1f5fa0','2f7d4a','d08a1e'][Math.abs(Math.round(x*7+z*3))%4],p,y+.27,q,.24,.54,.03,a);for(const s of[-.28,.28]){[p,q]=at(w*s,d*.505);k.put('box','ffe9b0',p,y+.45,q,.26,.26,.03,a,0,0,1)}};
export const cottage=house;

/* Modern Ireland, for variety beside the cottages: the 1970s bungalow (render, hipped roof, picture windows,
   porch), the new self-build (black zinc roof, glazed gable, larch wing) and the flat-roofed box. */
const tri2=(k,c,A,B,C)=>k.tri(c,A,B,C).tri(c,A,C,B);
const hip=(k,c,x,y,z,a,w,d,h)=>{const C=Math.cos(a),S=Math.sin(a),P=(u,yy,v)=>[x+u*C+v*S,yy,z-u*S+v*C],r=Math.max(0,w/2-d/2),
  A=P(-w/2,y,-d/2),B=P(w/2,y,-d/2),E=P(w/2,y,d/2),F=P(-w/2,y,d/2),R1=P(-r,y+h,0),R2=P(r,y+h,0);
  tri2(k,c,A,R1,R2);tri2(k,c,A,R2,B);tri2(k,c,B,R2,E);tri2(k,c,E,R2,R1);tri2(k,c,E,R1,F);tri2(k,c,F,R1,A)};
const doorC=(x,z)=>['b3262e','1f5fa0','2f7d4a','d08a1e','2b2f33'][Math.abs(Math.round(x*7+z*3))%5];
const LIT='ffe9b0',GLASS='9fb4bf',ZINC='2c3034',LARCH='a46e3c';
export function bungalow(k,x,y,z,a,s=.5){const C=Math.cos(a),S=Math.sin(a),at=(u,v)=>[x+u*C+v*S,z-u*S+v*C],w=2.3+s*.5,h=.6,d=1.15,
  wall=['f1ede2','e9e3d3','f5f2ea','e3d9c2','dfe3e0'][Math.floor(s*5)%5],roof=['6b4a3a','4f5358','7a5a48','3f4448'][Math.floor(s*13)%4];
  k.put('box',wall,x,y+h/2-.3,z,w,h+.6,d,a);hip(k,roof,x,y+h,z,a,w*1.08,d*1.18,.5);
  let[p,q]=at(w*.12,0);k.put('box',wall,p,y+h+.38,q,.22,.5,.24,a);
  [p,q]=at(-w*.08,d*.5+.16);k.put('box',wall,p,y+.18,q,.5,.6,.34,a).put('box',roof,p,y+.5,q,.58,.05,.42,a);
  [p,q]=at(-w*.08,d*.5+.335);k.put('box',doorC(x,z),p,y+.12,q,.22,.4,.02,a);
  for(const u of[-.33,.3]){[p,q]=at(w*u,d*.505);k.put('box',LIT,p,y+.32,q,.55,.3,.03,a,0,0,1)}}
export function selfbuild(k,x,y,z,a,s=.5){const C=Math.cos(a),S=Math.sin(a),at=(u,v)=>[x+u*C+v*S,z-u*S+v*C],w=2,h=.85,d=1.05,wall=s<.5?'f3f2ee':'e4e1da';
  k.put('box',wall,x,y+h/2-.3,z,w,h+.6,d,a).put('roof',ZINC,x,y+h,z,w*1.02,.85,d*1.08,a);
  let[p,q]=at(w*.505,0);k.put('box','cfe3ea',p,y+h*.47,q,.03,h*.85,d*.62,a,0,0,.7);
  [p,q]=at(-w*.5-.42,.08);k.put('box',LARCH,p,y+.15,q,.84,.9,.9,a).put('box',ZINC,p,y+.63,q,.92,.06,.98,a);
  [p,q]=at(-w*.12,d*.505);k.put('box',LIT,p,y+.36,q,.75,.42,.03,a,0,0,1);
  [p,q]=at(w*.3,d*.505);k.put('box','2b2f33',p,y+.16,q,.24,.46,.03,a)}
export function boxhouse(k,x,y,z,a,s=.5){const C=Math.cos(a),S=Math.sin(a),at=(u,v)=>[x+u*C+v*S,z-u*S+v*C],up=s<.5?'3a3e42':'f2f1ec';
  k.put('box','f2f1ec',x,y-.025,z,2.3,1.15,1.2,a);let[p,q]=at(.35,-.05);k.put('box',up,p,y+.8,q,1.4,.5,1.05,a).put('box',ZINC,p,y+1.07,q,1.46,.05,1.11,a);
  [p,q]=at(-.2,.605);k.put('box',LIT,p,y+.28,q,1.3,.24,.03,a,0,0,1);[p,q]=at(.35,.5);k.put('box',GLASS,p,y+.82,q,.95,.22,.03,a);
  [p,q]=at(-.85,.605);k.put('box','2b2f33',p,y+.16,q,.24,.46,.03,a)}
/* one house for a spot by the road: mostly cottages, some bungalows, a few new builds */
export function home(k,x,y,z,a,s,v){if(v<.45)return false;if(v<.8)bungalow(k,x,y,z,a,s);else if(v<.92)selfbuild(k,x,y,z,a,s);else boxhouse(k,x,y,z,a,s);return true}
export const MARKS={
 town(k,H,x,z,r){/* Galway. The town node is the junction: the street runs east (terraces face each other across it), Salthill
   and Connemara roads split off west, the Tuam road leaves north-east and the workshop sits beyond it. Keep east of the
   junction low: the workshop's camera looks across it. */const c=['e8b04a','c8433a','3f7fb0','e9e2d0','5d9b6a','d98aa0','7d5fa0','d9743a'],Y=(u,v)=>Math.max(H(u,v),.1);
  for(let i=0;i<4;i++){const u=x+1.7+i*1.2;house(k,u,Y(u,z-1.45),z-1.45,0,c[i],1.12,1.15+(i*7%4)*.2,1)}
  for(let i=0;i<4;i++){const u=x+1.3+i*1.2;house(k,u,Y(u,z+1.4),z+1.4,Math.PI,c[i+4],1.12,1.15+((i+2)*7%4)*.2,1)}
  const cx=x-4.6,cz=z-.9,cy=H(cx,cz);k.put('box','cfc6b2',cx,cy+1,cz,2.4,2,1.6).put('drum','7fb3a0',cx,cy+2.5,cz,1.1,1.1,1.1).put('ball','7fb3a0',cx,cy+3.1,cz,1.15,1.1,1.15);
  MARKS.flats(k,H,x,z-4.9,0);selfbuild(k,x+7.5,Y(x+7.5,z-12),z-12,.2,.3);boxhouse(k,x-9.6,Y(x-9.6,z-3.4),z-3.4,-.4,.7);bungalow(k,x-11,Y(x-11,z-.6),z-.6,-1.3,.4)},
 flats(k,H,x,z,a=0){const C=Math.cos(a),S=Math.sin(a),at=(u,v)=>[x+u*C+v*S,z-u*S+v*C],y=Math.max(H(x,z),.1),w=3.4,h=1.9,d=1.3;
  k.put('box','e9e7e1',x,y+h/2-.3,z,w,h+.6,d,a).put('box','3a3e42',x,y+h+.04,z,w+.06,.08,d+.06,a);
  for(let f=0;f<3;f++){if(f){const[p,q]=at(0,d*.5+.12);k.put('box','c9ccce',p,y+f*.58,q,w*.92,.04,.24,a)}for(let i=0;i<5;i++){const[p,q]=at((i-2)*.64,d*.505),on=(f*3+i)%4!=1;k.put('box',on?LIT:GLASS,p,y+.3+f*.58,q,.38,.28,.03,a,0,0,on?1:0)}}},
 /* Dublin: a Georgian terrace with its coloured doors, the Spire, and Poolbeg's two chimneys out by the bay */
 dublin(k,H,x,z){/* the node is the road's end; the street runs west from it, the bay is east */const Y=(u,v)=>Math.max(H(u,v),.1),brick=['a4513b','9a4a36','ad5a42'];
  for(let i=0;i<5;i++){const u=x-5+i*1.06;house(k,u,Y(u,z-1.5),z-1.5,0,brick[i%3],1.02,1.45,1.1,'4a4e54')}
  for(let i=0;i<4;i++){const u=x-4.5+i*1.06;house(k,u,Y(u,z+1.5),z+1.5,Math.PI,brick[(i+1)%3],1.02,1.45,1.1,'4a4e54')}
  k.put('cone','c9ced2',x+1.4,Y(x+1.4,z)+3.1,z,.16,6.4,.16).put('drum','9aa0a4',x+1.4,Y(x+1.4,z)+.05,z,.6,.2,.6);
  for(const[u,v]of[[x+7,z+1.6],[x+8,z+2.2]]){const y=Math.max(H(u,v),0);for(let b=0;b<6;b++){const r=.44-b*.025;k.put('cyl',b%2?'f3f1ea':'c8433a',u,y+.55+b*1.1,v,r,1.1,r)}}},
 tower(k,x,z,a=0){const at=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)],c='f0e3bd',b=(u,y,v,w,h,d,cc=c)=>{const[p,q]=at(u,v);k.put('box',cc,p,y,q,w,h,d,a)};b(0,1,0,.5,2.4,.8);b(-.75,2.0,0,1.1,.1,.7);b(-.6,1.15,0,.8,.1,.7);for(let i=0;i<8;i++)b(.35+i*.17,1.95-i*.22,0,.2,.1,.6);b(.8,.02,0,3,.3,1.3,'b9b09a')},
 dolmen(k,H,x,z){const y=H(x,z),c='b9b7ab';k.put('box',c,x-.5,y+.4,z,.2,1,.9,.2).put('box',c,x+.5,y+.4,z,.2,1,.9,-.1).put('box','c6c4b8',x,y+1.02,z,1.9,.2,1.5,.25,.06,.10)},
 goat(k,H,x,z,a,c='e9dfcc'){const y=H(x,z),C=Math.cos(a),Sn=Math.sin(a),at=(u,v)=>[x+u*C+v*Sn,z-u*Sn+v*C],b=(s,u,yy,v,w,h,d,cc,rz=0)=>{const[p,q]=at(u,v);k.put(s,cc,p,y+yy,q,w,h,d,a,0,rz)};b('box',0,.52,0,.75,.36,.32,c);for(const i of[-.27,.27])for(const j of[-.1,.1])b('box',i,.18,j,.08,.4,.08,'3a3028');b('box',.46,.82,0,.30,.22,.18,c,-.3);b('box',.34,.68,0,.2,.34,.2,c,-.4);b('box',.52,.64,0,.06,.2,.06,c);for(const j of[-.08,.08]){b('box',.36,1.06,j,.06,.34,.05,'6b5a45',.5);b('box',.20,1.24,j*1.8,.26,.06,.05,'6b5a45',.5)}},
 light(k,H,x,z){const y=H(x,z);k.put('cyl','f4f2ea',x,y+1,z,.62,2.2,.62).put('cyl','22262a',x,y+2.2,z,.5,.4,.5,0,0,0,0).put('ball','ffe9a0',x,y+2.22,z,.36,.36,.36,0,0,0,1).put('cone','b3262e',x,y+2.6,z,.75,.4,.75);house(k,x+1.4,y,z,0,'f4f2ea',1.5,.7,.8)},
 chapel(k,H,x,z){house(k,x,H(x,z)-.05,z,.5,'fbfaf4',.7,.32,.4,'8b8f94')},
 camp(k,H,x,z){const y=H(x,z);k.put('roof','e08a2e',x,y,z,1.5,.85,1.3,.6,0,0,.55).put('box','f0c22c',x+1.5,y+.8,z-.6,.36,1.9,.06,.3,.18).put('box','f3f1ea',x+1.95,y+.75,z-.4,.34,1.8,.06,.3,.2).put('ball','ff9a3c',x-1.2,y+.14,z+1.1,.3,.35,.3,0,0,0,1)},
 plane(k,H,x,z){const y=H(x,z)+.3,c='d9cfae';k.put('box',c,x,y+.25,z,.34,.4,2.6,.5,.28).put('box',c,x+.32,y+.02,z+.62,3.6,.06,.62,.5,.28).put('box',c,x+.2,y+.78,z+.42,3.6,.06,.62,.5,.28);k.put('box','8a7a55',x-.65,y+1.0,z-1.1,.06,.6,.5,.5,.28).put('box',c,x-.6,y+.8,z-1.0,1.2,.05,.4,.5,.28);for(const s of[-1.4,-.5,.5,1.4])k.bar([x+.32+s*.88,y,z+.62-s*.48],[x+.2+s*.88,y+.78,z+.42-s*.48],.02,'6b5a35')},
 castle(k,H,x,z){const c=['8d8472','9a917e','7f7766'],r=rng(5);let y=H(x,z);for(const[u,v,w,h,d]of[[-2,0,.9,2.4,.9],[-1,.1,1.4,1.3,.3],[.1,0,.9,1.9,.3],[1.1,-.2,.3,1.5,1.6],[1.6,.6,.9,2.7,.9],[0,1.3,2.2,.9,.3],[-1.6,1,.3,1.1,1.3],[2.6,0,.4,1.2,1.3]]){k.put('box',c[Math.floor(r()*3)],x+u,y+h/2-.3,z+v,w,h+.6,d);for(let i=0;i<3;i++)k.put('box',c[i],x+u+(r()-.5)*w*.7,y+h+.12,z+v+(r()-.5)*d*.5,.24,.3,.22)}},
 spikes(k,x,z){const c='6f7468',r=rng(8);for(const[u,v,w,h]of[[0,0,3.6,5.2],[1.2,-.5,2.4,3.6],[-1.2,.4,2.2,2.6]])k.put('cone',c,x+u,h/2-.4,z+v,w,h,w*.8,r()*3).put('cone','8a8f7e',x+u+.1,h*.62,z+v,w*.52,h*.62,w*.42,r()*3);k.put('cone','7a7f72',x+4.4,1,z-2.6,2.2,2.6,1.6,1);for(let i=0;i<5;i++)k.put('ball','a9a596',x-.5+i*.22,2.9-i*.1,z+.9,.28,.3,.28)},
 city(k,H,x,z,inside){const r=rng(11),c=['8b9299','a7a19a','b98d6c','9aa6b0','c2b8a6','6f7a85','a8694f'];for(let i=-7;i<=7;i++)for(let j=-34;j<=20;j++){const px=x+i*1.35+j*-.55,pz=z+j*1.35;if(!inside(px,pz)||r()<.10)continue;const mid=Math.exp(-(((j+8)/8)**2)),dn=Math.exp(-(((j-15)/5)**2)),h=.8+r()*1.3+(mid*5+dn*6)*r()*r()*1.3,w=.75+r()*.35,y=H(px,pz),cc=c[Math.floor(r()*7)];k.put('box',cc,px,y+h/2-.2,pz,w,h+.4,w,-.38);if(h>3&&r()<.6)k.put('box',cc,px,y+h+.3,pz,w*.6,.8,w*.6,-.38);for(let q=.5;q<h-.3;q+=.55)if(r()<.55)k.put('box','ffdf9a',px+(r()-.5)*.1,y+q,pz,w*1.012,.16,w*1.012,-.38,0,0,r()<.6?1:.25)}
   const ex=x+4.2,ez=z-9,y=H(ex,ez);for(const[w,h,o]of[[1.7,4,0],[1.25,3,4],[.9,2,7],[.4,1,9]])k.put('box','b8b2a6',ex,y+o+h/2,ez,w,h,w,-.38);k.put('cone4','c9c4b8',ex,y+11,ez,.3,2.4,.3)},
 bridge(k,a,b){const c='a98d6d',n=26,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),an=-Math.atan2(dz,dx),at=(t,o=0)=>[a[0]+dx*t+dz/L*o,a[1]+dz*t-dx/L*o];k.bar([a[0],1.25,a[1]],[b[0],1.25,b[1]],.1,'6f6a62','box',0,.55);
   for(const t of[.28,.72]){const[x,z]=at(t);for(const o of[-.75,0,.75]){const[p,q]=at(t,o);k.put('box',c,p,1.9,q,.55,4.6,.36,an)}k.put('box',c,x,4.1,z,.62,.7,1.9,an)}
   const y=t=>t<.28?1.4+(t/.28)**1.5*3:t>.72?1.4+((1-t)/.28)**1.5*3:1.7+((t-.5)/.22)**2*2.7;for(const o of[-.55,.55])for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,[p,q]=at(t,o),[r,s]=at(u,o);k.bar([p,y(t),q],[r,y(u),s],.035,'3c3a36').bar([p,1.3,q],[p,y(t),q],.012,'3c3a36')}},
 opera(k,x,z){const c='f6f3ea';k.put('box','c9a37c',x,.2,z,4.2,.8,2.4,.3);for(const[o,q,s]of[[-1.2,-.4,1],[-.35,-.4,1.25],[.6,-.4,1.5],[-.8,.6,.75],[.05,.6,.95],[.9,.6,1.1]]){const p=[x+o+s*.55,.6,z+q],a=[x+o-s*.45,.6,z+q-.42*s],b=[x+o-s*.45,.6,z+q+.42*s],t=[x+o+s*.35,.6+1.35*s,z+q];k.quad(c,a,p,t,t).quad(c,t,p,a,a).quad('e6e1d2',b,t,p,p).quad('e6e1d2',p,t,b,b).quad('7d8a94',a,t,b,b).quad('7d8a94',b,t,a,a)}},
 pines(k,H,x,z){const r=rng(3);for(let i=0;i<40;i++){const a=r()*6.3,q=2+r()*7,u=x+Math.cos(a)*q,v=z+Math.sin(a)*q,y=H(u,v);if(y>.1&&y<1.6)k.put('cone','3f6b4a',u,y+.7,v,.8,1.6,.8)}}};
/* a whale's tail, hinged at the water */
export function fluke(mat){const k=new Kit(),c='2f3a44';k.bar([0,-1.2,0],[0,1.2,0],.2,c,'cyl',0,.34);for(const s of[-1,1])for(const f of[1,-1]){const a=[0,1.0,0],b=[s*.9,1.95,.1],d=[s*1.9,1.85,.25],e=[s*.8,1.35,.05];f>0?k.quad(c,a,e,d,b):k.quad('55626c',b,d,e,a)}const m=new T.Mesh(k.geo(),mat);m.castShadow=true;return m}

/* the workshop the apps live in: a whitewashed stone shed, red doors open, lamp on inside. Doors face +z */
// open=false: doors shut across the lit doorway (the apps shed is closed, see APPS_OPEN in src/site.ts)
export function workshop(mat,open=true){const k=new Kit(),r=rng(21),W='ece6d6',S='4a5058';
  k.put('box',W,0,1.0,0,5.2,2.6,3.4).put('roof',S,0,2.3,0,5.6,1.45,3.95).put('box','3e434a',0,2.3,1.96,5.6,.06,.08);
  for(const x of[-2.6,2.6])for(let y=.1;y<2.2;y+=.42)k.put('box',r()<.5?'d8d1bf':'c9c2b0',x+(x<0?-.02:.02),y+.18,1.71,.5,.34,.05);
  k.put('box','b8803e',0,.95,1.705,2.3,1.9,.01,0,0,0,.75).put('box','f7d28a',0,1.35,1.708,1.9,1.0,.01,0,0,0,1).put('ball','fff6dd',0,1.78,1.73,.16,.16,.16,0,0,0,1).bar([0,1.86,1.73],[0,2.0,1.73],.01,'1c1e20').put('box','4b3a2a',0,2.05,1.72,2.5,.18,.06);
  for(const[h,s]of[[-1.15,-1],[1.15,1]]){if(!open){k.put('box','b3262e',s*.58,.95,1.80,1.16,1.9,.07).put('box','8f1d24',s*.06,1.0,1.84,.05,.16,.02);continue}const dx=s*.36,dz=.93,ry=Math.atan2(-dz,dx);k.put('box','b3262e',h+dx*.58,.95,1.72+dz*.58,1.16,1.9,.07,ry)}
  for(const[x,y,w,h]of[[0,.62,1.7,.09],[-.78,.3,.08,.6],[.78,.3,.08,.6],[-.45,.82,.34,.32],[.4,.78,.5,.24],[0,1.25,1.5,.05],[-.55,1.42,.06,.3],[-.25,1.4,.05,.26],[.1,1.44,.07,.34],[.5,1.4,.12,.26]])k.put('box','33261a',x,y,1.715,w,h,.012);
  for(const x of[-1.9,1.9])k.put('box','f9dc9a',x,1.35,1.71,.5,.55,.02,0,0,0,1).put('box',W,x,1.05,1.75,.64,.07,.1);
  k.put('box','f9dc9a',2.61,1.5,0,.02,.6,.5,0,0,0,1).put('box','d9d2c0',1.5,3.1,-.4,.42,1,.42).put('box','8a8478',1.5,3.62,-.4,.5,.06,.5);
  k.put('box','e9e2d0',0,2.55,1.74,1.7,.48,.05).put('box','c8202c',3.35,.6,2.2,.48,1.2,.36).put('box','2a2e32',3.35,1.02,2.39,.3,.22,.02).put('ball','fff1cc',3.35,1.35,2.2,.34,.34,.34,0,0,0,1);
  k.bar([3.15,.95,2.36],[3.0,.2,2.7],.03,'1c1e20');
  const m=new T.Mesh(k.geo(),mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}
/* an Irish pillar box, green, facing +z */
export function postbox(mat){const k=new Kit(),G='1e6b40',g='175633';
  k.put('drum','2a2e32',0,.06,0,.78,.12,.78).put('drum',G,0,.7,0,.64,1.22,.64).put('drum',g,0,1.33,0,.74,.08,.74).put('orb',G,0,1.37,0,.66,.42,.66).put('ball',g,0,1.6,0,.12,.1,.12);
  k.put('box','111416',0,1.12,.315,.34,.05,.04).put('box',g,0,1.17,.32,.42,.04,.05).put('box','ece5d2',0,.9,.322,.26,.18,.02).put('box',g,0,.55,.322,.34,.42,.02);
  const m=new T.Mesh(k.geo(),mat);m.castShadow=true;m.frustumCulled=false;return m}
