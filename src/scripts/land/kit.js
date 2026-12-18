// Small modelling kit: everything in the landscape is made of a few primitive shapes with a colour per face.
import * as T from 'three';
export const D=Math.PI/180,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const rgb=h=>{const n=parseInt(h,16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const flat=g=>(g.index?g.toNonIndexed():g).attributes.position.array;
const roof=new Float32Array([-.5,0,.5,.5,0,.5,.5,1,0,-.5,0,.5,.5,1,0,-.5,1,0,.5,0,-.5,-.5,0,-.5,-.5,1,0,.5,0,-.5,-.5,1,0,.5,1,0,.5,0,.5,.5,0,-.5,.5,1,0,-.5,0,-.5,-.5,0,.5,-.5,1,0]);
export const S={box:flat(new T.BoxGeometry(1,1,1)),cone:flat(new T.ConeGeometry(.5,1,6)),cone4:flat(new T.ConeGeometry(.5,1,4)),cyl:flat(new T.CylinderGeometry(.5,.5,1,8)),drum:flat(new T.CylinderGeometry(.5,.5,1,18)),ico:flat(new T.IcosahedronGeometry(.5,0)),ball:flat(new T.IcosahedronGeometry(.5,1)),orb:flat(new T.IcosahedronGeometry(.5,2)),roof,tyre:flat(new T.TorusGeometry(1,.2,8,28)),rim:flat(new T.TorusGeometry(1,.06,6,28))};
const M=new T.Matrix4(),Qn=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),Z=new T.Vector3(),V=new T.Vector3(),UP=new T.Vector3(0,1,0);
export class Kit{constructor(){this.p=[];this.c=[];this.g=[]}
  raw(a,m,c,glow=0,vary=0,r){for(let i=0;i<a.length;i+=9){const k=vary?1+(r()-.5)*vary:1;for(let j=0;j<9;j+=3){V.set(a[i+j],a[i+j+1],a[i+j+2]).applyMatrix4(m);this.p.push(V.x,V.y,V.z);this.c.push(c[0]*k,c[1]*k,c[2]*k);this.g.push(glow)}}return this}
  put(s,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,glow=0){E.set(rx,ry,rz,'YXZ');M.compose(P.set(x,y,z),Qn.setFromEuler(E),Z.set(w,h,d));return this.raw(S[s],M,typeof c=='string'?rgb(c):c,glow)}
  bar(a,b,r,c,s='cyl',glow=0,r2=r){const u=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=u.length();Qn.setFromUnitVectors(UP,u.normalize());M.compose(P.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),Qn,Z.set(r*2,l,r2*2));return this.raw(S[s],M,rgb(c),glow)}
  tri(c,...v){for(const q of v)this.p.push(...q),this.c.push(...(typeof c=='string'?rgb(c):c)),this.g.push(0);return this}
  quad(c,a,b,d,e){return this.tri(c,a,b,d,a,d,e)}
  add(k,m){for(let i=0;i<k.p.length;i+=3){V.set(k.p[i],k.p[i+1],k.p[i+2]).applyMatrix4(m);this.p.push(V.x,V.y,V.z)}for(const x of k.c)this.c.push(x);for(const x of k.g)this.g.push(x);return this}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('glow',new T.Float32BufferAttribute(this.g,1));g.computeVertexNormals();g.computeBoundingSphere();return g}}
