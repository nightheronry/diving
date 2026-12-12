const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./pool-CH1glMD5.js","./engine-CbI6ogFA.js","./geometry-Cy-n9QOV.js","./textiles-C-hr_vtY.js"])))=>i.map(i=>d[i]);
import{W as Ln}from"./engine-CbI6ogFA.js";import{D as An,E as qn,F as Tn,G as Fn,H as Dn,I as En,J as Rn,K as Nn,L as In,M as Un,N as Bn,O as Vn,P as jn,Q as Wn,R as mt,S as _n,T as On,U as Gn,V as Ye,X as Ke,Y as Xt,Z as Hn,_ as Xn,W as vt,$ as Yn,a0 as Kn}from"./pool-CH1glMD5.js";import{b as $n,a as Zn,c as Qn,d as Jn,e as eo,f as to}from"./debris-COVX0qHJ.js";import{b as no,a as oo,c as io,d as ao,e as ro,g as so}from"./wing-BheSrwPt.js";import{f as R,cy as tt,cg as co,h as We,ap as lo,C as Pt,au as Fe,x as Yt,z as we,c6 as Kt,q as $t,cb as ho,S as uo,J as fo,ac as Zt,cz as po,cA as mo,cB as Qt,i as Jt,cC as vo,a as kt,H as go,g as en,u as tn,k as xe,j as xo,b$ as yo,ag as Qe,aQ as nn,aa as gt,a9 as At,bA as on,bD as an,cD as rn,V as ae,M as se,F as qt,P as St,al as sn,D as Je,cE as wo,cF as bo,cG as Mo,cf as zo,cH as Po,cI as ko,aq as So,O as Co,o as cn,K as Lo,a8 as Ao,L as qo}from"./geometry-Cy-n9QOV.js";import"./textiles-C-hr_vtY.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))a(o);new MutationObserver(o=>{for(const r of o)if(r.type==="childList")for(const i of r.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&a(i)}).observe(document,{childList:!0,subtree:!0});function n(o){const r={};return o.integrity&&(r.integrity=o.integrity),o.referrerPolicy&&(r.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?r.credentials="include":o.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function a(o){if(o.ep)return;o.ep=!0;const r=n(o);fetch(o.href,r)}})();const To="modulepreload",Fo=function(e,t){return new URL(e,t).href},Tt={},Do=function(t,n,a){let o=Promise.resolve();if(n&&n.length>0){let l=function(u){return Promise.all(u.map(s=>Promise.resolve(s).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};const i=document.getElementsByTagName("link"),h=document.querySelector("meta[property=csp-nonce]"),c=h?.nonce||h?.getAttribute("nonce");o=l(n.map(u=>{if(u=Fo(u,a),u in Tt)return;Tt[u]=!0;const s=u.endsWith(".css"),d=s?'[rel="stylesheet"]':"";if(a)for(let p=i.length-1;p>=0;p--){const x=i[p];if(x.href===u&&(!s||x.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${u}"]${d}`))return;const f=document.createElement("link");if(f.rel=s?"stylesheet":To,s||(f.as="script"),f.crossOrigin="",f.href=u,c&&f.setAttribute("nonce",c),document.head.appendChild(f),s)return new Promise((p,x)=>{f.addEventListener("load",p),f.addEventListener("error",()=>x(new Error(`Unable to preload CSS for ${u}`)))})}))}function r(i){const h=new Event("vite:preloadError",{cancelable:!0});if(h.payload=i,window.dispatchEvent(h),!h.defaultPrevented)throw i}return o.then(i=>{for(const h of i||[])h.status==="rejected"&&r(h.reason);return t().catch(r)})},ln=new R(-.873,.29,-.405).normalize(),Eo={x:-3.18,y:1.58,z:15.28,yaw:.412,pitch:-.089};function Ro(){const e=new tt,t=Wn(),n={shell:Vn,basin:Bn,roof:Un,gallery:In,services:Nn,squat:Rn,poolProps:En,annex:Dn,north:Fn,foyer:ro,lockers:ao,showers:io,infirmary:oo,filtration:no,rubble:Tn,drifts:eo,overflow:Jn,wreckage:Qn,abandon:Zn,leftovers:$n,marks:qn,yard:An};for(const[a,o]of Object.entries(n)){const r=new co;r.name=a,o(r,t),a==="north"&&so(r,t),a==="yard"&&(jn(r,t),to(r,t)),e.add(r)}return e.updateMatrixWorld(!0),{scene:e,blockers:t.blockers}}const Ft=4096,Ie=2,at=(e,t,n)=>new R().fromBufferAttribute(e,t).applyMatrix4(n);function No(e,t){const n=[];e.traverse(i=>{const h=i.userData;if(!h.chart)return;const c=i.geometry.attributes.position;h.charts=[];for(let l=0;l<6;l++){if(Array.isArray(h.chart)&&!h.chart.includes(l))continue;const u=at(c,l*4,i.matrixWorld);let s=at(c,l*4+1,i.matrixWorld).sub(u),d=at(c,l*4+2,i.matrixWorld).sub(u);const f=u.clone().addScaledVector(s,.5).addScaledVector(d,.5),p=s.length(),x=d.length();if(p*x<.025||p<.045||x<.045||f.x<-14.87||f.x>10.59||f.z>17.85||f.z<-31.92)continue;const b=new R().crossVectors(d,s).normalize(),y=h.density??(h.wet?32:b.y<-.9||f.y>4.5?14:h.pillar?26:21);if(x>p){u.add(d);const P=s;s=d.negate(),d=P}const m=Math.max(2,Math.ceil(s.length()*y)),g=Math.max(2,Math.ceil(d.length()*y)),k={origin:u,u:s,v:d,w:m,h:g,normal:b};h.charts[l]=k,n.push(k)}});for(const[i,{x:h,z:c,width:l,length:u,density:s}]of mt.entries())n.push({court:i,origin:new R(h,-1.5,c),normal:new R(0,1,0),u:new R(0,0,u),v:new R(-l,0,0),w:Math.ceil(u*s),h:Math.ceil(l*s)});if(t){const i=new Map(t.charts);let h=0;for(const s of n){const d=[...s.origin,...s.u,...s.v].map(p=>Math.round(Math.fround(p)*1e4)).join(","),f=i.get(d);if(!f){s.missing=!0,h++;continue}[s.x,s.y,s.w,s.h]=f}const{width:c,height:l,signature:u}=t;return{charts:n,width:c,height:l,signature:u,missing:h}}let a=0,o=0,r=0;for(const i of n.sort((h,c)=>c.h-h.h||c.w-h.w))a+i.w+2*Ie>Ft&&(a=0,o=r),i.x=a+Ie,i.y=o+Ie,a+=i.w+2*Ie,r=Math.max(r,o+i.h+2*Ie);return{charts:n,width:Ft,height:Math.ceil(r/4)*4}}function Io(e,t){const n=new R().setFromMatrixPosition(e.matrixWorld),a=new R(0,0,1).transformDirection(e.matrixWorld),o=new R;for(const r of t.charts){if(r.normal.dot(a)<.999||(o.subVectors(n,r.origin),Math.abs(o.dot(r.normal))>.011))continue;const i=o.dot(r.u)/r.u.lengthSq(),h=o.dot(r.v)/r.v.lengthSq();if(i>=0&&i<=1&&h>=0&&h<=1)return r}return null}function Uo(e,t){let n=0,a=0;for(const g of e.list){const k=g.geometry;n+=k.attributes.position.count,a+=k.index?.count??k.attributes.position.count}const o=new We,r=new Float32Array(n*3),i=new Float32Array(n*3),h=new Float32Array(n*3),c=new Float32Array(n*2),l=new Float32Array(n*3),u=n>=65535?new Uint32Array(a):new Uint16Array(a),s=new lo,d=new R,f=new R,p=new R,x=new Pt;let b=0,y=0;const m=[];for(const g of e.list){const k=g.userData.renderSector??e.sector;m.at(-1)?.sector!==k&&m.push({sector:k,start:y,end:y});const P=g.geometry,q=g.userData,L=g.material,M=P.attributes,C=M.position.count;M.normal||P.computeVertexNormals();const E=L.userData.size,T=q.uvOffset?.[0]??0,D=q.uvOffset?.[1]??0,I=L.name.startsWith("graf")||q.decal?Io(g,t):null;s.getNormalMatrix(g.matrixWorld);for(let z=0;z<C;z++){const S=b+z;d.fromBufferAttribute(M.position,z).applyMatrix4(g.matrixWorld).toArray(r,S*3),f.fromBufferAttribute(M.normal,z).applyNormalMatrix(s),f.lengthSq()<.5&&f.set(0,1,0),f.toArray(i,S*3),M.color?x.fromBufferAttribute(M.color,z).multiply(L.color).toArray(h,S*3):L.color.toArray(h,S*3),c[S*2]=((M.uv?.getX(z)??0)+T)/E,c[S*2+1]=((M.uv?.getY(z)??0)+D)/E;const F=q.charts?.[Math.floor(z/4)]??I;if(F&&!F.missing){p.subVectors(d,F.origin);const U=Math.max(0,Math.min(1,p.dot(F.u)/F.u.lengthSq())),N=Math.max(0,Math.min(1,p.dot(F.v)/F.v.lengthSq()));l[S*3]=(F.x+F.w*U)/t.width,l[S*3+1]=(F.y+F.h*N)/t.height}else l[S*3]=-1;l[S*3+2]=q.coating||0}const W=g.matrixWorld.determinant()<0,w=P.index?.count??C;for(let z=0;z<w;z+=3){u[y++]=b+(P.index?P.index.getX(z):z);const S=z+(W?2:1),F=z+(W?1:2);u[y++]=b+(P.index?P.index.getX(S):S),u[y++]=b+(P.index?P.index.getX(F):F)}m.at(-1).end=y,b+=C}for(const[g,k,P]of[["position",r,3],["normal",i,3],["color",h,3],["uv",c,2],["lightData",l,3]])o.setAttribute(g,new Fe(k,P));return o.setIndex(new Fe(u,1)),o.computeBoundingBox(),o.computeBoundingSphere(),e.optimize&&(e.ranges=_n(o,m)),o}function Bo(e=null,t=!!e){const{scene:n,blockers:a}=Ro(),o=No(n,e),r=new Map,i={},h=new Set(["shell","north","annex","foyer","lockers","showers","infirmary","filtration","yard"]);for(const l of n.children){const u=h.has(l.name)?l.name:"hall";let s=0;l.traverseVisible(d=>{if(!d.isMesh)return;const f=d.material,p=d.userData.sector??u,x=l.name==="yard"&&!d.userData.interior,b=t&&!f.transparent;b&&(d.userData.renderSector=p);const m=[b?"*":p,!!d.userData.coating,f.name,f.userData.map,f.userData.normalMap,f.userData.bump,f.side,f.transparent,f.opacity,f.roughness,f.metalness,f.alphaTest,f.depthWrite,d.renderOrder,!!d.userData.noShadow,!!d.userData.noBake,d.userData.wet||0,x].join("/");r.has(m)||r.set(m,{list:[],material:f,sector:p,optimize:b,finished:!1,order:d.renderOrder,shadow:!d.userData.noShadow&&!f.transparent,bake:!d.userData.noBake&&!f.transparent,wet:d.userData.wet||0,outside:x});const g=r.get(m);g.list.push(d),d.userData.coating&&(g.finished=!0),s+=(d.geometry.index?.count??d.geometry.attributes.position.count)/3}),i[l.name]=s}const c=[];for(const l of r.values()){const u=Uo(l,o);delete l.list,c.push({...l,geometry:u})}return{batches:c,blockers:a,atlas:o,summary:i}}const Ve=-31.5,et=.054,Ge=.065,Dt=[[-29.98,-28.38],[-22.15,-20.45]],Ct=[{alongX:!0,min:-17.9,max:-17.5,from:-14.5,to:5.5,doors:[[-7.5,-5.3]]},{alongX:!1,min:-9.1,max:-8.9,from:Ve,to:-17.9,doors:Dt},{alongX:!1,min:-3.9,max:-3.7,from:Ve,to:-17.9,doors:Dt},{alongX:!0,min:-24.7,max:-24.5,from:-8.9,to:5.5,doors:[[-7.22,-5.58],[2.26,4.11]]}],Vo=Ct.flatMap(({alongX:e,min:t,max:n,from:a,to:o,doors:r})=>{function i(l,u,s=0){const d=(t+n)/2,f=n-t+2*s;return e?{x:(l+u)/2,z:d,width:u-l,depth:f}:{x:d,z:(l+u)/2,width:f,depth:u-l}}const h=[];let c=a;for(const[l,u]of r)h.push(i(c,l),i(l-Ge,l+et,Ge),i(u-et,u+Ge,Ge)),c=u;return[...h,i(c,o)]});function hn(e,t){if(t<e.from||t>e.to)return 0;let n=1/0;for(const[a,o]of e.doors){const r=Math.max(a+et,Math.min(o-et,t))-t;Math.abs(r)<Math.abs(n)&&(n=r)}return n}function un(e,t){let n=-14.5,a=5.5,o=Ve,r=17.5;for(const i of Ct){if(!hn(i,i.alongX?e:t))continue;const h=(i.min+i.max)/2;i.alongX?t>h?o=Math.max(o,i.max):r=Math.min(r,i.min):e>h?n=Math.max(n,i.max):a=Math.min(a,i.min)}return{left:n,right:a,north:o,south:r}}function Et(e,t,n,a){const o={gain:1,dx:n-e,dz:a-t};if(Math.min(t,a)>-17.5)return o;let r=1/0;for(const i of Ct){const h=(i.min+i.max)/2,c=(i.alongX?t:e)-h,l=(i.alongX?a:n)-h;if(c*l>=0)continue;const u=c/(c-l),s=i.alongX?e+(n-e)*u:t+(a-t)*u,d=hn(i,s);if(!d)continue;const f=Math.exp(-1.92*Math.abs(d));if(o.gain*=.22+.78*f,u>=r)continue;r=u;const p=(i.alongX?s+d:h)-e,x=(i.alongX?h:s+d)-t,b=Math.hypot(n-e,a-t)/Math.max(.15,Math.hypot(p,x)),y=.81*(1-f);o.dx=(n-e)*(1-y)+p*b*y,o.dz=(a-t)*(1-y)+x*b*y}return o}const nt=4.62,De=nt/2,dn=-2.645,G={left:-11.5,right:-1.5,north:-12.5,south:12.5},Q={left:-9.1,right:-3.9,start:12.5,end:10.12,run:.34,count:7,height:-1.12},Y={left:3.5,right:5.48,start:8.5,end:15.78,run:.28,count:26,height:nt},ve=(e,t,n)=>e>t&&e<n,fn=e=>Math.max(0,Math.min(1,e));function J(e,t,n,a,o=-1/0,r=1/0){return{x:(e+n)/2,z:(t+a)/2,width:Math.abs(e-n),depth:Math.abs(t-a),minY:o,maxY:r}}const jo=[J(G.left,G.north,G.right,G.north),J(G.left,G.north,G.left,G.south),J(G.right,G.north,G.right,G.south),J(G.left,G.south,Q.left,G.south),J(Q.right,G.south,G.right,G.south),...[Q,Y].flatMap(e=>[J(e.left,e.start,e.left,e.end),J(e.right,e.start,e.right,e.end)]),J(1.13,-17.5,1.3,17.5,4.5),J(Y.left,Y.start,Y.right,Y.start,De),J(Y.left,Y.end,Y.right,Y.end,-1/0,De),J(5.5,Ve,16,-10.5),J(5.5,10.5,16,27),...[[-10.5,-8],[-6,-1],[1,6],[8,10.5]].map(([e,t])=>J(5.5,e,5.8,t)),...Vo];function ot(e,t){return ve(e,G.left,G.right)&&ve(t,G.north,G.south)}function xt(e,t){return ve(e,Y.left,Y.right)&&ve(t,Y.start,Y.end)?Y:ve(e,Q.left,Q.right)&&ve(t,Q.end,Q.start)?Q:null}function He(e,t,n,a=!1){const o=xt(e,t);if(o){const r=Math.abs(t-o.start)/o.run,i=a?Math.ceil(r):r+.5*Math.min(1,r,o.count-r);return o.height*Math.min(1,i/o.count)}return ot(e,t)?Q.height-1.6*fn((5.5-t)/12):n>De?nt:0}function Wo(e,t,n,a,o){const r=ve(e.x,Y.left,Y.right)?Y:ve(e.x,Q.left,Q.right)?Q:null;if(!r||!t)return n;const i=(e.z-r.start)*Math.sign(r.height),h=(r.end-e.z)*Math.sign(r.height);if(r===Y&&(i<0&&e.y>De||h<0&&e.y<De))return n;const c=fn(1+Math.min(i,h)/.45)*Math.abs(t),l=(a?3.04:2.12)*(t>0?1:1.1)*(1-.34*o);return n+c*(r.run*l-n)}const ie=.255,Xe=1.41,oe=(e,t,n)=>Math.max(t,Math.min(n,e)),te=(e,t,n,a)=>t+(e-t)*Math.exp(-n*a),{hypot:rt,sin:V,cos:Ae,abs:re,PI:_o}=Math;function Oo({x:e,z:t,width:n,depth:a,rotationY:o=0,minY:r=-.2,maxY:i=3.9}){const h=Ae(o),c=V(o),l=n*.5,u=a*.5;return{x:e,z:t,w:l,d:u,c:h,s:c,minY:r,maxY:i,extentX:re(h)*l+re(c)*u+ie,extentZ:re(c)*l+re(h)*u+ie}}function Rt(e){const t=e.y>De,n=!t&&re(e.z)<10.5;e.x=oe(e.x,(t?1.13:-14.5)+ie,(n?10.3:5.5)-ie),e.z=oe(e.z,(t?-17.5:Ve)+ie,17.5-ie)}function st(e,t){for(let n=0;n<12;n++){Rt(e);let a=!1;for(const o of t){if(e.y<o.minY||e.y>o.maxY)continue;const r=e.x-o.x,i=e.z-o.z;if(re(r)>=o.extentX||re(i)>=o.extentZ)continue;const h=o.c*r-o.s*i,c=o.s*r+o.c*i;let l=h-oe(h,-o.w,o.w),u=c-oe(c,-o.d,o.d);const s=l*l+u*u;if(!(s>=ie*ie-1e-10)){if(s>1e-14){const d=ie/Math.sqrt(s)-1;l*=d,u*=d}else o.w-re(h)<o.d-re(c)?l=(h<0?-1:1)*(o.w+ie)-h:u=(c<0?-1:1)*(o.d+ie)-c;e.x+=o.c*l+o.s*u,e.z+=o.c*u-o.s*l,a=!0}}if(!a)break}Rt(e)}class Go{constructor(t,n,a){this.boxes=[...t,...jo].map(Oo),this.spawn={x:-3.78,y:1.58,z:15.86,yaw:0,pitch:0,...n},this.onStep=a,this.position={},this.eye={},this.amount=1,this.reset()}reset(){this.teleport({...this.spawn,y:0})}teleport({x:t,z:n,y:a=0,pitch:o=this.pitch,yaw:r=this.yaw}){const i=this.position;Object.assign(i,{x:t,y:He(t,n,a),z:n}),st(i,this.boxes),i.y=this.lensFloor=He(i.x,i.z,i.y),this.pitch=this.targetPitch=oe(o,-Xe,Xe),this.yaw=this.targetYaw=r,this.vx=this.vz=this.speed=this.crouch=this.time=0,this.roll=this.nod=this.weight=this.incline=0,this.exertion=this.breathPhase=0,this.stride=.47,this.heelAge=1}stop(){this.vx=this.vz=0,this.targetYaw=this.yaw,this.targetPitch=this.pitch}look(t,n){this.targetYaw-=t,this.targetPitch=oe(this.targetPitch-n,-Xe,Xe)}advance(t,n){const a=Math.min(t,.25),o=Math.ceil(a*120);for(let r=0;r<o;r++)this.integrate(a/o,n)}integrate(t,{forward:n,right:a,turn:o,tilt:r,quick:i,low:h}){this.time+=t,this.look(o*1.82*t,r*1.34*t);const c=this.yaw;this.yaw=te(this.yaw,this.targetYaw,65,t),this.pitch=te(this.pitch,this.targetPitch,65,t),this.crouch=te(this.crouch,h?1:0,10,t);const l=V(this.yaw),u=Ae(this.yaw),s=this.position,d=s.x,f=s.y,p=s.z,x=(i?2.67:1.48)*(1-this.crouch)+this.crouch*.78,b=rt(n,a),y=-n*u-a*l,m=Wo(s,y/(b||1),x,i,this.crouch)/Math.max(1,b),g=(a*u-n*l)*m,k=y*m,P=a||n?10.4:13;this.vx=te(this.vx,g,P,t),this.vz=te(this.vz,k,P,t),s.x+=this.vx*t,s.z+=this.vz*t,st(s,this.boxes),s.y=He(s.x,s.z,f),this.lensFloor=te(this.lensFloor,s.y,23,t),this.incline=te(this.incline,oe((s.y-f)/t,-.62,.62),6,t),this.vx=(s.x-d)/t,this.vz=(s.z-p)/t;const q=rt(this.vx,this.vz),L=-this.vx*l-this.vz*u,M=this.vx*u-this.vz*l;this.speed=te(this.speed,q,14,t);const C=Math.min(1,.27*q+1.3*Math.max(0,this.incline));this.exertion=te(this.exertion,C,C>this.exertion?.44:.135,t),this.breathPhase+=t*(1.39+1.07*this.exertion),this.weight=te(this.weight,L,8,t),this.nod=te(this.nod,oe((this.weight-L)*.014,-.024,.024),12,t);const E=(this.yaw-c)/t,T=oe(.006*E-.009*M,-.028,.028);this.roll=te(this.roll,T,9.5,t),this.heelAge+=t;const D=Math.floor(this.stride),I=(.48+.17*q)*(1-.14*this.crouch),W=1+.035*V(1.717*D)+.019*V(2.897*D)+.02*V(.566*D),w=xt(d,p),z=xt(s.x,s.z),S=w||z;let F=q*t/(I*W),U=F,N=1;if(S){const O=rt((s.z-p)/S.run,(s.x-d)/I);if(w&&(F=O),z&&(U=O),w!==z&&s.z!==p){const X=re(p-S.start)<re(p-S.end)?S.start:S.end;N=oe((X-p)/(s.z-p),0,1)}}const _=D+1-this.stride;if(this.stride+=N*F+(1-N)*U,Math.floor(this.stride)!==D){const O=D%2?1:-1,X=oe(_<=N*F?_/F:N+(_-N*F)/U,0,1);this.heelAge=t*(1-X);const ce=d+(s.x-d)*X+O*u*.104,Le=p+(s.z-p)*X-O*l*.104;this.onStep(ce,Le,q,O,this.crouch,He(ce,Le,s.y,!0))}}pose(t){const n=this.time,a=this.speed,o=this.amount,r=this.stride*_o,i=1+.062*V(.77*this.stride+1)+.037*V(2.03*this.stride),h=o*i*Math.min(1,a*1.6)*(.49+.34*a)*(1-.45*this.crouch),c=.9+.18*V(.91*Math.floor(this.stride)+1.47),l=c*V(this.heelAge*(41+4*c))*Math.exp(-this.heelAge*19),u=h*(.021*V(r+.36)+.0027*V(3*r)),s=h*(-.021*Ae(2*r-.65)-.005*l+.003*V(r)),d=this.breathPhase+.19*V(.93*n),f=(V(d)+.29*V(2*d+.35*V(.81*n)))*(1+.31*this.exertion),p=V(.49*n+.71*V(.235*n))*V(1.32*n),x=o*this.crouch*.047,b=this.crouch*this.crouch*(3-2*this.crouch);this.eye.y=this.position.y,this.eye.x=this.position.x+Ae(this.yaw)*u-V(this.yaw)*x,this.eye.z=this.position.z-V(this.yaw)*u-Ae(this.yaw)*x,st(this.eye,this.boxes),t.position.set(this.eye.x,this.lensFloor+this.spawn.y-.57*b+s+.0048*o*f,this.eye.z),t.rotation.set(this.pitch+o*(this.nod+.047*this.incline+.00145*f+31e-5*V(8.7*n))+h*(.0042*V(2*r-.21)-.0052*l+.0016*V(r)),this.yaw+o*(.0011*V(1.17*n)+26e-5*V(6.7*n)+.0013*p)+h*(.0054*V(r-.68)+.0019*V(2*r)),o*(this.roll+.0019*V(1.04*n)-.0011*p)+h*(.0118*V(r-.26)+.0025*Ae(2*r)),"YXZ")}}const B=24e3,yt=3.15,pn=1.25,{sin:K,cos:wt,exp:ke,max:Pe,min:ne,PI:fe}=Math,Se=2*fe,Me=e=>new Float32Array(Math.ceil(B*e));function Ue(e){return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)/4294967296)}function Ee(e,t){let n=0;for(let o=0;o<e.length;o++)n+=e[o]*e[o];const a=t/Math.sqrt(n||1);for(let o=0;o<e.length;o++)e[o]*=a;return e}function bt(e,t){const n=Math.floor(B*(7.2+e()*2.7)),a=B/4,o=new Float32Array(n);let r=0,i=0,h=0,c=0,l=0,u=0;for(let s=0;s<n+a;s++){const d=2*e()-1;r+=.008*(d-r),i+=.033*(d-i),h+=.165*(d-h),c+=.56*(d-c),l+=26e-5*(e()-.5-l),u+=.0031*(e()-.5-u);const f=1+36*l,p=t?(.86*(h-i)+(.25+4.1*u)*(c-h))*f:(i-r+.12*(h-i))*f;if(s<n)o[s]=p;else{const x=(s-n)/a;o[s-n]=x*o[s-n]+(1-x)*p}}return Ee(o,.1*Math.sqrt(n))}function Ho(e){const t=bt(e,!0),n=t.length,a=new Float32Array(n);for(const[o,r,i]of[[109,36,1],[184,15,.55],[378,23,.36],[713,48,.12]]){const h=ke(-fe*r/B),c=2*h*wt(Se*o/B),l=h*h;let u=0,s=0;for(let d=-B/3;d<n;d++){const f=t[d<0?d+n:d]-t[d<2?d+n-2:d-2],p=c*u-l*s+(1-h)*f;d>=0&&(a[d]+=i*p),s=u,u=p}}return Ee(a,.1*Math.sqrt(n))}function Xo(e,t,n,a=!1){const o=a?pn:yt,r=new Float32Array(Math.ceil(e*o)),i=o/yt;let h=0,c=0,l=0;for(let s=Math.floor(.026*e*i);s<r.length;s++){const d=s/(e*i)-.026,f=2*t()-1;h+=ne(.9,5e3/e)*(f-h),c+=ne(.9,19e3/e)*(f-c),l+=ne(.9,460/e)*(f-l);const p=(h-l)*ke(-2.38*d),x=(c-h)*.49*ke(-4.53*d)+(f-c)*.135*ke(-7.9*d);r[s]=ne(1,d*21)*(p+x)}const u=[.0087,.0251,.0318,.0395,.0468,.0558,.0635,.0729,.087,.108,.123,.147,.185];for(let s=0;s<u.length;s++){const d=i*u[s]+(n?53e-5:-53e-5)*K(s*2.64+.71),f=Math.floor(d*e),p=(s%3===1?-1:1)*(s===5?2.45:1.72-.105*s);for(let x=0;x<13;x++)r[f+x]+=p*ke(-.28*x)}return Ee(r,1)}function H(e,t,n,a,o,r,i=0){const h=Math.floor(B*n),c=ne(e.length,h+Math.round(6*B*o)),l=ke(-1/(o*B)),u=Se*a/B,s=u*i/B,d=K(s),f=wt(s);let p=1,x=0,b=wt(u),y=K(u);for(let m=h;m<c;m++){const g=p,k=b;p=p*b-x*y,x=g*y+x*b,b=b*f-y*d,y=k*d+y*f,e[m]+=r*(x+(t()-.5)*.59),r*=l}}function Yo(e,t,n,a,o=1.48){const r=ne(1,Pe(0,(o-1.18)/1.45)),i=Me(.59),h=.024+.017*e(),c=h+(.036+.041*e())*(1-.63*r),l=c+.019+.05*e(),u=.59+.64*e()+.101*a,s=(.92-.35*u+.31*e())*(1-.37*r),d=.865+e()*.263+a*.023,f=.46+e()*1.21,p=z=>ke(-z/B),x=p(33+12*r),b=p(28+9*r),y=p(18+5*r),m=p(22),g=p(53),k=p(46);let P=u,q=s,L=1,M=1,C=48,E=42,T=0,D=0,I=0,W=0,w=0;for(let z=0;z<i.length;z++){const S=z/B,F=Pe(0,S-h),U=Pe(0,S-c),N=Pe(0,S-l),_=e()*2-1;D+=.045*(_-D),T+=.048*(D-T),I+=.242*(_-I),W+=.74*(_-W),w+=.011*(e()-.5-w),F&&(P*=x,C*=g),U&&(q*=b,E*=k),N&&(L*=y),M*=m;const O=P*ne(1,F*(250+21*a)),X=q*ne(1,U*(128-21*a)),ce=ne(1,N*33)*L,Le=ne(1,S*43)*M,it=K(Se*d*F*(88+C)),he=K(Se*d*U*(122+E)),Pn=(.135*it+1.03*T)*O+(.053*he+.59*T)*X,kn=(.19*D+.028*I)*(O+X),Sn=(.178*I+.057*(W-I))*Pe(0,1+16*w)*(.51*Le+.76*f*ce+.26*X),Cn=(.25*I+.19*W)*(.49*O+.61*X+1.07*ce);i[z]=(Pn+kn)*(.464+t*.054)+.186*Sn+t*.239*Cn}for(let z=0;z<12+91*n;z++){const S=(e()<.52?h:l)+e()**1.25*.158,F=(.004+e()**2.45*.034)*(1-.9*S)*(1-t*.91),U=Math.floor(S*B),N=.922+.055*e();let _=F*1.19,O=0;for(let X=0;X<137;X++)O+=.73*(e()*2-1-O),i[U+X]+=O*_,_*=N}if(e()<.18+.52*n)for(let z=0;z<5;z++)H(i,e,l+e()*.21,1020+e()*2450,.00157,.005+e()*.017);if(e()<.21*(1-n)*(1-t)){const z=Math.floor(l*B),S=Math.floor((.043+.077*e())*B),F=342+401*e();let U=0,N=0;for(let _=0;_<S;_++){const O=_/S;N+=.32*(e()-.5-N),U+=Se*F*(1+.21*K(O*fe)+N+.12*O)/B,i[z+_]+=(.015+.12*N)*K(O*fe)**2*(K(U)+.43*K(U*2.01))}}for(let z=0;z<83*t;z++){const S=(e()<.58?h:l)+e()**1.4*.248,F=(.008+e()**2*.058)*t*(1-S*1.52);H(i,e,S,410+e()**1.6*3090,.0014+e()*.0057,F,6+e()*22)}for(let z=0;z<i.length;z++){const S=i[z]*1.31;i[z]=S/Math.sqrt(1+S*S)}return i}function ct(e,t=1){const n=Me(1.13),a=(125+173*e())*t;let o=0;const r=4+Math.floor(e()*16);for(let i=0;i<r;i++){const h=(.33+e()*.65)*(1-i/r);H(n,e,o,a,.019,h*.18),H(n,e,o,a*2.73,.034,h*.098),H(n,e,o,a*4.48,.069,h*.046),H(n,e,o,a*8.31,.013,h*.056),o+=.002+(.016+.077*i/r)*e()}return n}function Ko(e){const t=Me(1.33),n=.35+.52*e(),a=186+113*e();let o=.027;for(;o<n;){const r=K(fe*o/n),i=r*(.37+.63*e()),h=a*(.986+.032*e()+.036*r);H(t,e,o,h,.021,.097*i),H(t,e,o,h*3.14,.025,.134*i),H(t,e,o,h*6.93,.013,.063*i),H(t,e,o,h*11.6,.004,.048*i),o+=(.051-.039*r)*(.53+.97*e())}for(const r of[0,.018,.029])H(t,e,o+r,a*.69,.035,.097),H(t,e,o+r,a*1.84,.017,.081);return Ee(t,3.62)}function $o(e){const t=Me(2.6),n=1340+500*e(),a=3+Math.floor(e()*4);let o=.01;for(let r=0;r<a;r++){const i=.07+e()*.19,h=Math.floor(o*B),c=Math.floor(i*B),l=n*(.82+.53*e()),u=n*(-.22+.44*e()),s=n*(.05+.42*e()),d=e()>.55?80+e()*185:12,f=13+19*e(),p=.15+e()*.145;let x=0,b=0;for(let y=0;y<c&&h+y<t.length;y++){const m=y/B,g=y/c;b+=.053*(e()-.5-b);const k=K(Se*f*m),P=l+u*g+s*K(g*fe)+g*k*d+b*150;x+=Se*P/B;const q=ne(1,m*42)*(1-g**1.65)*(1-g*.31*k),L=K(x)+.118*K(x*2.004)+b*.69;t[h+y]+=L*p*q}o+=i+.019+e()**3*.32}return t}function Zo(e,t){const n=Me(.51),a=.07+e()*.094,o=(.16+.14*e())*ne(1.09,1.65/t),r=Math.floor(a*B),i=.4+e()*.63;let h=0,c=0,l=0;for(let u=r;u<r+B*o;u++){const s=(u-r)/(B*o),d=2*e()-1;h+=.061*(d-h),c+=.251*(d-c),l+=.0085*(e()-.5-l);const f=K(fe*s)**2*Pe(0,.84+17*l);n[u]=f*i*(.49*h+.22*(c-h))}return n}function Nt(e){const t=Me(1.51),n=2+Math.floor(3*e());let a=.01;for(let o=0;o<n;o++){const r=Math.floor(a*B),i=Math.floor((.087+.257*e())*B);let h=0,c=0,l=0;for(let u=0;u<i&&r+u<t.length;u++){const s=e()-.5;h+=.21*(s-h),c+=.84*(s-c),l+=.007*(e()-.5-l);const d=K(fe*u/i)**2*Pe(0,.61+29*l);t[r+u]+=d*(.08*h+.27*(c-h))}for(let u=0;u<13;u++)H(t,e,a+e()*i/B,890+3400*e(),.0018,.03+.087*e());a+=i/B+.14*e()}return Ee(t,2.93)}function lt(e,t=!1){const n=Me(.51),a=630+720*e();H(n,e,.003,a,.013,.193,13),H(n,e,.011,a*1.84,.008,.076,8);for(let o=0;o<7;o++)H(n,e,.003+.033*e(),2100+3900*e(),.0018,.026);return e()<.47&&H(n,e,.118+.136*e(),a*1.22,.009,.11,12),t&&(H(n,e,.004,473,.034,.052),H(n,e,.008,1473,.018,.075)),n}function Qo(e,t){const n=Me(.158);let a=0,o=0;for(let c=0;c<.056*B;c++){const l=2*e()-1;a+=.105*(l-a),o+=.58*(l-o),n[c]=(.19*a+.047*o)*K(fe*c/(.056*B))**2}const r=.009+e()*.004,i=r+(t?.026:.016)+.005*e(),h=(t?.89:1.15)*(.96+.08*e());for(const[c,l]of[[r,.62],[i,1],[i+.004,.29]])H(n,e,c,465*h,.0045,.164*l),H(n,e,c,1745*h,.0017,.206*l),H(n,e,c,4146*h,.00118,.16*l),H(n,e,c+.0013,246*h,.009,.073*l);return Ee(n,1.24)}const Z=e=>Math.max(0,Math.min(1,e));function Jo(e,t,n){return t<-17.9?.19*Z(1-Math.hypot(e+9.57,t+24.65)/1.86)+.12*Z(1-Math.hypot(e-4.2,t+28.45)/1.27):ot(e,t)?Z((dn-n)/.034):0}function ei(e,t,n,a,o){const r=1.58-.57*o,i=n<-r/2&&ot(e,t),h=e>5.65,c=n<.8&&Math.abs(t)<8&&Math.abs(t-Math.round(t/7)*7)<1,l=i?G:t<-10.5&&n<.8?un(e,t):{left:h&&!c?5.8:-14.5,right:h||c?10.3:5.5,north:h?-10.5:-17.5,south:h?10.5:17.5},u=[];function s(p,x){const b=Math.hypot(r,2*p);if(b>13)return;const y=(i?.255:.18)*r/b*Z((13-b)/4),m=.84*x*(2*p)/b;u.push({delay:(b-r)/343,strength:y,pan:m})}const d=Math.cos(a),f=-Math.sin(a);return(l.left>-14.5||Math.abs(t+1.75)>1.42)&&s(l.left-e,d),s(l.right-e,d),s(l.north-t,f),(!i||e<Q.left||e>Q.right)&&s(l.south-t,f),u}const $=(e,t,n,a=.055)=>e.setTargetAtTime(t,n,a);class ti{constructor(t,n){this.win=t,this.onDrip=n,this.rng=Ue(2097458105),this.shoes=Ue(945392159),this.clothes=Ue(850702833),this.switches=Ue(1923901265),this.north=Ue(452746683),this.ambient=[],this.events=new Set,this.playing=!1}init(){const t=this.win.AudioContext||this.win.webkitAudioContext;if(!t)return!1;const n=this.ctx=new t({latencyHint:"interactive"});this.master=n.createGain(),this.master.gain.value=0;const a=n.createBiquadFilter();a.type="highpass",a.frequency.value=36,this.master.connect(a).connect(n.destination),this.room=n.createGain();const o=(i,h)=>{const c=n.createConvolver(),l=n.createGain(),u=Math.ceil(n.sampleRate*(h?pn:yt)),s=n.createBuffer(2,u,n.sampleRate);for(let d=0;d<2;d++)s.copyToChannel(Xo(n.sampleRate,i,d,h),d);return c.normalize=!1,c.buffer=s,l.gain.value=h?0:.31,this.room.connect(l).connect(c).connect(this.master),l};this.reflections=o(this.rng,!1),this.nearRoom=o(this.north,!0);for(const[i,h,c]of[[-5.8,-20.2,!1],[-16.2,-1.8,!0],[12.4,3.8,!0]]){const l=this.source(bt(this.rng,c),0,0,{loop:!0});this.ambient.push({x:i,z:h,leaves:c,...l})}for(const[i,h,c]of[[-14.86,-24.9,!0],[4.23,-28.35,!1]]){const l=c?bt(this.north,!0):Ho(this.north),u=this.source(l,0,0,{loop:!0});this.ambient.push({x:i,z:h,leaves:c,local:!0,...u})}const r=n.currentTime;return this.nextBird=r+3.2+this.rng()*2.5,this.nextCreak=r+8.2+this.rng()*6,this.nextDrip=r+5.3+this.rng()*4.7,this.nextUpdate=r,this.nextRose=0,!0}source(t,n,a,{loop:o=!1,dry:r=!1,filter:i=!1,early:h=[]}={}){const c=this.ctx,l=c.createBufferSource();l.buffer=c.createBuffer(1,t.length,B),l.buffer.copyToChannel(t,0),l.loop=o;const u=c.createGain();u.gain.value=n;const s=c.createStereoPanner();s.pan.value=a;const d=o||i?c.createBiquadFilter():null;if(d?(d.frequency.value=1400,d.Q.value=-.5,l.connect(d).connect(u)):l.connect(u),u.connect(s),s.connect(this.master),r||u.connect(this.room),h.length){const f=c.createBiquadFilter();f.frequency.value=3950,u.connect(f);for(const p of h){const x=c.createDelay(.04),b=c.createGain(),y=c.createStereoPanner();x.delayTime.value=p.delay,b.gain.value=p.strength,y.pan.value=p.pan,f.connect(x).connect(b).connect(y).connect(this.master),l.addEventListener("ended",()=>y.disconnect(),{once:!0})}}return o||l.addEventListener("ended",()=>{l.disconnect(),u.disconnect(),s.disconnect()},{once:!0}),l.start(),{src:l,gain:u,panner:s,lowpass:d}}resume(){if(!this.playing)try{if(!this.ctx&&!this.init())return;clearTimeout(this.sleep),this.playing=!0,this.ctx.resume().catch(()=>{this.playing=!1}),$(this.master.gain,1.28,this.ctx.currentTime,.052)}catch{this.dispose()}}pause(){this.playing&&(this.playing=!1,$(this.master.gain,0,this.ctx.currentTime,.017),this.sleep=setTimeout(()=>{this.playing||this.ctx?.suspend().catch(()=>{})},140))}dispose(){clearTimeout(this.sleep),this.playing=!1,this.ambient.length=0,this.events.clear(),this.ctx?.close().catch(()=>{}),this.ctx=null}step(t,n,a,o,r,i=0,h=0){if(!this.playing)return;const c=Jo(t,n,i);let l;if(n<-17.5){const f=un(t,n);l=Math.min(t-f.left,f.right-t,n-f.north,f.south-n)}else if(ot(t,n))l=Math.min(t-G.left,G.right-t,G.south-Math.abs(n));else{const f=Math.hypot(t-1.35,n-Math.round(n/3.5)*3.5);l=Math.min(14.5+t,10.3-t,Math.abs(t-5.65),17.5-Math.abs(n),f)}const u=Z(.94-.48*l+.17*this.shoes()),s=(.34+.144*a)*Z(a*2.8)*(1-.34*r)*(1-.08*c),d=ei(t,n,i,h,r);this.source(Yo(this.shoes,c,u,o,a),s,o*.17,{early:d}),this.source(Zo(this.clothes,a),s*.219,-o*.23,{dry:!0})}flashlight(t){this.playing&&this.source(Qo(this.switches,t),.36,.29)}pointSound(t,n,a,o,r){const i=this.source(t,0,0,{filter:!0});Object.assign(i,{x:n,z:a,y:o,level:r}),this.events.add(i),i.src.onended=()=>this.events.delete(i)}dripAt(t,n,a,o,r){this.pointSound(t,n,a,o,r),this.onDrip?.(n,a,o)}northEvents(t,n,a){const o=this.north;this.nextRose||(this.nextRose=a+1.4+o()*2.7,this.nextPipe=a+3.7+o()*4.2,this.nextRustle=a+4.4+o()*3.2),a>=this.nextRose&&(this.dripAt(lt(o,!0),-9.57,-24.65,.025,.24+.11*o()),this.nextRose=a+1.84+4.7*o()**2),a>=this.nextPipe&&(this.dripAt(lt(o,!0),4.2,-28.45,.025,.22+.12*o()),this.nextPipe=a+3.29+7.4*o()),n<-17.9&&a>=this.nextRustle&&(t<-9?this.pointSound(ct(o,1.28),-9.57,-24.65,1.997,.18):t<-3.8?n<-24.6?this.pointSound(Nt(o),-6.1,-30.95,.92,.164):this.pointSound(Nt(o),-6.68,-23.19,.035,.189):n<-24.6?this.pointSound(ct(o,.64),4.2,-28.45,1.46,.28):this.pointSound(Ko(o),-1.52,-21.45,1.57,.243),this.nextRustle=a+7.5+o()*12.5)}update(t,n,a,o=0,r=0){if(!this.playing)return;const i=this.ctx.currentTime;if(i<this.nextUpdate)return;this.nextUpdate=i+.025;const h=this.rng;i>=this.nextBird&&(this.pointSound($o(h),h()<.72?-19:14,h()*38-19,5,.177+.081*h()),this.nextBird=i+9+h()*19),i>=this.nextCreak&&(this.pointSound(ct(h),h()<.6?-9.8:1.3,(Math.floor(h()*9)-4)*3.5,7.6,.29+.19*h()),this.nextCreak=i+14+h()*26),i>=this.nextDrip&&(this.dripAt(lt(h),-10.5+8*h(),-11.9+4.64*h(),dn,.21+.09*h()),this.nextDrip=i+6+h()*17);const c=Z(6.14-t),l=Math.cos(a),u=Math.sin(a),s=Z(-o/2.72),d=Z(o/nt),f=Z((-17.12-n)/1.46)*(1-d),p=Z((-12.55-n)/5.9)*(1-d),x=Z(-8.5-t),b=Z(-24.1-n)*Z(-3.3-t)*(1-x);p>0?this.northEvents(t,n,i):this.nextRose=0;const y=.114+.268*c+.091*s-.042*d;$(this.reflections.gain,y*(1-.89*f),i,.19),$(this.nearRoom.gain,.14*(1-c)+f*(.316+.148*x-.105*b),i,.14);for(const m of this.ambient){const g=Math.hypot(m.x-t,m.z-n,o-2,1.5),k=m.x<5?c:1-c,P=.82+.28*Math.sin(.56*i+m.x)+.26*Math.sin(.311*i+m.z);if(m.local){const{gain:C,dx:E,dz:T}=Et(t,n,m.x,m.z),D=(E*l-T*u)/g,I=m.leaves?.112*(.08+.92*C)*P/(1+.136*g):.063*(.64+.36*C)*(.69+.33*P);m.leaves||$(m.src.playbackRate,.992+.018*(P-1)+.014*Math.sin(.131*i),i,.72),$(m.lowpass.frequency,m.leaves?375+1280*C*P:610+530*C,i,.22),$(m.gain.gain,p*I,i,.16),$(m.panner.pan,D*(m.leaves?.71:.35),i);continue}const q=((m.x-t)*l-(m.z-n)*u)/g,L=m.leaves?.135*(.25+.75*k)*P/(1+g*.066):.074*(.75+.25*c)*P,M=m.leaves?660+k*(780+9200/g)*P:650;$(m.lowpass.frequency,M*(1-.47*s-.44*f),i,.21),$(m.gain.gain,L*(1-.29*s-.79*f),i,.14),$(m.panner.pan,q*(m.leaves?.85:.44),i)}for(const m of this.events){const g=Math.hypot(m.x-t,m.z-n,m.y-(o+1.58-.57*r),1.2),{gain:k,dx:P,dz:q}=Et(t,n,m.x,m.z),L=(P*l-q*u)/g,M=m.x<5?c:1-c;$(m.lowpass.frequency,410+10090*k,i,.034),$(m.gain.gain,k*m.level*(.38+.62*M)/(1+g*.104),i,.008),$(m.panner.pan,L*.81,i)}}}const ni=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","ShiftLeft","ShiftRight","ControlLeft","ControlRight","KeyC"]);class oi{constructor(t,n,a,o,r){this.camera=t,this.canvas=n,this.doc=n.ownerDocument,this.win=this.doc.defaultView,this.onActiveChange=r,this.active=!1,this.audio=!0,this.disposed=!1,this.onDrip=null,this.sound=new ti(this.win,(c,l,u)=>this.onDrip?.(c,l,u)),this.onStep=null,this.motion=new Go(a,o,(c,l,u,s,d,f)=>{this.onStep?.(c,l,f,s,u),this.sound.step(c,l,u,s,d,f,this.motion.yaw)}),this.pressed=new Set,this.stick=null,this.drag=null,this.locked=!1,this.previousTouchAction=n.style.touchAction,n.style.touchAction="none",this.listeners=new this.win.AbortController;const i=(c,l,u)=>c.addEventListener(l,u,{signal:this.listeners.signal});i(this.win,"keydown",c=>{if(!(!this.active||c.defaultPrevented)){if(c.key==="Escape")return this.pause();!ni.has(c.code)||c.metaKey||c.altKey||c.target?.isContentEditable||c.target?.matches?.("input, textarea, select")||(c.preventDefault(),this.pressed.add(c.code))}}),i(this.win,"keyup",c=>this.pressed.delete(c.code)),i(this.win,"blur",()=>this.pause()),i(this.doc,"visibilitychange",()=>{this.doc.hidden&&this.pause()}),i(this.doc,"pointerlockchange",()=>{const c=this.locked;this.locked=this.doc.pointerLockElement===this.canvas,this.locked&&!this.active&&this.doc.exitPointerLock(),c&&!this.locked&&this.pause()}),i(this.doc,"mousemove",c=>{this.active&&this.locked&&this.motion.look(c.movementX*.00215,c.movementY*.00215)}),i(n,"pointerdown",c=>this.beginDrag(c)),i(n,"pointermove",c=>this.moveDrag(c));const h=c=>{this.stick?.id===c.pointerId&&(this.stick=null),this.drag?.id===c.pointerId&&(this.drag=null)};for(const c of["pointerup","pointercancel","lostpointercapture"])i(n,c,h);this.motion.pose(t)}get position(){return this.motion.position}start(){if(!(this.active||this.disposed)){if(this.active=!0,this.audio&&this.sound.resume(),this.canvas.requestPointerLock&&this.win.matchMedia("(pointer: fine)").matches)try{this.canvas.requestPointerLock()?.then(()=>{!this.active&&this.doc.pointerLockElement===this.canvas&&this.doc.exitPointerLock()}).catch(()=>{})}catch{}this.onActiveChange?.(!0)}}clearInput(){this.pressed.clear(),this.drag=this.stick=null}pause(){this.active&&(this.active=!1,this.clearInput(),this.motion.stop(),this.sound.pause(),this.doc.pointerLockElement===this.canvas&&this.doc.exitPointerLock(),this.onActiveChange?.(!1))}reset(){this.clearInput(),this.motion.reset(),this.motion.pose(this.camera)}teleport(t){this.clearInput(),this.motion.teleport(t),this.motion.pose(this.camera)}setAudio(t){this.audio=!!t,this.audio&&this.active?this.sound.resume():this.sound.pause()}flashlight(t){this.active&&this.audio&&this.sound.flashlight(t)}setMotion(t){this.motion.amount=Math.max(0,Math.min(1,t))}beginDrag(t){if(!this.active||this.locked||t.button!==0)return;const{left:n,width:a,height:o}=this.canvas.getBoundingClientRect(),r={id:t.pointerId,x:t.clientX,y:t.clientY},i=t.pointerType==="touch";if(i&&t.clientX-n<a/2&&!this.stick){const h=Math.max(38,Math.min(78,Math.min(a,o)*.14));this.stick={...r,radius:h,right:0,forward:0}}else if(!this.drag)this.drag={...r,scale:i?2.7/Math.max(320,Math.min(a,o)):.0034};else return;this.canvas.setPointerCapture(t.pointerId),t.preventDefault()}moveDrag(t){if(!this.active||this.locked)return;const n=this.stick,a=this.drag;if(t.pointerId===n?.id){const o=t.clientX-n.x,r=t.clientY-n.y,i=Math.hypot(o,r),h=Math.min(1,Math.max(0,(i/n.radius-.085)/.915));n.right=h*o/(i||1),n.forward=-h*r/(i||1),i>n.radius&&(n.x=t.clientX-n.right*n.radius,n.y=t.clientY+n.forward*n.radius)}else t.pointerId===a?.id&&(this.motion.look((t.clientX-a.x)*a.scale,(t.clientY-a.y)*a.scale),a.x=t.clientX,a.y=t.clientY)}update(t){if(!this.active||!Number.isFinite(t)||t<=0)return;const n=this.pressed,a=this.stick;this.motion.advance(t,{forward:n.has("KeyW")-n.has("KeyS")+(a?.forward||0),right:n.has("KeyD")-n.has("KeyA")+(a?.right||0),turn:n.has("ArrowRight")-n.has("ArrowLeft"),tilt:n.has("ArrowDown")-n.has("ArrowUp"),quick:n.has("ShiftLeft")||n.has("ShiftRight"),low:n.has("KeyC")||n.has("ControlLeft")||n.has("ControlRight")}),this.motion.pose(this.camera),this.sound.update(this.position.x,this.position.z,this.motion.yaw,this.position.y,this.motion.crouch)}dispose(){this.disposed||(this.disposed=!0,this.pause(),this.listeners.abort(),this.canvas.style.touchAction=this.previousTouchAction,this.sound.dispose())}}function ii(e=384){const t=new Uint8Array(4*e*e),n=(a,o,r)=>{const i=Math.max(0,Math.min(1,(a-o)/(r-o)));return i*i*(3-2*i)};for(let a=0;a<e;a++)for(let o=0;o<e;o++){const r=(o+.5)*2/e-1,i=(a+.5)*2/e-1,h=Math.atan2(i,r),c=Math.sin(h*19)*.003+Math.cos(h*7)*.006+.012*Math.sin(3*h+.61),l=Math.hypot(r,i)*(1+c),u=(a*e+o)*4,s=Math.exp(-((l/.276)**3))*.67+.23*Math.exp(-2.44*l*l),d=Math.exp(-(((l-.438-.005*Math.sin(h*4))/.029)**2)),f=Math.exp(-(((l-.81-c)/.051)**2)),p=(.042+.016*Math.cos(21*l+.2*Math.cos(h*7)))*Math.min(1,l*2),x=.986+.014*Math.cos(37*h)*Math.min(1,l*4),b=(.74*n(1-l,.025,.395)+.26*n(1-l,.104,.184))*x,y=s+p,m=[.872*y+.041*d+.009*f,.964*y+.036*d+.014*f,1.076*y+.022*d+.025*f];for(let g=0;g<3;g++)t[u+g]=Math.min(255,Math.round(255*b*m[g]));t[u+3]=255}return t}function ai(e,t){if(t&&t.byteLength!==128*256*4)throw Error("Incorrect shadow ranks");if(e.byteLength!==16384*4)throw Error("Incorrect glaze table size");const n=ii(),a=new Uint8Array(512*384*4);for(let r=0;r<384;r++)a.set(n.subarray(r*1536,(r+1)*1536),r*2048),r>=128&&t&&a.set(t.subarray((r-128)*512,(r-127)*512),r*2048+1536),r<128&&a.set(e.subarray(r*512,(r+1)*512),r*2048+1536);const o=new Yt(a,512,384);return o.magFilter=o.minFilter=we,o.needsUpdate=!0,o}function ri(){const t=new Uint8Array(1048576),n=Xt(4392884),a=(r,i,h)=>r+(i-r)*h;for(let r=0;r<4;r++){const i=new Float32Array(262144);let h=1,c=0;for(let l=[4,8,2,64][r];l<=512;l*=2){const u=Float32Array.from({length:l*l},n);for(let s=0;s<512;s++){const d=s*l/512,f=(d|0)*l,p=(d+1|0)%l*l;let x=d%1;x*=x*(3-2*x);for(let b=0;b<512;b++){const y=b*l/512,m=y|0,g=(m+1)%l;let k=y%1;k*=k*(3-2*k),i[s*512+b]+=a(a(u[f+m],u[f+g],k),a(u[p+m],u[p+g],k),x)*h}}c+=h,h*=[.59,.78,.51,.63][r]}for(let l=0;l<i.length;l++)t[l*4+r]=Math.max(0,Math.min(255,128+(i[l]/c-.5)*410))}const o=new Yt(t,512,512);return o.wrapS=o.wrapT=Zt,o.minFilter=po,o.magFilter=we,o.generateMipmaps=!0,o.needsUpdate=!0,o}async function mn(e,t){const n=await fetch("./light/"+t+".bin.gz"+e);if(!n.ok)throw Error("Missing lighting field "+t);let a=await n.arrayBuffer();const o=new Uint8Array(a);if(o[0]===31&&o[1]===139){const r=new Blob([a]).stream().pipeThrough(new DecompressionStream("gzip"));a=await new Response(r).arrayBuffer()}return a}async function It(e,t,n){const a=await mn(e,n),[o,r,i]=t.size;if(a.byteLength!==o*r*i*6*4)throw Error("Invalid irradiance volume");const h=new Kt(new Uint8Array(a),o*2,r*3,i);return h.format=$t,h.minFilter=h.magFilter=we,h.unpackAlignment=1,h.needsUpdate=!0,h}async function si(e,t,n,a=!1){const o=new Map,r=(m,g="color",k=!1)=>{!m||o.has(m)||o.set(m,{mode:g,repeat:k})};for(const m of e.batches){const{name:g,userData:k}=m.material,P=!!k.repeat||!!On[g]||g==="yardPaving";r(k.map,"color",P),r(k.normalMap,"normal",P)}r("/light/irradiance.webp","bake"),r("/light/specular.webp","spec"),r("/surface/weather.webp"),r("/surface/weather-n.webp","normal"),r("/surface/hardware-n.webp","normal",!0),r("/surface/traces.webp","normal",!0);const i=new Map;let h=0;const c=o.size+4,l=()=>n?.(++h/c),u=e.atlas.signature?"?v="+e.atlas.signature:"",s=Promise.all(["glaze","stipple"].map(async m=>{const g=await fetch("./surface/"+m+".bin");if(!g.ok)throw Error("Missing "+m+" table");return new Uint8Array(await g.arrayBuffer())})).then(m=>{const g=ai(...m);return l(),g}),d=mn(u,"contact").then(m=>{e.contacts=Gn(e,m),e.contacts||console.warn("New props are using ambient probes until the next bake"),l()}),f=It(u,Ye,"volume").then(m=>(l(),m)),p=It(u,Ke,"garden").then(m=>(l(),m)),x=[...o.entries()],b=async()=>{for(;x.length;){const[m,{mode:g,repeat:k}]=x.shift(),P=g==="bake"||g==="spec",q=await fetch("."+m+(P?u:""));if(!q.ok)throw Error("Missing "+m);let L=await createImageBitmap(await q.blob(),{imageOrientation:P?"none":"flipY",premultiplyAlpha:"none",colorSpaceConversion:"none"});if(a&&!P&&Math.max(L.width,L.height)>1024){const C=1024/Math.max(L.width,L.height),E=await createImageBitmap(L,{resizeWidth:Math.round(C*L.width),resizeHeight:Math.round(C*L.height),resizeQuality:"high",premultiplyAlpha:"none",colorSpaceConversion:"none"});L.close(),L=E}const M=new ho(L);if(M.name=m,M.flipY=!1,M.colorSpace=g==="color"?uo:fo,k&&(M.wrapS=M.wrapT=Zt),P){if(g==="spec"&&(L.width!==1280||L.height!==1984))throw Error("Incorrect specular atlas size");if(g==="bake"&&(L.width!==e.atlas.width||L.height!==e.atlas.height*2))throw Error("Lighting layout changed. Re-run npm run bake.");M.generateMipmaps=!1,M.minFilter=we}else M.anisotropy=Math.min(16,t.capabilities.getMaxAnisotropy());M.needsUpdate=!0,M.onUpdate=C=>{C.image.close(),C.onUpdate=null},t.initTexture(M),i.set(m,M),l()}};await Promise.all([...Array.from({length:8},b),f,p,s,d]);const y=ri();return{textures:i,noise:y,optics:await s,volume:await f,garden:await p,atlas:i.get("/light/irradiance.webp")}}const ci={polyfilm:1,"litter-polyfilm":1,castEnamel:2,"litter-kraft":3,metal:4,plastic:5,gloss:6,matte:7,"litter-packaging":8,"litter-film":9,"litter-rags":10,fabric:10,"squat-fabric":10,"poolprops-canvas":10,"gallery-lin":10,"squat-rug":10,iron:11,rust:11,"annex-steel":11,"annex-enamel":11,"litter-papers":12,recepPapier:12,"annex-papers":12,"infirmary-forms":12,"poolprops-tickets":12,"squat-printed":12,"infirmary-fieldbook":12};function vn(e){const t=ci[e]??0;let n=null;return t===9?n="/surface/polyfilm-n.webp":t===10?n="/surface/fabric-n.webp":t===12?n="/surface/paper-n.webp":t>=4&&(n="/surface/hardware-n.webp"),{family:t,path:n}}function li(e){const t=e.attributes.position,n=e.attributes.normal,a=e.index.array,o=new Uint8Array(t.count);for(const s of a)o[s]<3&&o[s]++;const r=new R,i=new R,h=new R,c=[null,new R,new R,new R];let l,u=0;for(let s=0;s<a.length-5;s+=3){const d=a[s],f=a[s+1],p=a[s+2],x=a[s+3],b=a[s+4],y=a[s+5],m=Math.min(d,f,p,x,b,y);if(Math.max(d,f,p,x,b,y)-m!==3||o[m]+o[m+1]+o[m+2]+o[m+3]!==6||(1<<d-m|1<<f-m|1<<p-m|1<<x-m|1<<b-m|1<<y-m)!==15)continue;r.fromBufferAttribute(t,m),i.fromBufferAttribute(n,m);let g=1,k=!0;for(let D=1;D<=3;D++){if(i.dot(h.fromBufferAttribute(n,m+D))<.99999){k=!1;break}c[D].fromBufferAttribute(t,m+D).sub(r),c[D].lengthSq()>c[g].lengthSq()&&(g=D)}if(!k)continue;const P=g%3+1,q=P%3+1,L=c[P].length(),M=c[q].length();if(L<.0016||M<.0016||L>2||M>2||Math.abs(c[P].dot(c[q]))>.002*L*M||h.addVectors(c[P],c[q]).distanceToSquared(c[g])>1e-10)continue;l||(l=new Uint16Array(t.count*4));const C=Math.round(L*32767.5),E=Math.round(M*32767.5),T=m*4;l[T+1]=l[T+4*g]=l[T+4*P]=l[T+4*q+1]=C,l[T+3]=l[T+4*g+2]=l[T+4*P+3]=l[T+4*q+2]=E,u++,s+=3}return l&&e.setAttribute("margins",new Fe(l,4,!0)),u}function Ut(e){const t=e.array,n=new mo(t.length,e.itemSize);for(let a=0;a<t.length;a++)n.array[a]=Qt.toHalfFloat(t[a]);return n}function hi(e){let t=0,n=0;for(const{geometry:a,material:o}of e.batches){const r=a.attributes;if(r.normal.normalized)continue;const{family:i}=vn(o.name);!o.transparent&&!o.alphaTest&&([4,5,6,7,11].includes(i)||o.name==="wood")&&(n+=li(a),r.margins&&(t-=r.margins.array.byteLength));const h=r.normal.array,c=new Int16Array(h.length);for(let s=0;s<h.length;s++)c[s]=Math.round(32767*Math.max(-1,Math.min(h[s],1)));a.setAttribute("normal",new Fe(c,3,!0)),a.setAttribute("color",Ut(r.color)),t+=c.byteLength*2;const l=r.lightData.array;let u=!1;for(let s=0;s<l.length;s+=3)if(l[s]>=0){u=!0;break}u||(a.setAttribute("lightData",Ut(r.lightData)),t+=l.byteLength/2)}return{saved:t,edges:n}}function ui(e){const t={8:3,16:7,32:13,64:27}[e];if(!t)throw Error("Use 8, 16, 32 or 64 samples");return Array.from({length:e},(n,a)=>[(a+.5)/e-.5,((a*t+e/2)%e+.5)/e-.5])}function di(e,t,n,a,o){if(!o)return[0,0];const r=.018/(n*Math.tan(a*Math.PI/360)),i=e%(t/2),h=r/(2*o)*Math.sqrt((i+.5)*2/t)*(e<t/2?1:-1),c=i*2.399963229728653;return[h*Math.cos(c),h*Math.sin(c)]}function fi(e){if(e.isContextLost())throw Error("Graphics context lost");const t=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);if(!t)throw Error("Unable to queue photograph");return e.flush(),new Promise((n,a)=>{const o=()=>{const r=e.clientWaitSync(t,0,0);if(r===e.TIMEOUT_EXPIRED){requestAnimationFrame(o);return}e.deleteSync(t),r===e.WAIT_FAILED?a(Error("Camera exposure interrupted")):n()};requestAnimationFrame(o)})}async function Bt(e,t,n,{samples:a=16,pause:o=0,type:r="image/png",quality:i=.96,onProgress:h,focus:c=1,fStop:l=0}={}){const u=ui(a),{renderer:s,width:d,height:f,settings:p}=e,x=s.getContext(),b={...p,temporal:!0,hdr:!1,still:!0};if(!(c>0&&l>=0))throw Error("Invalid lens focus or aperture");const y=t.clone();e.reset();try{for(let m=0;m<a;m++){if(d!==e.width||f!==e.height)throw Error("Window resized during exposure");const g=m===a-1,[k,P]=di(m,a,t.aspect,t.fov,l);if(y.position.copy(t.position),y.translateX(k),y.translateY(P),e.render(y,n,0,{offset:u[m],settings:b,last:g,shiftX:k/c,shiftY:P/c}),h?.(m+1,a),g)return await new Promise((q,L)=>s.domElement.toBlob(M=>{M?q(M):L(Error("Could not encode photograph"))},r,i));await fi(x),o>0&&await new Promise(q=>setTimeout(q,o))}}finally{e.reset()}}const v=e=>({value:e});function ee(e=1,t=1,n=!1,a=1){const o=new kt(e,t,{type:go,depthBuffer:n,count:a,format:$t,minFilter:we,magFilter:we});return n&&(o.depthTexture=new en(e,t,tn)),o}function le(e,t,n,a={}){return new xo({vertexShader:e,fragmentShader:t,uniforms:n,glslVersion:yo,...a})}const gn=new We;gn.setAttribute("position",new Jt([-1,-1,0,3,-1,0,-1,3,0],3));const pi=new vo,xn=`
precision highp float;
in vec3 position;
out vec2 uv;
void main(){
  uv=position.xy*.5+.5;
  gl_Position=vec4(position.xy,1.,1.);
}`;function de(e,t){const n=le(xn,e,t,{depthTest:!1,depthWrite:!1}),a=new xe(gn,n);return a.frustumCulled=!1,{uniforms:t,material:n,render(o,r=null){o.setRenderTarget(r),o.render(a,pi)}}}const mi=`precision highp float;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
in vec3 position;
in vec3 normal;
in vec3 color;
in vec2 uv;
in vec3 lightData;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vColor;
out vec2 vUV;
out vec3 vLight;
#if EDGE_FINISH
in vec4 margins;
out vec4 vMargins;
#endif
void main(){
  #if EDGE_FINISH
  vMargins=margins*2.;
  #endif
  vWorld=position;
  vNormal=normal;
  vColor=color;
  vUV=uv;
  vLight=lightData;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}
`,vi=`in vec3 vWorld;
in vec3 vNormal;
in vec3 vColor;
in vec2 vUV;
in vec3 vLight;
#if EDGE_FINISH
in vec4 vMargins;
#endif
out vec4 fragColor;
uniform vec3 cameraPosition;
uniform sampler2D albedoMap;
uniform sampler2D normalMap;
uniform sampler2D microMap;
uniform sampler2D bleedMap;
uniform sampler2D atlas;
uniform sampler3D volume;
uniform sampler2D mirrorMap;
uniform mat4 mirrorVP;
uniform vec4 mirrorRegion;
uniform float roughness,metalness,opacity,alphaTest,gain,normalGain;
uniform float reflectionPass;
uniform int propFamily;
uniform float indirect;
const int kind=SURFACE;
uniform float shadowPhase;
uniform bool hasMap,hasNormal,exterior;
uniform vec2 shadowStep;
uniform vec3 gridOrigin,gridSize,sunRight,sunUp;
uniform float gridStep,shadowTexel;
uniform bool hasReflection,earlyShadow;
uniform sampler2D weather,weatherN,traces;
uniform vec4 stepWave[6],drip[3];

#if SURFACE == 12
uniform vec4 courtBounds[2],courtCharts[2];
#endif
vec4 sideLight(vec3 p,float axis,float cosine){
  float side=step(cosine,0.);
  return texture(volume,vec3((p.x+side)*.5,(p.y+axis*.5)/3.,p.z));
}

// The probe field stores the six lobes of an ambient cube, with cosine
// weighting already integrated. Blend at the perturbed shading normal.
vec3 probeLight(vec3 P,vec3 n) {
  vec3 dims=gridSize;
  vec3 p=clamp((P-gridOrigin)/gridStep+.5,vec3(.5),dims-.5)/dims;
  vec4 a=sideLight(p,0.,n.x);
  vec4 b=sideLight(p,2.,n.y);
  vec4 c=sideLight(p,4.,n.z);
  vec3 w=n*n;
  return 2.*(w.x*a.rgb*a.rgb*mix(a.a,1.,indirect)+
             w.y*b.rgb*b.rgb*mix(b.a,1.,indirect)+
             w.z*c.rgb*c.rgb*mix(c.a,1.,indirect));
}

vec3 chartLight(vec2 tex,vec3 N,vec3 detail) {
  vec2 uv=tex*vec2(1.,.5);
  vec4 skylight=texture(atlas,uv);
  vec4 bounce=texture(atlas,uv+vec2(0.,.5));
  // The two atlas alpha channels are a signed, local derivative of
  // irradiance. Tilt bevels and cracks into the actual incoming light.
  vec3 up=abs(N.y)>.8?vec3(0.,0.,1.):vec3(0.,1.,0.);
  vec3 U=normalize(cross(up,N)),W=cross(N,U);
  vec2 slope=(vec2(skylight.a,bounce.a)*255.-128.)/63.;
  if(min(skylight.a,bounce.a)>.999)slope=vec2(0.); // legacy RGB atlases
  float response=dot(N,detail)+dot(slope,vec2(dot(U,detail),dot(W,detail)));
  return 2.*(skylight.rgb*skylight.rgb+bounce.rgb*bounce.rgb*indirect)*
      clamp(response,.36,1.75);
}

vec3 bounceLight(vec3 P, vec3 N, vec3 detail) {
  if(exterior){
    vec3 q=P+N*.278;
    q.y=max(q.y,gridOrigin.y);
    vec3 irradiance=probeLight(q,detail);
    #if SURFACE == 12
    int court=P.x<.0?0:1;
    vec4 bounds=courtBounds[court];
    vec2 coord=vec2(P.z-bounds.y,bounds.x-P.x)/bounds.wz;
    float edge=max(abs(coord.x-.5),abs(coord.y-.5));
    if(edge<.5){
      vec4 c=courtCharts[court];
      vec3 pavement=chartLight(c.xy+c.zw*coord,N,detail);
      irradiance=mix(pavement,irradiance,smoothstep(.458,.5,edge));
    }
    #endif
    // Fade back into the open sky beyond the sampled courts. Near the pool
    // the occupation of each sky lobe is traced through branches and walls.
    vec3 edgeDistance=min(P-gridOrigin,gridOrigin+gridStep*(gridSize-1.)-P);
    float cover=smoothstep(.1,2.4,min(edgeDistance.x,edgeDistance.z));
    vec3 farSky=mix(vec3(.19,.178,.14),vec3(.52,.67,1.),.5+.5*detail.y);
    return mix(farSky,irradiance*1.13,.955*cover);
  }
  if(vLight.x>=0.)return chartLight(vLight.xy,N,detail);
  vec3 q=P+N*.072;
  // Constrain the lookup to the appropriate side of the solid boundary.
  bool annex=q.x>5.65;
  float arch=(q.x+4.5)*.1;
  bool wing=P.z< -17.7;
  float upper=annex?3.26:wing?3.88:11.-3.4*arch*arch;
  bool basinSurface=P.y<-.01&&abs(P.x+6.5)<5.11&&abs(P.z)<12.6;
  float floorY=basinSurface?clamp(-2.72+(q.z+6.5)/7.5,-2.72,-1.12):0.;
  q.y=clamp(q.y,floorY+.147,upper);
  float limit=annex?10.32:17.335;
  bool portal=abs(P.x+6.40)<1.07&&P.y<2.45;
  q.z=wing?clamp(q.z,-31.33,portal?-17.6:-18.046):clamp(q.z,portal?-17.92:-limit,limit);
  q.x=annex?clamp(q.x,5.95,10.14):clamp(q.x,-14.35,5.34);
  if(basinSurface){
    q.x=clamp(q.x,-11.34,-1.66);
    q.z=clamp(q.z,-12.34,12.34);
  }
  if(P.x>1.15&&!annex&&q.y>3.9)q.y=P.y>4.5?max(q.y,4.78):min(q.y,4.18);
  return probeLight(q,detail);
}

// Derivative tangent frame avoids a second authored tangent stream and
// supports the mirrored, metre-scaled UV islands used by the architecture.
vec3 mappedNormal(vec3 N,vec3 ts, vec3 dpdx, vec3 dpdy,vec2 du,vec2 dv) {
  vec3 c1=cross(dpdy,N),c2=cross(N,dpdx);
  vec3 T=c1*du.x+c2*dv.x;
  vec3 B=c1*du.y+c2*dv.y;
  float m=inversesqrt(max(1.e-24,max(dot(T,T),dot(B,B))));
  return normalize(ts.x*T*m+ts.y*B*m+max(.18,ts.z)*N);
}

float penumbra(vec3 P,vec3 N,float cosine) {
  // A bilinear depth comparison tests the same reference against four
  // neighbours. Bound their displacement along the surface normal. At
  // grazing angles a constant world bias leaves a stationary crosshatch.
  vec2 gradient=vec2(dot(sunRight,N),dot(sunUp,N));
  float footprint=shadowTexel*(abs(gradient.x)+abs(gradient.y));
  float offsetN=clamp(footprint,.003,.018);
  vec3 q=(sunMatrix*vec4(P+N*offsetN,1.)).xyz;
  q.z-=.000007+.000009*(1.-cosine);
  if(any(greaterThan(abs(q.xy-.5),vec2(.497))))return 1.;
  if(exterior) return texture(shadowMap,q);
  #if SURFACE == 13 && FINE
  return visibility(q);
  #endif
  if(reflectionPass>.5) return visibility(q);
  vec2 slope=gradient*(.01*shadowTexel/max(.084,cosine));
  vec4 center=texture(shadowData,q.xy);
  // R is the high depth byte. Account for the entire unknown low byte,
  // receiver-plane shift and a roundoff guard. The fallback is exact PCF.
  if(earlyShadow&&q.z>center.a+.0041+16.*length(slope))return 0.;
  // A finite solar disc. Estimate the distance to the caster and project
  // its soft edge onto the local receiver plane. This keeps contact edges
  // tight even when the nearby window bar casts a much broader shadow.
  float a=samplePhase(gl_FragCoord.xy,int(shadowPhase))*6.2831853;
  float s=sin(a),c=cos(a);
  mat2 rot=mat2(c,s,-s,c);
  float total=0.,blockers=0.;
  float pen=clamp(.055/shadowTexel,2.,10.);
  for(int i=0;i<6;i++) {
    vec2 delta=rot*vec2(cos(float(i)*2.39996323),sin(float(i)*2.39996323))*sqrt(float(i)*.187)*pen;
    vec2 depth=texture(shadowData,q.xy+delta*shadowStep).rg;
    float dz=q.z+dot(delta,slope)-dot(depth,vec2(1.,1./255.));
    float valid=step(.00017,dz);
    total+=max(0.,dz)*valid;
    blockers+=valid;
  }
  float distCaster=100.*total/max(1.,blockers);
  pen=clamp(.64+.00465*distCaster/shadowTexel,.85,16.);
  float value=texture(shadowMap,q)*center.b;
  for(int i=0;i<12;i++){
    float angle=float(i)*2.39996323;
    vec2 offset=rot*(vec2(cos(angle),sin(angle))*sqrt(float(i)+.5)*.289)*pen;
    value+=visibility(q+vec3(shadowStep*offset,dot(offset,slope)));
  }
  return value/13.;
}

vec3 fresnel(vec3 base,float a){
  float m=sat(1.-a),m2=m*m;
  return base+(1.-base)*m2*m2*m;
}
vec3 microfacet(vec3 base,vec3 N,vec3 H, vec3 V, float nl,float r) {
  float nv=max(.01,dot(N,V)), nh=max(0.,dot(H,N)),vh=sat(dot(V,H));
  float a2=r*r*r*r;
  float q=nh*nh*(a2-1.)+1.;
  float D=a2/(q*q);
  float G=.5/max(.0001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  return fresnel(base,vh)*min(15.,G*D);
}

#include <finish>
#if SURFACE == 0
#include <props>
#endif
#include <handlight>
#if SURFACE != 4
uniform float environmentGain;
#include <specular>
#endif

float basin(vec2 p,vec2 center,vec2 radii) {
  vec2 q=(p-center)/radii;
  return 1.-dot(q,q);
}
vec2 wetPatch(vec3 p, vec3 dc, vec4 variation) {
  vec2 xz=p.xz;
  float pool=basin(xz,vec2(-2.31,13.43),vec2(1.54,.71));
  if(vLight.z>4.5&&vLight.z<7.5){
    pool=basin(xz,vec2(-8.5,8.48),vec2(1.66,1.67));
    pool=max(pool,basin(xz,vec2(-5.71,7.),vec2(1.33,.81)));
    pool=max(pool,basin(xz,vec2(-10.87,10.65),vec2(.77,1.48)));
    pool=max(pool,basin(xz,vec2(-2.11,9.52),vec2(.55,.94)));
  }else{
    pool=max(pool,basin(xz,vec2(-9.57,-24.65),vec2(.46,.79)));
    pool=max(pool,basin(xz,vec2(4.2,-28.45),vec2(.64,.42)));
    pool=max(pool,basin(xz,vec2(-6.42,-20.3),vec2(1.33,1.10)));
    pool=max(pool,basin(xz,vec2(1.48,-29.12),vec2(2.40,1.67)));
    pool=max(pool,basin(xz,vec2(-10.8,-19.87),vec2(.82,1.58)));
    pool=max(pool,basin(xz,vec2(-12.72,-24.86),vec2(1.39,2.52)));
    pool=max(pool,basin(xz,vec2(-11.41,-29.44),vec2(.91,2.22)));
    pool=max(pool,basin(xz,vec2(-6.52,-28.26),vec2(.94,.48)));
    pool=max(pool,basin(xz,vec2(-7.28,14.95),vec2(1.13,1.17)));
    pool=max(pool,basin(xz,vec2(-12.79,-1.79),vec2(1.26,2.84)));
    pool=max(pool,basin(xz,vec2(-13.42,6.42),vec2(.69,1.91)));
    pool=max(pool,basin(xz,vec2(-.13,4.27),vec2(.81,2.25)));
    pool=max(pool,basin(xz,vec2(.04,-8.51),vec2(1.1,2.17)));
    pool=max(pool,basin(xz,vec2(-5.68,-14.5),vec2(1.42,.82)));
    pool=max(pool,basin(xz,vec2(8.97,-7.72),vec2(1.11,1.77)));
  }
  vec4 breaks=texture(noiseMap,xz*.28+vec2(.33,.86));
  vec4 stains=texture(noiseMap,xz*.83);
  float hollow=pool*.39+(variation.g-.5)*.94+(breaks.r-.5)*.975+(stains.g-.5)*.38;
  hollow+=(stains.a-.5)*.23+(breaks.a-.5)*.17;
  hollow-=max(0.,luminance(dc)-.15)*(vLight.z>4.5?.24:.93);
  float film=smoothstep(-.55,.12,hollow);
  float lake=smoothstep(.108,.151,hollow);
  return vec2(max(film,.0),lake);
}

void main(){
  vec3 P=vWorld;
  vec3 dpdx=dFdx(P),dpdy=dFdy(P);
  vec2 du=dFdx(vUV),dv=dFdy(vUV);
  #if SURFACE == 13
  vec4 texel=vec4(1.);
  #else
  vec4 texel=hasMap?texture(albedoMap,vUV):vec4(1.);
  #endif
  #if CUTOUT
  if(texel.a<alphaTest)discard;
  #endif
  #if SURFACE == 11
  fragColor=vec4(vec3(.00004),opacity*texel.a);
  return;
  #endif
  vec3 V=normalize(cameraPosition-P);
  float dist=length(cameraPosition-P);
  #if SURFACE == 13
  vec3 N=normalize(cross(dpdx,dpdy)+vec3(0.,1.e-19,0.));
  #else
  vec3 N=normalize(vNormal);
  if(!gl_FrontFacing)N=-N;
  #endif
  vec3 H=normalize(V+sun);
  vec3 dc=texel.rgb*vColor;
  float a=opacity*texel.a;
  float r=roughness;
  vec2 coords=faceCoords(P,N);
  vec4 variation=texture(noiseMap,coords*.157);
  #if SURFACE == 13
  vec3 tangent=vec3(0.,0.,1.);
  #else
  vec3 tangent=hasNormal?texture(normalMap,vUV).xyz*2.-1.:vec3(0.,0.,1.);
  #endif
  float metal=metalness;
  tangent.xy*=normalGain;
  #if SURFACE == 0
  propFinish(P,N,dpdx,dpdy,du,dv,dc,tangent,r,metal);
  #endif
  if(kind==5||kind==8) {
    // Suspended dirt and fragmented, uncoated old window glass.
    float dirt=sqrt(luminance(texel.rgb));
    if(kind==8&&dirt<.079)discard;
    float edge=pow(sat(1.-abs(dot(N,V))),4.);
    float toward=pow(max(0.,dot(-V,sun)),12.);
    vec3 haze=mix(vec3(.041,.062,.069),vec3(.39,.435,.39),dirt);
    fragColor=vec4((haze+vec3(1.52,.92,.44)*toward)*vColor,
      sat((kind==8?.43:.19)+dirt*.79+edge*.37));
    return;
  }
  if(kind==6){
    fragColor=vec4(vec3(.62,.69,.63)+vec3(4.,2.8,1.55)*pow(sat(dot(-V,sun)),9.),1.);
    return;
  }
  #if SURFACE == 4
  if(kind==4){
    vec3 chips=texture(microMap,coords*.48).xyz*2.-1.;
    tangent.xy=chips.xy*.72;
    du=dFdx(coords);dv=dFdy(coords);
    float stains=texture(bleedMap,coords*.32).r;
    dc*=.59+.69*stains+.28*(variation.a-.35);
    a*=smoothstep(.025,.24,stains+variation.a*.25);
  }
  #endif
  if(kind==0||kind==7) {
    float mottling=(variation.b-.5)*.39+(variation.g-.5)*.18;
    dc*=1.+mottling;
  }
  float glaze=0.;
  vec2 water=vec2(0.);
  #if SURFACE == 13
  // Only the face of broken glass or ceramic retains the smooth finish.
  glaze=(1.-step(.4,vLight.z))*smoothstep(.66,.93,N.y);
  float tooth=texture(noiseMap,vUV).a;
  dc*=.75+.42*tooth;
  r=mix(max(.67,vLight.z),vLight.z+.16*tooth,glaze);
  r=max(r,mix(.55,.17,smoothstep(.003,.024,vLight.y)));
  #endif
  #if HAS_FINISH
  if(vLight.z>9.5) {
    faience(coords,P,variation,dc,tangent,r,glaze);
  } else if(vLight.z>3.5&&(vLight.z<7.5||vLight.z>8.5||P.y<=1.55)) {
    ceramic(coords,P,N,variation,dc,tangent,r,glaze);
    du=dFdx(coords);dv=dFdy(coords);
  } else if(vLight.z>.5||(kind==10&&abs(N.z)>.94&&abs(P.z)>17.)) {
    weathering(coords,P,N,variation,dc,tangent,r);
    du=dFdx(coords);dv=dFdy(coords);
  }
  #endif
  #if LOOSE_GLAZE
  // Detached fragments, step nosings and coloured trim have no grout
  // pattern. Their flat, intact faces have the same fired clear finish.
  float scuff=smoothstep(.33,.80,variation.g*.71+variation.a*.29);
  glaze=(1.-smoothstep(.064,.30,length(tangent.xy)))*(.94-.43*scuff);
  tangent.xy*=1.-glaze*.69;
  r=mix(.53,.139+.083*scuff,glaze);
  #endif
  if(kind==1&&N.y>.81) {
    bool tile=vLight.z>4.5;
    bool inclined=tile&&P.z<5.49&&P.z>-14.;
    water=wetPatch(P,dc,variation);
    vec4 extra=texture(noiseMap,P.xz*.305+.17);
    if(!tile){
      groundFinish(coords,variation,dc,tangent);
      du=dFdx(coords);dv=dFdy(coords);
      vec2 cell=abs(fract((P.xz+vec2(1.23,.046))/3.5)-.5)*3.5;
      float seam=1.-smoothstep(.004,.012,min(cell.x,cell.y)+.006*(variation.a-.5));
      float grime=1.-.43*smoothstep(.30,.75,variation.b*extra.g+.33*extra.r);
      dc*=grime*(1.-.61*seam);
      dc*=.71+.36*variation.r+.12*extra.b;
      r=.81;
    }
    if(inclined) {
      water.x=max(smoothstep(1.95,2.685,-P.y),.1+.2*extra.r);
      water.y=0.;
    }
    dc*=mix(1.,.34,water.x);
    r=mix(r,min(r,.21),water.x);
    r=mix(r,.087,water.y);
    tangent.xy*=mix(1.,.016,water.y);
    if(P.z< -17.9&&water.x>.01)tangent.xy+=dropSlope(P.xz,P.x<0.?1:2)*water.x;
  }
  if(kind==12){
    float damp=smoothstep(.39,.75,.49*variation.b+.35*variation.r+
        .16*texture(noiseMap,P.xz*.617).g);
    r=mix(.92,.44,damp);
    dc*=1.-.36*damp;
  }
  if(kind==9){
    // Very shallow, organically stained water beneath the diving platforms.
    float depth=clamp((-5.9375-P.z)/7.5,0.,.075);
    float dirt=smoothstep(.34,.79,variation.g*.68+variation.r*.32+.17*variation.a);
    dc=mix(vec3(.016,.031,.028),vec3(.044,.045,.02),dirt);
    r=.055+.073*dirt;
    vec2 wave=texture(noiseMap,P.xz*.347+vec2(.004,.009)*time).rg-.5;
    vec2 ripple=wave*.017+rippleSlope(P.xz)+dropSlope(P.xz,0);
    tangent=vec3(ripple,1.);
    du=dFdx(coords);dv=dFdy(coords);
    a=mix(.26,.64,smoothstep(.002,.061,depth))*smoothstep(0.,.009,depth);
    water=vec2(1.);
  }
  #if SURFACE == 13
  vec3 detail=N;
  #else
  vec3 detail=mappedNormal(N,tangent,dpdx,dpdy,du,dv);
  #endif
  #if HAS_FINISH || LOOSE_GLAZE
  // Convert the subpixel normal variance to a wider GGX slope distribution.
  // This suppresses single-pixel sparks on distant chips and grout edges.
  vec3 dxN=dFdx(detail),dyN=dFdy(detail);
  float variance=.068*(dot(dxN,dxN)+dot(dyN,dyN));
  r=sqrt(sqrt(min(1.,r*r*r*r+min(.016,variance))));
  #endif
  #if SURFACE == 0
  // Smooth normals may point through the back of a folded, two-sided
  // sheet. A reflection from there sees the contents, never an open window.
  vec3 geometric=normalize(cross(dpdx,dpdy)+vec3(1e-21));
  float geoFacing=sat(dot(geometric,V));
  float invalid=1.-smoothstep(.0,.32,abs(dot(geometric,N)));
  float correction=max(.0,.14*geoFacing-dot(detail,V));
  detail=normalize(mix(detail,geometric,invalid)+V*correction);
  #endif
  #if EDGE_FINISH
  roundEdge(detail,geometric,dpdx,dpdy,dc,r,metal);
  #endif
  float nl=dot(N,sun),nv=sat(dot(detail,V));
  float lit=kind!=3&&nl>-.04?penumbra(P,N,max(0.,nl)):0.;
  float diff=max(0.,dot(detail,sun))*smoothstep(-.045,.082,nl);
  vec3 indirectLight=bounceLight(P,N,detail);
  // Lightmap faces already include the visibility integral. Probe-lit
  // meshes carry separate front/back contact factors in their spare UVs.
  float cavity=0.;
  #if SURFACE != 13
  if(vLight.x<0.)cavity=sat(gl_FrontFacing?-1.-vLight.x:vLight.y);
  indirectLight*=1.-.72*cavity;
  #endif
  if(kind==3) {
    // The thin blade and canopy meshes transmit warm side light.
    lit=penumbra(P,N*sign(nl),abs(nl));
    diff=.125+.658*abs(nl);
    float transmission=pow(sat(dot(-V,sun)),6.);
    // Thin leaves pass warm light between the veins. Limit forward gain
    // to keep crowns against the sky from washing out to flat yellow.
    dc*=vec3(1.,1.,.91)*(1.+.87*transmission);
  }
  // A lead-free vitreous glaze with IOR 1.52 over diffuse ceramic,
  // transitioning to IOR 1.33 where continuous water covers the surface.
  float dielectric=mix(mix(.036,.04258,glaze),.02006,water.y);
  vec3 f0=mix(vec3(dielectric),dc,metal);
  vec3 sunTerm=lit*sunPower;
  vec3 brdf=dc*(1.-metal*.88);
  vec3 fresnelIBL=vec3(0.);
  if(kind!=3){
    vec2 dfg=integratedGGX(nv,r);
    fresnelIBL=f0*dfg.x+dfg.y;
    // Energy returned by the clear layer never reaches the pigment.
    brdf*=1.-fresnelIBL*max(glaze,water.x);
  }
  vec3 result=brdf*(indirectLight+sunTerm*diff);
  if(kind!=3) {
    vec3 spec=microfacet(f0,detail,H,V,max(0.,dot(detail,sun)),max(.09,r));
    result+=spec*sunTerm*diff;
    vec3 incoming=indirectLight*(.68-.36*r);
    #if SURFACE != 4 && SURFACE != 9
    if(reflectionPass<.5&&hasReflection&&environmentGain>.0&&(r<.69||metal>.05)) {
      vec3 R=reflect(-V,detail);
      // Fresnel rotation at chipped edges must not send a ray back into
      // the substrate. Keep it on the illuminated side of the triangle.
      #if SURFACE == 0
      float horizon=smoothstep(-.21,.16,dot(R,geometric));
      #else
      float horizon=1.;
      #endif
      R=normalize(R+N*max(.0,.018-dot(R,N)));
      vec3 room=environmentReflection(P,R,r);
      float surface=max(max(glaze,metal),1.-smoothstep(.42,.70,r));
      float range=smoothstep(.0,.011,luminance(indirectLight)+diff*lit*.14);
      float weight=environmentGain*surface*(.38+.62*range);
      incoming=mix(incoming,room,weight*horizon)*mix(.56,1.,horizon);
    }
    #endif
    // The projected reflection replaces the local environment where valid.
    // Apply Fresnel once, after selecting the source of incident radiance.
    if((kind==1||kind==9)&&reflectionPass<.5&&hasReflection&&N.y>.84&&
        (kind==9||water.x>0.||glaze>0.)&&mirrorRegion.z>mirrorRegion.x&&
        (kind==9||vLight.z<4.5||vLight.z>8.5||P.z>=5.49)) {
      vec4 ref=mirrorVP*vec4(P,1.);
      vec2 mirror=ref.xy/ref.w*.5+.5;
      vec2 wav=textureLod(noiseMap,P.xz*.48,0.).rg-.5;
      vec2 offset=wav*.0027+detail.xz*(kind==9?.47:.089);
      vec2 uv=mirror+offset;
      vec2 pixels=vec2(textureSize(mirrorMap,0));
      vec2 border=min(uv-mirrorRegion.xy,mirrorRegion.zw-uv)*pixels;
      float radius=kind==9?1.:max(1.,.232*r*r*pixels.y);
      // Avoid reading stale pixels across the cropped viewport, including
      // the complete footprint at the coarser of the two mipmap levels.
      float trust=smoothstep(1.,3.,min(border.x,border.y)/radius);
      float strength=mix(max(.38*water.x,.83*glaze),1.,water.y);
      vec3 reflected=textureLod(mirrorMap,uv,log2(radius)).rgb;
      incoming=mix(incoming,reflected,trust*strength);
    }
    if(kind==9){
      float refl=fresnelIBL.x;
      a+=refl*(1.-a);
      result=mix(result,incoming,refl/max(.001,a));
    }else {
      // A neighbouring object masks grazing rays before they reach the room.
      float masking=1.-cavity*(.94-.22*nv);
      result+=incoming*fresnelIBL*masking;
    }
  }
  if(torchPower>.0){
    vec3 lamp=torchPosition-P;
    float d=max(.02,length(lamp));
    vec3 L=lamp/d;
    float front=dot(N,L);
    if(front>0.||kind==3) {
      vec3 l=directHandLight(P,front<0.?-N:N,L,d);
      float nL=kind==3?.74*abs(front):max(0.,dot(detail,L))*smoothstep(.0,.11,front);
      vec3 spec=microfacet(f0,detail,normalize(V+L),V,nL,max(.094,r));
      result+=(brdf+spec)*nL*l;
    }
    if(indirect>.001&&reflectionPass<.5)
      result+=brdf*secondaryHandLight(P,detail)*(indirect*(1.-.67*cavity));
  }
  if(kind==2) {
    result+=min(vec3(.29,.42,.49),indirectLight*vec3(.37,.54,.67)+sunTerm*.07)*pow(1.-nv,3.);
  }
  if(exterior){
    float fog=1.-exp(-.0025*max(0.,dist-6.));
    float forward=pow(max(0.,dot(-V,sun)),4.);
    result=mix(result,vec3(1.18,1.46,1.8)+vec3(1.84,1.21,.59)*forward,fog);
  }
  fragColor=vec4(max(vec3(0.),result)*gain,a);
}
`,gi=`// Small props need detail at hand distance. Use their own UVs for an
// individual garment or wrapper and metric texture projection for hard
// surfaces. Preserve clean label ink, clean enamel and worn metal as
// different materials even when the light catches only a narrow edge.
void propFinish(vec3 p, vec3 n, vec3 dx, vec3 dy, inout vec2 du, inout vec2 dv,
    inout vec3 dc,inout vec3 tangent,inout float r,inout float metal) {
  int k=propFamily;
  if(k==0)return;
  if(k<=3) {
    r=clamp(.5+.5*tangent.z,.18,.96);
    tangent.z=sqrt(max(.05,1.-dot(tangent.xy,tangent.xy)));
    float wear=texture(noiseMap,vUV*vec2(1.43,.86)).a;
    dc*=.80+.35*wear;
    if(k==2) {
      float oxide=smoothstep(.22,.67,dc.r-dc.b);
      r=mix(r,.735,oxide);
    }
    return;
  }
  if(k==9||k==10||k==12) {
    bool film=k==9;
    vec3 grain=texture(microMap,vUV*(film?2.:k==12?1.73:3.26)).rgb*2.-1.;
    if(film){
      tangent.xy=grain.xy*1.03;
      r=clamp(.565+.48*grain.z,.284,.56);
    }else{
      tangent.xy+=grain.xy*(k==12?.21:.50);
      r=clamp(r+.18*dot(grain.xy,grain.xy),.62,.98);
      dc*=1.-.41*dot(grain.xy,grain.xy);
    }
    return;
  }
  // Triplanar scratches follow the curved shells of lamp sockets, valves
  // and bottles. Explicit gradients keep seams out of the texture LOD.
  vec3 w=n*n; w*=w; w/=max(1.e-6,w.x+w.y+w.z);
  vec3 q=p*3.125;
  dx*=3.125;dy*=3.125;
  vec3 a=textureGrad(microMap,q.zy,dx.zy,dy.zy).xyz*2.-1.;
  vec3 b=textureGrad(microMap,q.xz,dx.xz,dy.xz).xyz*2.-1.;
  vec3 c=textureGrad(microMap,q.xy,dx.xy,dy.xy).xyz*2.-1.;
  vec3 gradient=w.x*vec3(0.,a.g,a.r)+w.y*vec3(b.r,0.,b.g)+w.z*vec3(c.rg,0.);
  float wear=dot(w,vec3(a.b,b.b,c.b));
  float scratch=smoothstep(.065,.64,wear);
  float pit=smoothstep(.065,.67,-wear);
  vec4 stain=texture(noiseMap,p.xz*1.37+p.y*vec2(-.81,.69));
  float oxide=smoothstep(.47,.752,stain.r*.48+stain.a*.23+stain.g*.29);
  float dust=stain.a*.32+stain.g*.51+.17*max(0.,n.y);
  float hard=(k==4||k==11?1.:.28);
  float patina=hard*(.33*oxide+.52*pit);
  metal*=1.-patina;
  dc=mix(dc,dc*vec3(.61,.32,.137)+vec3(.024,.012,.004),patina);
  dc*=1.08-.22*dust-.27*pit;
  if(k>=4 && k<=7) {
    // Mottled deposits and fine abrasions interrupt the reflections on
    // old phenolic casings, enamelware, painted fittings and glass.
    float dried=smoothstep(.50,.73,stain.r*.48+stain.b*.32+stain.a*.20);
    float soil=clamp(.19*dried+.11*stain.g+.49*pit,0.,.77);
    dc=mix(dc,dc*vec3(.46,.305,.154)+vec3(.012,.008,.003),soil);
    r=mix(r,max(r,.71),soil);
    metal*=1.-soil;
  }
  dc+=vec3(.015,.012,.008)*smoothstep(.48,.84,dust)*max(0.,n.y);
  dc+=scratch*(k==4||k==8?.09:.015);
  r=clamp(r+.06*oxide+.119*pit+.24*(dust-.47)+scratch*(k==4?-.075:.123),.115,.983);
  // Add small world-space perturbations to the tangent normal on the
  // existing UV chart, even when the original mesh has no authored UVs.
  if(k!=8&&k!=11){
    float bump=k==4?.31:k==5?.24:k==6?.157:.42;
    vec3 d=normalize(n+bump*gradient);
    vec3 up=abs(n.y)>.9?vec3(0.,0.,1.):vec3(0.,1.,0.);
    vec3 t=normalize(cross(up,n)),v=cross(n,t);
    du=vec2(dot(t,dx),dot(v,dx));dv=vec2(dot(t,dy),dot(v,dy));
    tangent=vec3(dot(d,t),dot(d,v),dot(d,n));
  } else tangent.xy+=.123*(w.x*a.rg+w.y*b.rg+w.z*c.rg);
}

#if EDGE_FINISH
void roundEdge(inout vec3 detail,vec3 geometric,vec3 px,vec3 py,
               inout vec3 dc,inout float rough,inout float metal) {
  // Analytic rolled edge. Gradients of the two in-plane distances give
  // the tangent directions even on rotated and mirrored props. Fade the
  // roll as it becomes subpixel to avoid distant sparkling highlights.
  vec2 du=dFdx(vMargins.xz),dv=dFdy(vMargins.xz);
  vec2 span=vMargins.xz+vMargins.yw;
  float shortest=min(span.x,span.y);
  float limit=propFamily==0?.0032:propFamily==5?.0018:.00125;
  float radius=min(limit,.18*shortest);
  vec2 dist=min(vMargins.xz,vMargins.yw);
  vec2 footprint=max(vec2(.00003),abs(du)+abs(dv));
  vec2 visible=clamp((radius+.5*footprint-dist)/(.87*radius+footprint),0.,1.);
  if(shortest<.001||max(visible.x,visible.y)<.022)return;
  vec2 signedWidth=visible*visible*sign(vMargins.xz-vMargins.yw);
  vec3 gradient=cross(py,geometric)*dot(signedWidth,du)+cross(geometric,px)*dot(signedWidth,dv);
  detail=normalize(detail+.89*gradient/max(.000000000001,length(cross(px,py))));
  float wear=max(visible.x,visible.y);
  dc+=wear*mix(vec3(.026,.019,.012),vec3(.057,.049,.039),metal);
  rough=mix(rough,max(.22,rough*.78),wear);
}
#endif
`,xi=`// Surface coordinates are in metres. Use the same seed space for contiguous
// sections of the same wall, rather than restarting the patina on each mesh.
vec3 hashCell(vec2 p){
  vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+19.19);
  return fract((h.xxy+h.yzz)*h.zyx);
}
vec2 faceCoords(vec3 p,vec3 n) {
  if(abs(n.y)>.68)return p.xz;
  return vec2(abs(n.z)>abs(n.x)?p.x:p.z,p.y);
}
float brokenLine(float x,float edge,float aa) {
  return 1.-smoothstep(edge-aa,edge+aa,abs(x));
}
vec3 unpackN(vec2 uv) { return texture(weatherN,uv).xyz*2.-1.; }

// Barycentric weights over a triangular lattice. Each vertex anchors an
// independently shifted, mirrored and scaled piece of physical material.
// In contrast to sampling fract(uv), derivatives stay continuous at a seam.
void triGrid(vec2 p,out vec3 weights,out vec2 a,out vec2 b,out vec2 c){
  vec2 q=vec2(p.x-.57735027*p.y,1.15470054*p.y);
  vec2 id=floor(q), f=fract(q);
  float lower=1.-f.x-f.y;
  a=id+vec2(lower<0.?1.:0.);
  b=id+vec2(1.,0.);c=id+vec2(0.,1.);
  weights=vec3(abs(lower),lower<0.?1.-f.y:f.x,lower<0.?1.-f.x:f.y);
}
void plasterLayer(vec2 coord,vec2 cell,vec2 dx,vec2 dy,vec2 seed,
                  out vec3 paint,out vec3 slope,out float hardness){
  vec3 rand=hashCell(cell+seed), q=hashCell(cell-seed+28.75);
  vec2 center=vec2(cell.x+cell.y*.5,.8660254*cell.y);
  float flip=rand.x<.5?-1.:1.;
  vec2 scale=vec2(flip,1.)*(.318+.086*rand.y);
  vec2 local=(coord-center)*scale+.5+(q.xy-.5)*.167;
  // Strips are cropped inside the silhouette of the lattice tent.
  float id=rand.z<.34?0.:rand.z<.665?1.:2.;
  vec2 uv=vec2(local.x,(3.-id+local.y)*.25);
  vec2 ds=scale*vec2(1.,.25);
  paint=textureGrad(weather,uv,ds*dx,ds*dy).rgb*(.84+.26*q.z);
  slope=textureGrad(weatherN,uv,ds*dx,ds*dy).xyz*2.-1.;
  slope.x*=flip;
  hardness=1.-smoothstep(.06,.68,luminance(paint));
}
void weathering(vec2 st,vec3 P,vec3 N,vec4 fine,inout vec3 dc,inout vec3 ts,inout float r) {
  bool west=P.x<-13.98;
  bool endWall=abs(P.z)>17.;
  bool east=P.x>5.28;
  vec2 seed=vec2(endWall?7.:west?12.:east?27.:44.,endWall?sign(P.z)*12.4:20.);
  vec2 q=(st+seed)*vec2(.332,.645);
  vec4 climate=texture(noiseMap,st*vec2(.058,.093)+seed*.173);
  vec4 crust=texture(noiseMap,st*.83+climate.gr*.13);
  vec4 weep=texture(noiseMap,st*vec2(.57,.056)+seed*.114);
  vec2 a,b,c;
  vec3 w;
  triGrid(q,w,a,b,c);
  vec2 dx=dFdx(q),dy=dFdy(q);
  vec3 pa,pb,pc,sa,sb,sc,distress;
  plasterLayer(q,a,dx,dy,seed,pa,sa,distress.r);
  plasterLayer(q,b,dx,dy,seed,pb,sb,distress.g);
  plasterLayer(q,c,dx,dy,seed,pc,sc,distress.b);
  // Height and flake boundaries erode the blend line between samples.
  w*=.23+.72*distress+crust.grb*.45;
  w=w*w*w;
  w/=max(.000001,dot(w,vec3(1.)));
  vec3 patina=pa*w.x+pb*w.y+pc*w.z;
  vec3 slope=sa*w.x+sb*w.y+sc*w.z;
  float bare=smoothstep(.22,.69,climate.g*.46+crust.b*.19+fine.r*.33+distress.r*.15);
  float amount=clamp(.65+.37*bare,.38,1.);
  dc=mix(dc,patina*vColor,amount);
  ts=mix(ts,slope,amount);
  ts.xy+=texture(microMap,st*.97).xy*.28-.14;
  // Two generations of paint, with a surviving line above the glazed dado.
  float oldLine=vLight.z<1.5?1.39:1.55;
  float oldHeight=oldLine-P.y+.012*(fine.a-.5)+.01*(crust.g-.5);
  float coverage=smoothstep(.22,.43,patina.g*.54+crust.r*.34+fine.g*.24+crust.a*.18-.15);
  vec3 lower=vLight.z>1.5&&vLight.z<2.5?vec3(.37,.545,.399):vec3(.126,.506,.483);
  if(endWall)lower*=vec3(1.42,.84,.83);
  dc*=mix(vec3(1.),lower,smoothstep(-.008,.008,oldHeight)*coverage);
  dc*=1.-.77*brokenLine(oldHeight-.07,.024,.004)*coverage;
  float foot=1.-smoothstep(.045,.15+.95*climate.g+.26*crust.r,P.y);
  float water=foot*(.21+.53*weep.g+.37*fine.a);
  // Run-off follows sills, the underside of the gallery and storm damage
  // at the roof spring. The stretch and phase vary from bay to bay.
  float bay=floor((st.x+.018)/3.5);
  vec3 bayData=hashCell(vec2(bay,seed.x));
  float top=west?1.375:endWall?4.06:4.34;
  if(P.x>6.)top=1.;
  if(P.y>top)top=P.x>5.79?3.44:west?7.46:endWall?7.81:7.8;
  float run=(top-P.y)/(.64+bayData.y*3.13);
  vec2 drips=vec2(st.x*(.192+.097*bayData.x)+bayData.z,1.-clamp(run,.004,.997));
  float stain=texture(traces,drips).r*smoothstep(-.008,.03,run)*(1.-smoothstep(.62,1.,run));
  float damp=water+.59*smoothstep(.28,.61,weep.g*.67+fine.g*.28+.37*crust.a-.22);
  damp+=smoothstep(.32,.68,climate.r*weep.b+.28*crust.g)*.62;
  vec3 tint=mix(vec3(.47,.35,.27),vec3(.17,.199,.12),climate.g);
  dc*=mix(vec3(1.),tint,sat(damp));
  dc*=mix(vec3(1.),vec3(.355,.135,.048),sat(pow(stain,.64)*1.46));
  dc*=(.73+.39*climate.b+.25*crust.g)*(.71+.50*fine.b);
  // A fracture is tied to a single structural region, independent of how
  // often the underlying plaster has been replastered.
  vec2 cellSize=vec2(3.5,4.32),cell=floor((st+seed.xy)/cellSize);
  vec3 crackId=hashCell(cell);
  vec2 fracture=fract((st+seed.xy)/cellSize);
  fracture.x+=.38*(crackId.x-.5);
  float crack=texture(traces,fracture).g;
  crack*=smoothstep(.0,.13,min(fracture.y,1.-fracture.y))*smoothstep(.39,.66,crackId.g);
  dc*=1.-min(.96,crack*3.2);
  r=clamp(.88+.21*(crust.g-.5)-.19*damp,.46,.99);
}

void stoneLayer(vec2 p,vec2 id,vec2 dx,vec2 dy,out vec3 color,out vec3 slope){
  vec3 rnd=hashCell(id);
  vec2 flips=step(.5,rnd.xy)*2.-1.;
  vec2 scale=flips*(.91+.28*rnd.z);
  vec2 uv=p*scale+rnd.yz;
  color=textureGrad(albedoMap,uv,dx*scale,dy*scale).rgb*(.87+.28*rnd.x);
  slope=textureGrad(normalMap,uv,dx*scale,dy*scale).xyz*2.-1.;
  slope.xy*=flips;
}
void groundFinish(vec2 coord,vec4 field,inout vec3 color,inout vec3 ts){
  vec2 a,b,c;
  vec3 w;
  vec2 q=coord/(vWorld.x>5.61?3.2:1.85);
  triGrid(q*.77,w,a,b,c);
  vec2 dx=dFdx(q),dy=dFdy(q);
  vec3 ca,cb,cc,sa,sb,sc;
  stoneLayer(q,a,dx,dy,ca,sa);
  stoneLayer(q,b,dx,dy,cb,sb);
  stoneLayer(q,c,dx,dy,cc,sc);
  w*=.54+field.rgb;
  w=w*w*w;
  w/=max(.00001,dot(w,vec3(1.)));
  color=(ca*w.x+cb*w.y+cc*w.z)*vColor;
  ts=sa*w.x+sb*w.y+sc*w.z;
  ts.xy*=normalGain;
}

// The lower row of the material atlas contains the rough tile bed and
// saturated organic film. These scans are periodic; mips use true gradients.
vec2 wetUV(vec2 q,float slot){
  return (vec2(.5,.25)*(.005+.99*fract(q)))+vec2(slot*.5,0.);
}
vec3 substrateColor(vec2 q,float slot){
  return textureGrad(weather,wetUV(q,slot),dFdx(q)*vec2(.5,.25),dFdy(q)*vec2(.5,.25)).rgb;
}
vec3 substrateNormal(vec2 q,float slot){
  return textureGrad(weatherN,wetUV(q,slot),dFdx(q)*vec2(.5,.25),dFdy(q)*vec2(.5,.25)).xyz*2.-1.;
}

void ceramic(vec2 st,vec3 P,vec3 N,vec4 variation,inout vec3 dc,inout vec3 ts,
             inout float r,out float glaze) {
  bool wall=abs(N.y)<.68;
  bool bath=vLight.z>4.5&&vLight.z<7.5;
  bool stepTile=vLight.z>6.5&&vLight.z<7.5;
  bool north=vLight.z>=7.5;
  vec2 size=stepTile?vec2(.13,wall?.16:.17):vec2(.125);
  vec2 base=wall?vec2(-11.50,-.086):vec2(-11.50,-12.5);
  if(wall&&abs(N.x)>.7)base.x=-12.5;
  if(stepTile)base=vec2(-9.1,wall?0.:12.5);
  if(north)base=vec2(0.,wall?1.55:0.);
  vec2 tile=(st-base)/size;
  vec2 id=floor(tile);
  vec2 seed=vec2(wall?71.22:4.7,wall?P.x< -6.5?54.:52.:17.8);
  vec3 tone=hashCell(id+seed);
  vec2 center=(id+.5)*size+base;
  vec4 erosion=texture(noiseMap,st*.761+seed*.43);
  vec4 climate=texture(noiseMap,st*.091+seed*.47);
  vec4 island=textureLod(noiseMap,center*.237+seed,0.);
  vec4 salt=texture(noiseMap,st*2.85+.22);
  vec2 f=(fract(tile)-.5)*size;
  vec2 edge=size*.5-abs(f);
  float chip=.0021*(salt.a-.5)+.001*(erosion.g-.5);
  float radius=min(edge.x,edge.y)+chip;
  float corner=length(max(abs(f)-size*.5+.011,vec2(0.)));
  radius=min(radius,.011-corner+chip);
  float joint=.0017+.00065*tone.z;
  vec2 fw=fwidth(st);
  float width=min(.064,mix(fw.x,fw.y,step(edge.y,edge.x))*.55+.00045);
  float mortar=1.-smoothstep(joint-width,joint+width,radius);
  float flatness=1.-smoothstep(.007,.048,width);
  mortar=mix(.053,mortar,flatness);
  // Four cobalt lane lines, terminals at each end and crosses on the end
  // walls. Paint and grout age together; broken tiles interrupt the stripe.
  float ux=abs(mod(P.x+11.5,2.50)-1.25);
  float longitudinal=abs(P.z+.375);
  float ink=0.;
  float stripe=0.;
  if(!wall&&!stepTile&&bath) {
    ink=max(brokenLine(ux,.1249,fw.x*.58+.00016)*brokenLine(longitudinal,10.375,fw.y*.6+.0003),
      brokenLine(ux,.625,fw.x*.58+.0003)*brokenLine(longitudinal-10.25,.126,fw.y*.61+.0003));
    stripe=smoothstep(4.47,4.52,abs(P.x+6.5));
  } else if(wall&&!stepTile) {
    if(abs(N.z)>.85&&bath){
      ink=max(brokenLine(ux,.124,fw.x*.56+.0003),brokenLine(ux,.5,fw.x*.6+.0001)*
         brokenLine(P.y+.84,.124,fw.y*.58+.0001))*smoothstep(.17,.23,-P.y);
    }
    float sy=bath?-P.y-.086:north?1.55-P.y:1.38-P.y;
    stripe=brokenLine(sy-.125,.124,.004+fw.y*.5)+brokenLine(sy-.56,.061,.003+fw.y*.5)*.81;
  }
  float floorY=clamp(-2.72+(P.z+6.5)/7.5,-2.72,-1.12);
  float nearBottom=wall?1.-smoothstep(0.,.39+.32*erosion.g,bath?P.y-floorY:P.y):
    1.-smoothstep(.05,.71,min(5.-abs(P.x+6.5),12.5-abs(P.z)));
  if(north&&!wall)nearBottom=0.;
  float nearTide=bath&&wall?brokenLine(P.y+.352+(variation.r-.5)*.061,.014,.026):0.;
  float damage=.36*island.r+.36*island.g+.13*island.b+.115*tone.z+.08*erosion.r;
  damage+=nearBottom*.09+.06*climate.g;
  if(stepTile)damage-=.07;
  float gap=smoothstep(.689,.70,damage);
  float crack=texture(traces,st*vec2(.39,.46)+vec2(.11,.34)*floor(st.y/2.5)).g;
  gap=max(gap,step(.88,tone.r)*smoothstep(.47,.52,crack*.62+erosion.g*.32+salt.r*.18));
  gap=max(gap,smoothstep(.73,.80,(1.-smoothstep(.0,.012,radius))*.28+erosion.r*.22+salt.g*.48));
  // Discrete tile tilt remains coherent as the viewer moves. Create a
  // distinct narrow bevel on both sides of the dark recessed joint.
  vec2 bevel=sign(f)*(1.-smoothstep(vec2(joint),vec2(joint+.0042+width),edge));
  ts.xy=ts.xy*.23+(tone.xy-.5)*.043+bevel*.39*flatness;
  ts.xy+=(texture(microMap,st*1.72).xy-.5)*.11;
  float shade=.86+.23*tone.y+.09*(tone.z-.5);
  dc*=shade*mix(vec3(1.),vec3(.69,.77,.744),step(.901,tone.z));
  if(wall&&bath){
    float blue=smoothstep(.36,.6,climate.g*.4+island.r*.42+tone.z*.10);
    dc*=mix(vec3(1.14,1.05,.94),vec3(.311,.658,.926),blue);
  }
  if(!wall)dc*=vec3(.835,.907,.961);
  dc*=mix(vec3(1.),vec3(.145,.435,.671),sat(stripe));
  dc=mix(dc,vec3(.008,.015,.021)*(.48+variation.r*.94)+dc*.012,ink);
  float browning=sat(.36*climate.g+.4*variation.b+.24*erosion.g);
  dc*=mix(vec3(1.1),vec3(.48,.345,.216),smoothstep(.34,.84,browning));
  dc*=1.-min(.89,crack*3.42);
  vec2 dCoord=st*.54+.12*climate.rb;
  vec3 bed=substrateColor(dCoord,0.);
  vec3 bedNormal=substrateNormal(dCoord,0.);
  vec3 jointTint=vec3(.038,.041,.039)*(.35+erosion.g*1.5)+bed*.07;
  dc=mix(dc,jointTint,mortar*.97);
  dc=mix(dc,bed*.94,gap);
  float mildew=smoothstep(.39,.72,island.g*.21+variation.g*.23+erosion.g*.28+nearBottom*.37+.17*salt.g);
  if(bath){
    mildew=max(mildew,smoothstep(2.42,2.77,-P.y+.123*(erosion.r-.5))*.89);
    mildew=max(mildew,nearTide*(.59+.33*erosion.r));
  }
  if(wall){
    float height=bath?-.086:north?1.55:1.38;
    float run=clamp((height-P.y)/2.,.01,.99);
    float seep=texture(traces,vec2(st.x*.256+seed.x,1.-run)).r;
    dc*=mix(vec3(1.),vec3(.42,.123,.062),sat(seep*1.85+nearTide*.16));
    // Local rust streaks under the metal water-return rings.
    if(bath&&abs(N.x)>.8) {
      float inlet=round((P.z+10.89)/3.13);
      float z=3.13*inlet-10.89;
      float y=mod(inlet,2.)>.5?-.68:max(-1.23,clamp(-2.72+(z+6.5)/7.5,-2.72,-1.12)+.37);
      float rust=brokenLine(P.z-z+(erosion.r-.5)*.083,.022,.04+.06*salt.g);
      rust*=smoothstep(0.,.071,y-P.y)*(1.-smoothstep(.12,.72,y-P.y));
      dc*=mix(vec3(1.),vec3(.55,.146,.039),rust);
    }
  }
  vec2 mossUV=st*.572+.41*variation.rg+.31;
  vec3 film=substrateColor(mossUV,1.);
  dc=mix(dc,film*vec3(1.25,1.06,.92),mildew);
  float roughSpot=max(mildew,max(gap,mortar));
  ts=mix(ts,bedNormal*.94,roughSpot);
  glaze=(1.-max(gap,mortar))*(1.-mildew);
  float scale=smoothstep(.55,.78,.62*erosion.g+.38*salt.r);
  r=mix(.115+tone.x*.094+.048*erosion.r+.083*scale,.84+.11*salt.g,roughSpot);
}

// Original 18 cm faience in the smaller washroom. Respect the authored
// tile joints and broken-out sections, including the 7 cm sawn first row.
// The enamel crown, slope and wear vary independently for every tile.
void faience(vec2 wall,vec3 P,vec4 variation,inout vec3 dc,inout vec3 ts,
              inout float r,out float glaze){
  vec2 q=vUV*10.;
  vec2 uv=fract(q)-.5;
  vec3 tone=hashCell(floor(q)+vec2(4.,.713)*round(dot(P,normalize(vNormal))*10.));
  vec2 edge=.5-abs(uv),fw=fwidth(q);
  vec2 bevel=1.-smoothstep(vec2(.012),.034+fw*.36,edge);
  float mouth=min(edge.x,edge.y);
  float w=min(.24,.51*max(fw.x,fw.y))+.0002;
  float grout=1.-smoothstep(.012-w,.012+w,mouth);
  float etched=smoothstep(.078,.25,length(ts.xy));
  float crust=texture(noiseMap,wall*2.7).g;
  float damage=smoothstep(.54,.84,etched*.68+crust*.24+.16*variation.g);
  float dry=smoothstep(.32,.68,.53*variation.g+.33*crust+.14*tone.z);
  glaze=(1.-max(grout,damage))*(.98-.19*dry);
  vec2 enamel=(tone.xy-.5)*.032+uv*.019+sign(uv)*bevel*.16;
  ts.xy=ts.xy*mix(1.,.32,glaze)+enamel*glaze;
  dc*=mix(.96,1.05,tone.z)*(1.-.26*grout);
  r=mix(.88,.105+.072*tone.z+.068*dry,glaze);
}

vec2 dropSlope(vec2 p,int slot) {
  vec4 impact=drip[slot];
  float age=time-impact.w;
  if(age<0.||age>2.7)return vec2(0.);
  vec2 q=p-impact.xz;
  float d=length(q);
  if(d>.14+age*.64)return vec2(0.);
  float x=d-.526*age;
  float wave=sin(x*109.-7.*age)*exp(-x*x*142.)
            +.45*sin(x*137.-3.*age)*exp(-pow(abs(x+.09),2.)*81.);
  return q*(wave*.033*exp(-age*1.82)/max(.015,d));
}

vec2 rippleSlope(vec2 p) {
  vec2 ripple=vec2(0.);
  for(int k=0;k<6;k++){
    vec4 stepHit=stepWave[k];
    vec2 delta=p-stepHit.xy;
    float d=length(delta);
    float t=time-stepHit.z;
    if(t<0.||t>3.1)continue;
    float r=d-.89*t;
    float w=sin(59.*r-6.*t)*exp(-r*r*22.)+.47*sin(98.*r+2.*t)*exp(-r*r*41.);
    ripple+=delta/max(.01,d)*w*exp(-1.47*t)*stepHit.w*.073;
  }
  return ripple;
}
`,yi=`// The same octahedral packing and guard bands as tools/baker/specular.hpp.
// Use explicit LOD because work inside the glossy branch is divergent.
uniform sampler2D specularMap;
uniform vec3 centers[20];
vec2 toOct(vec3 w) {
  w/=max(.000001,abs(w.x)+abs(w.y)+abs(w.z));
  vec2 p=w.xz;
  if(w.y<0.)p=(1.-abs(p.yx))*mix(vec2(-1.),vec2(1.),step(vec2(0.),p));
  return p*.5+.5;
}
vec3 roughLevel(vec2 uv,vec2 cell,float size) {
  vec2 base=cell*size+vec2(0.,8.*(256.-size))+2.;
  vec3 enc=textureLod(specularMap,(base+(size-4.)*uv)/vec2(1280.,1984.),0.).rgb;
  return (exp2(10.*enc)-1.)/64.;
}
vec3 localSpecular(vec3 hit,int i,float roughness) {
  vec2 uv=toOct(hit-centers[i]);
  float level=clamp(roughness/.18,.0,3.999);
  vec2 cell=vec2(i%5,i/5);
  float size=256.*exp2(-floor(level));
  vec3 a=roughLevel(uv,cell,size);
  vec3 b=roughLevel(uv,cell,size*.5);
  return mix(a,b,fract(level));
}
vec3 boxExit(vec3 p,vec3 r,vec3 low,vec3 high) {
  vec3 o=clamp(p,low+.002,high-.002);
  vec3 side=mix(low,high,step(vec3(0.),r));
  vec3 t=abs(side-o)/max(abs(r),vec3(.000001));
  return o+r*min(t.x,min(t.y,t.z));
}

// Project the ray onto the dominant enclosing surfaces before looking it
// up. Nearby reflections move with the observer. The pool is a concave
// space: a ray crossing the rim keeps travelling inside the nave.
vec3 environmentReflection(vec3 p,vec3 r,float rough) {
  vec3 hit;
  int i=0;
  float blend=0.;
  if(exterior) {
    i=p.x<0.?18:19;
    hit=boxExit(p,r,vec3(-45.,-1.,-50.),vec3(34.,18.,39.));
  } else if(p.z< -17.73) {
    bool rear=p.z< -24.60;
    if(p.x< -9.) {
      float t=clamp((-p.z-20.56)/7.98,0.,1.);
      i=14;
      blend=t*t*(3.-2.*t);
      hit=boxExit(p,r,vec3(-14.5,0.,-31.50),vec3(-9.1,4.05,-17.90));
    } else {
      bool central=p.x< -3.8;
      i=(central?12:16)+(rear?1:0);
      hit=boxExit(p,r,vec3(central?-8.9:-3.7,0.,rear?-31.5:-24.5),
        vec3(central?-3.9:5.5,4.05,rear?-24.7:-17.9));
    }
  } else if(p.x>5.65&&p.y<3.65) {
    float z=clamp(round(p.z/7.),-1.,1.);
    i=10+int(z);
    hit=boxExit(p,r,vec3(5.8,0.,z*7.-3.4),vec3(10.3,3.45,z*7.+3.4));
  } else if(p.x>1.15&&p.y>4.50) {
    i=8;
    hit=boxExit(p,r,vec3(-14.5,0.,-17.5),vec3(5.5,8.52,17.5));
  } else {
    bool tank=p.y<-.024&&abs(p.x+6.5)<5.11&&abs(p.z)<12.63;
    float t=clamp(p.z/(tank?6.:8.)+1.5,0.,3.);
    i=(tank?0:4)+int(t);
    blend=smoothstep(.03,.97,fract(t));
    hit=boxExit(p,r,vec3(-14.5,tank?-2.72:0.,-17.5),vec3(5.5,9.73,17.5));
    if(tank){
      vec3 lower=boxExit(p,r,vec3(-11.5,-2.72,-12.5),vec3(-1.5,0.,12.5));
      if(lower.y<-.001)hit=lower;
    }
  }
  vec3 color=localSpecular(hit,i,rough);
  if(blend>.001)color=mix(color,localSpecular(hit,i+1,rough),blend);
  return color;
}
`,wi=`uniform sampler2D torchBounce;
uniform vec3 bounceOrigin;
uniform float bounceStep;

vec3 directHandLight(vec3 P, vec3 N, vec3 L, float distanceToLamp) {
  vec4 h=torchVP*vec4(P+N*(.0026+.00116*distanceToLamp),1.);
  if(h.w<.066||h.w>33.)return vec3(0.);
  vec3 q=h.xyz/h.w;
  vec2 d=q.xy-.5;
  if(dot(d,d)>.25)return vec3(0.);
  vec3 profile=profileOfBeam(q.xy);
  q.z-=.0000024+.0000036*(1.-sat(dot(N,L)));
  vec2 delta=vec2(1.19)/vec2(textureSize(torchDepth,0));
  // Paired bilinear comparisons prevent single-pixel shadow crawling on
  // railings. The lit side of a receiver uses a normal-dependent offset.
  float v=texture(torchDepth,q)*.24;
  v+=.19*texture(torchDepth,q+vec3(delta*vec2(-.83,.56),0.));
  v+=.19*texture(torchDepth,q+vec3(delta*vec2(.56,.83),0.));
  v+=.19*texture(torchDepth,q+vec3(delta*vec2(.83,-.56),0.));
  v+=.19*texture(torchDepth,q+vec3(delta*vec2(-.56,-.83),0.));
  return v*torchPower*profile/(.67+distanceToLamp*distanceToLamp);
}
vec3 secondaryHandLight(vec3 P,vec3 N) {
  vec3 pos=(P+N*.185-bounceOrigin)/bounceStep;
  vec3 bound=min(pos,31.-pos);
  float mask=smoothstep(.03,2.,min(min(bound.x,bound.z),bound.y));
  if(mask<=0.)return vec3(0.);
  vec2 a=(pos.xy+.5+vec2(floor(pos.z)*32.,0.))/vec2(1024.,64.);
  vec2 b=a+vec2(1./32.,0.);
  vec2 off=vec2(0.,.5);
  vec3 flux=mix(texture(torchBounce,a).rgb,texture(torchBounce,b).rgb,fract(pos.z));
  vec3 moment=mix(texture(torchBounce,a+off).rgb,texture(torchBounce,b+off).rgb,fract(pos.z));
  vec3 direction=moment/max(.00001,luminance(flux));
  float cosine=max(0.,dot(N,direction));
  float diffusion=.26*(1.-min(1.,length(direction)));
  return flux*(cosine+diffusion)*mask;
}
`,yn=`
precision highp float;
precision highp int;
uniform sampler2D source;
out vec4 result;
float depthByte(ivec2 p) {
  return texelFetch(source,clamp(p,ivec2(0),textureSize(source,0)-1),0).r;
}
`;function ht(e,t=0){return yn+`
  void main(){
    ivec2 base=ivec2(gl_FragCoord.xy)*${e-2*t}-${t};
    float a=0.;
    for(int y=0;y<${e};y++)for(int x=0;x<${e};x++)
      a=max(a,depthByte(base+ivec2(x,y)));
    result=vec4(a,0.,0.,1.);
  }`}const bi=yn+`
void main(){
  result=vec4(0.,0.,0.,depthByte(ivec2(gl_FragCoord.xy)/20));
}`;function Mi(e,t){const{width:n,height:a}=t,o=e.autoClear,r=e.getRenderTarget(),i=[],h=[];function c(l,u,s){const d=s?new kt(Math.ceil(n/s),Math.ceil(a/s),{format:nn,minFilter:Qe,magFilter:Qe,depthBuffer:!1}):t;s&&i.push(d);const f=de(u,{source:v(l.texture)});return h.push(f.material),s||Object.assign(f.material,{transparent:!0,blending:on,blendSrc:gt,blendDst:At,blendSrcAlpha:At,blendDstAlpha:gt}),f.render(e,d),d}e.autoClear=!1;try{const l=c(t,ht(5),5),u=c(l,ht(4),20),s=c(u,ht(3,1),20);c(s,bi,0)}finally{e.autoClear=o,e.setRenderTarget(r);for(const l of h)l.dispose();for(const l of i)l.dispose()}}const ye=`precision highp float;
precision highp int;
precision highp sampler2DShadow;
precision highp sampler3D;
uniform mat4 sunMatrix;
uniform sampler2DShadow shadowMap;
uniform sampler2D shadowData;
uniform vec3 sun;
uniform float time;
uniform sampler2D noiseMap;
uniform vec3 sunPower;
float sat(float v){return clamp(v,0.,1.);}
float luminance(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
uniform sampler2D opticsTable;
float samplePhase(vec2 pixel,int frame){
  int i=frame&7;
  ivec2 tile=ivec2(pixel)&127;
  vec4 channel=texelFetch(opticsTable,tile+ivec2(384,i<4?128:256),0);
  return (channel[i&3]*255.+.5)/256.;
}
float visibility(vec3 p){
  if(any(greaterThan(abs(p.xy-.5),vec2(.5))))return 1.;
  return texture(shadowMap,p)*texture(shadowData,p.xy).b;
}
uniform sampler2DShadow torchDepth;
vec3 profileOfBeam(vec2 uv) {
  return textureLod(opticsTable,(.5+uv*383.)/vec2(512.,384.),0.).rgb;
}
vec2 integratedGGX(float cosine,float roughness){
  vec2 texel=vec2(384.5,.5)+clamp(vec2(cosine,roughness),0.,1.)*127.;
  vec4 v=textureLod(opticsTable,texel/vec2(512.,384.),0.);
  return v.xy+v.zw/255.;
}
uniform float torchPower;
uniform vec3 torchPosition;
uniform mat4 torchVP;

// A finite spotlight. UV is already mapped to [0,1] in torchVP.
// A single comparison suffices for dust and the volume march.
vec3 beam(vec4 h) {
  if(h.w<.065||h.w>33.)return vec3(0.);
  vec3 q=h.xyz/h.w;
  vec2 d=q.xy-.5;
  if(dot(d,d)>.25)return vec3(0.);
  vec3 profile=profileOfBeam(q.xy);
  float visible=texture(torchDepth,vec3(q.xy,q.z-.0000024));
  return torchPower*profile*visible/(.67+h.w*h.w);
}
// Clip each sightline to the actual air volumes it visits. The volumes
// share faces, so the total stays continuous while crossing a portal.
// Selecting one ceiling by the viewer's room would pop the distant shafts.
float airSpan(vec3 p,vec3 invRay,float limit,vec3 lo,vec3 hi){
  vec3 a=(lo-p)*invRay,b=(hi-p)*invRay;
  vec3 n=min(a,b),f=max(a,b);
  float nearT=max(0.,max(n.x,max(n.y,n.z)));
  float farT=min(limit,min(f.x,min(f.y,f.z)));
  return max(0.,farT-nearT);
}
vec2 airDistances(vec3 eye,vec3 ray,float d){
  vec3 invRay=mix(vec3(-1.),vec3(1.),step(vec3(0.),ray))/max(abs(ray),vec3(.000001));
  float limit=min(36.,d);
  float hall=airSpan(eye,invRay,limit,vec3(-14.74,-2.74,-17.70),vec3(5.65,11.54,17.73));
  float wing=airSpan(eye,invRay,limit,vec3(-14.74,-.05,-31.71),vec3(5.65,4.36,-17.70));
  float side=airSpan(eye,invRay,limit,vec3(5.65,-.05,-10.65),vec3(10.49,3.55,10.65));
  return vec2(hall+wing+side,hall+wing+.32*side);
}
`,zi=ye+`
uniform float pxScale;
uniform vec4 drip[3];
uniform mat4 projectionMatrix,viewMatrix;
out vec3 light;
void main(){
  int slot=gl_VertexID/15;
  vec4 origin=drip[slot];
  float age=time-origin.w;
  float k=float(gl_VertexID);
  float phase=k*2.39996323+origin.w*1.17;
  float a=fract(phase*.56541),b=fract(phase*1.722371);
  float dy=age*(.38+.96*a-4.905*age);
  if(age<0.||dy<=0.){
    gl_Position=vec4(-2.,-2.,-2.,1.);gl_PointSize=1.;return;
  }
  vec2 radius=(.16+b*.62)*age*vec2(cos(phase),sin(phase));
  vec3 p=origin.xyz+vec3(radius.x,dy,radius.y);
  vec4 v=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=clamp(pxScale*(.0011+.002*b)/max(.01,-v.z),.75,7.);
  float sunlit=visibility((sunMatrix*vec4(p,1.)).xyz);
  vec3 torch=torchPower>0.?beam(torchVP*vec4(p,1.)):vec3(0.);
  light=(vec3(.118,.144,.171)+sunlit*sunPower*.19+.88*torch)
    *(.36+.67*b)*smoothstep(.0,.012,dy)*(1.-smoothstep(4.,12.,-v.z));
}`,Pi=`
precision highp float;
in vec3 light;
out vec4 color;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float r=dot(q,q);
  color=vec4(light,1.-smoothstep(.21,1.,r));
}`;function ki(e){const t=new We;t.setAttribute("position",new Fe(new Float32Array(135),3));const n=le(zi,Pi,e,{blending:an,transparent:!0,depthWrite:!1}),a=new rn(t,n);return a.frustumCulled=!1,a.renderOrder=11,a}const be=1,Re=2,Ce=4,_e=8,Ne=16,Oe=32,pe=64,Lt=Ce|_e|Ne|Oe|pe,je=be|Re|Lt,wn=()=>({l:1,r:-1,b:1,t:-1}),Mt=[];function ze(e,t,n,a,o,r,i=2.49){const h=(s,d)=>n==="x"?new ae(a,d,s,1):new ae(s,d,a,1),c=o-.075,l=r+.075,u=[h(c,-.06),h(c,i+.07),h(l,i+.07),h(l,-.06)];Mt.push({a:e,b:t,corners:u,clip:u.map(s=>s.clone()),rect:wn()})}ze(be,Ce,"z",-17.7,-7.5,-5.3);for(const e of[-7,0,7])ze(be,Re,"x",5.65,e-1,e+1);ze(_e,Ce,"x",-9,-22.15,-20.45);ze(_e,Ne,"x",-9,-29.98,-28.38);ze(Oe,Ce,"x",-3.8,-22.15,-20.45);ze(pe,Ne,"x",-3.8,-29.98,-28.38);ze(Ce,Ne,"z",-24.6,-7.22,-5.58);ze(Oe,pe,"z",-24.6,2.26,4.11);function Vt(e,t,n,a){e.l=Math.min(e.l,t/a),e.r=Math.max(e.r,t/a),e.b=Math.min(e.b,n/a),e.t=Math.max(e.t,n/a)}function Si(e,t,n){const{rect:a,clip:o,corners:r}=e;a.l=a.b=1/0,a.r=a.t=-1/0;for(let c=0;c<4;c++){const l=o[c].copy(r[c]);(c===0||c===3)&&(l.y=n),l.applyMatrix4(t)}const i=1e-4;let h=o[3];for(const c of o){if(h.w<i!=c.w<i){const l=(i-h.w)/(c.w-h.w);Vt(a,h.x+l*(c.x-h.x),h.y+l*(c.y-h.y),i)}c.w>=i&&Vt(a,c.x,c.y,c.w),h=c}}function Ci({x:e,z:t}){let n=0;return t>=-17.94&&(n|=e<5.85?be:0),e>=5.45&&t>=-10.87&&t<=10.87&&(n|=Re),t<=-17.46&&(e<=-8.8&&(n|=_e),e>=-9.2&&e<=-3.6&&(t>=-24.8&&(n|=Ce),t<=-24.4&&(n|=Ne)),e>=-4&&(t>=-24.8&&(n|=Oe),t<=-24.4&&(n|=pe))),n||je}function jt(e,t,n=null){const a=Math.min(-.06,(e.y??0)-.02);for(const h of Mt)Si(h,t,a);let o=Ci(e);function r(h,c,l,u,s,d){if(n){const f=n[h];f.l=Math.min(l,f.l),f.r=Math.max(u,f.r),f.t=Math.max(f.t,d),f.b=Math.min(f.b,s)}o|=h,c|=h;for(const f of Mt){const p=f.a===h?f.b:f.b===h?f.a:0;if(!p||c&p)continue;const x=f.rect,b=Math.max(l,x.l),y=Math.min(u,x.r),m=Math.max(s,x.b),g=Math.min(d,x.t);b<=y&&m<=g&&r(p,c,b,y,m,g)}}const i=o;for(let h=1;h<=pe;h<<=1)i&h&&r(h,0,-1,1,-1,1);return o}const Li={hall:be,annex:Re,foyer:Ce,lockers:Oe,showers:_e,infirmary:Ne,filtration:pe,north:Lt,shell:je,yard:je};function Ai(e,t,n,a,o){for(let r=1;r<=pe;r<<=1){if(!(t&r))continue;const i=e[r];if(i.l<=-1&&i.r>=1&&i.b<=-1&&i.t>=1){i.clip=o;continue}const h=1/Math.max(1e-7,i.r-i.l),c=1/Math.max(1e-7,i.t-i.b);n.set(2*h,0,0,-(i.l+i.r)*h,0,2*c,0,-(i.b+i.t)*c,0,0,1,0,0,0,0,1),i.clip=i.local.setFromProjectionMatrix(n.multiply(a))}}function bn(e,t){const n=Li[e]??je;return n===be&&t.max.x>5.65&&t.min.y<3.51&&t.min.z<10.5&&t.max.z>-10.5?be|Re:n}function qi(e,t,n){const a=(t.ranges??[{sector:t.sector,box:t.geometry.boundingBox,start:0,end:t.geometry.index.count}]).map(r=>({...r,mask:bn(r.sector,r.box)})),o=n&&a.length>1;return o&&Object.assign(e,{isBatchedMesh:!0,boundingSphere:t.geometry.boundingSphere,colorTexture:null,_multiDrawCounts:new Int32Array(a.length),_multiDrawStarts:new Int32Array(a.length),_multiDrawCount:0,_matricesTexture:null,_indirectTexture:null,_colorsTexture:null}),{mesh:e,ranges:a,batched:o,bytes:t.geometry.index.array.BYTES_PER_ELEMENT,water:t.wet===3,box:t.geometry.boundingBox}}function Mn(e){const t=!!e?.extensions.has("WEBGL_multi_draw"),n=new se,a=new se,o=new qt,r={};for(let u=1;u<=pe;u<<=1)r[u]={...wn(),local:new qt};const i=[];let h=0,c=!1;function l(u,s){return c||!!(u&h)&&(r[u]?.clip??o).intersectsBox(s)}return{includes:l,add(u,s){u.frustumCulled=!1,u.matrixAutoUpdate=!1,i.push(qi(u,s,t))},update(u,s=!1,d=!1){n.multiplyMatrices(u.projectionMatrix,u.matrixWorldInverse),o.setFromProjectionMatrix(n);for(let f=1;f<=pe;f<<=1){const p=r[f];p.l=p.b=1,p.r=p.t=-1}h=jt(u.position,n,r),c=d,Ai(r,h,a,n,o);for(const{mesh:f,ranges:p,batched:x,bytes:b,box:y,water:m}of i){if(f.visible=!1,s&&m||!d&&!o.intersectsBox(y))continue;let g=-1,k=-1,P=0;for(const{start:q,end:L,mask:M,box:C}of p)l(M,C)&&(g<0&&(g=q),x&&(k===q?f._multiDrawCounts[P-1]+=L-q:(f._multiDrawStarts[P]=q*b,f._multiDrawCounts[P++]=L-q)),k=L);g<0||(f.visible=!0,x?f._multiDrawCount=P:p.length>1&&f.geometry.setDrawRange(g,k-g))}return h},mask(u){return jt(u.position,n.multiplyMatrices(u.projectionMatrix,u.matrixWorldInverse))}}}const Te={origin:[-15.15,-3.15,-32.35],dims:[132,79,253],pitch:.2};function Ti(e){const{origin:[t,n,a],dims:[o,r,i],pitch:h}=Te,c=new Uint8Array(o*r*i).fill(35),l=o*r;for(const{origin:s,u:d,v:f}of e){if(d.length()*f.length()<.1)continue;const p=Math.ceil(d.length()/(h*.44)),x=Math.ceil(f.length()/(h*.44));for(let b=0;b<=x;b++)for(let y=0;y<=p;y++){const m=y/p,g=b/x,k=Math.floor((s.x+m*d.x+g*f.x-t)/h),P=Math.floor((s.y+m*d.y+g*f.y-n)/h),q=Math.floor((s.z+m*d.z+g*f.z-a)/h);k>=0&&k<o&&P>=0&&P<r&&q>=0&&q<i&&(c[(q*r+P)*o+k]=0)}}function u(s,d,f){for(let p=1;p<d;p++)s+=f,c[s]>c[s-f]+1&&(c[s]=c[s-f]+1);for(let p=1;p<d;p++)s-=f,c[s]>c[s+f]+1&&(c[s]=c[s+f]+1)}for(let s=0;s<c.length;s+=o)u(s,o,1);for(let s=0;s<i;s++)for(let d=0;d<o;d++)u(s*l+d,r,o);for(let s=0;s<l;s++)u(s,i,l);return c}function Fi(e){const t=Ti(e),n=new Kt(t,...Te.dims);return n.format=nn,n.minFilter=n.magFilter=Qe,n.unpackAlignment=1,n.needsUpdate=!0,n}const Di=`precision highp float;
in vec2 tex;
in vec3 tint;
uniform sampler2D surface;
uniform float alphaCut, diffuse;
uniform bool mapped;
out vec4 flux;
void main(){
  vec4 pixel=mapped?texture(surface,tex):vec4(1.);
  if(pixel.a<alphaCut)discard;
  // 1 / fragment reciprocal W is axial distance for this perspective lens.
  // Albedo is linear. Gloss and metal do not return their full colour as
  // diffuse energy, so apply a material-dependent scattering coefficient.
  flux=vec4(clamp(pixel.rgb*tint*diffuse,0.,.86),1./gl_FragCoord.w);
}
`,Ei=`precision highp float;
precision highp int;
uniform sampler2D flux, opticsTable;
uniform mat4 torchWorld;
uniform float cone, power;
out vec4 data;

vec3 unproject(ivec2 cell) {
  vec2 p=(vec2(cell)+.5)/vec2(textureSize(flux,0))*2.-1.;
  float z=texelFetch(flux,cell,0).w;
  return vec3(p*cone,-1.)*z;
}
vec3 derivative(ivec2 pixel,vec3 p,ivec2 d) {
  vec3 left=p-unproject(pixel-d),right=unproject(pixel+d)-p;
  return (dot(left,left)<dot(right,right))?left:right;
}
void main() {
  // 32 equal-area surface samples, stratified across the reflector. A
  // surface-sample's projected area absorbs the first cosine and 1/r²
  // in the light transport equation. Only its solid angle remains.
  float i=floor(gl_FragCoord.x), count=32.;
  float a=2.39996323*i+.34;
  float r=sqrt((i+.5)/count);
  vec2 uv=vec2(cos(a),sin(a))*(.5*r)+.5;
  ivec2 pixel=ivec2(uv*vec2(textureSize(flux,0)));
  vec4 hit=texelFetch(flux,pixel,0);
  if(hit.w<.04||hit.w>19.){data=vec4(0.);return;}
  vec3 pos=unproject(pixel);
  vec3 dx=derivative(pixel,pos,ivec2(1,0)), dy=derivative(pixel,pos,ivec2(0,1));
  vec3 normal=normalize(cross(dx,dy)+vec3(0.,0.,1e-10));
  float cosTheta=inversesqrt(1.+r*r*cone*cone);
  float area=cone*cone/count*cosTheta*cosTheta*cosTheta;
  vec3 light=textureLod(opticsTable,(.5+uv*383.)/vec2(512.,384.),0.).rgb*hit.rgb*power*area;
  if(gl_FragCoord.y<1.)data=torchWorld*vec4(pos+.056*normal,1.);
  else if(gl_FragCoord.y<2.)data=torchWorld*vec4(normal,0.);
  else data=vec4(light,1.);
}
`,Ri=`precision highp float;
precision highp int;
uniform sampler2D irradiance,moment,history;
uniform ivec3 cellShift;
uniform float retention;
out vec4 light;
void main(){
  ivec2 pixel=ivec2(gl_FragCoord.xy),p=ivec2(pixel.x,pixel.y%32);
  // Keep the moment next to the flux to use just one scene sampler. Both
  // are linear quantities, blended before any directional normalization.
  light=pixel.y<32?texelFetch(irradiance,p,0):texelFetch(moment,p,0);
  if(retention>0.){
    ivec3 old=ivec3(p.x%32,p.y,p.x/32)+cellShift;
    if(all(greaterThanEqual(old,ivec3(0)))&&all(lessThan(old,ivec3(32)))){
      ivec2 src=ivec2(old.x+32*old.z,old.y+(pixel.y/32)*32);
      light=mix(light,texelFetch(history,src,0),retention);
    }
  }
}
`,Ni=`precision highp float;
precision highp int;
precision highp sampler3D;
uniform sampler2D points;
uniform sampler3D solids;
uniform vec3 gridMin, gridExtent;
uniform float cellSize;
uniform vec3 bounceOrigin;
uniform float bounceStep;
layout(location=0) out vec4 light;
layout(location=1) out vec4 moment;
float visibility(vec3 p,vec3 wi,float d) {
  // Reject secondary paths through closed partitions. Stop just short of
  // the source and receiver to avoid hitting their own occupied cells.
  float t=.202;
  for(int j=0;j<14;j++){
    if(t>=d-.198)return 1.;
    float dist=texture(solids,(p+t*wi-gridMin)/gridExtent).r*255.;
    if(dist<.5)return 0.;
    t+=max(1.,(dist-1.)*.57735)*cellSize;
  }
  // Don't light through a wall just because the march ran out of steps.
  return smoothstep(d-.41,d-.198,t);
}
void main(){
  ivec2 cell=ivec2(gl_FragCoord.xy);
  vec3 p=bounceOrigin+bounceStep*vec3(cell.x%32,cell.y%32,cell.x/32);
  vec3 total=vec3(0.),axis=vec3(0.);
  for(int i=0;i<32;i++){
    vec4 hit=texelFetch(points,ivec2(i,0),0);
    if(hit.w==0.)continue;
    vec3 dp=hit.xyz-p;
    float sq=dot(dp,dp)+.0001;
    if(sq>64.)continue;
    vec3 n=texelFetch(points,ivec2(i,1),0).xyz;
    vec3 wi=dp*inversesqrt(sq);
    float weight=max(0.,dot(n,-wi));
    if(weight<.002)continue;
    float d=sqrt(sq);
    vec3 flux=texelFetch(points,ivec2(i,2),0).xyz;
    float k=weight*(1.-smoothstep(20.,64.,sq))/(sq+.196);
    if(k*max(max(flux.r,flux.g),flux.b)<.000032)continue;
    vec3 v=k*flux*visibility(p,wi,d);
    total+=v;
    axis+=wi*dot(v,vec3(.2126,.7152,.0722));
  }
  // Both outputs share all 32 visibility tests.
  light=vec4(total,1.);
  moment=vec4(axis,0.);
}
`,Ii=`
precision highp float;
in vec3 position;
in vec3 color;
in vec2 uv;
uniform mat4 projectionMatrix,viewMatrix;
out vec2 tex;
out vec3 tint;
void main() {
  tex=uv;
  tint=color;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}
`;function Ui(e,t,n,a,o,r=!1){const i=r?768:1536,h=Math.tan(33.5*Math.PI/180),c=Mn(e),l=new St(67,1,.018,34),u=ee(i,i,!0);u.depthTexture.compareFunction=sn,u.depthTexture.magFilter=u.depthTexture.minFilter=we;const s=new tt,d=n.optics,f=ee(32,3),p=ee(1024,32,!1,2),x=[ee(1024,64),ee(1024,64)];let b=0;const y=de(Ri,{irradiance:v(p.textures[0]),moment:v(p.textures[1]),history:v(x[1].texture),cellShift:v(new Int32Array(3)),retention:v(0)}),m=new R;f.texture.minFilter=f.texture.magFilter=Qe;const g={torchPower:v(0),torchPosition:v(l.position),torchVP:v(new se),opticsTable:v(d),torchDepth:v(a),bounceOrigin:v(new R),bounceStep:v(.46),torchBounce:v(x[0].texture)},k=de(Ei,{flux:v(u.texture),torchWorld:v(l.matrixWorld),cone:v(h),power:g.torchPower,opticsTable:g.opticsTable});let P=null;function q(){const z=new Map;for(const U of t.batches){if(!U.shadow)continue;const N=U.material,_=N.userData,O=n.textures.get(_.map),X=[_.map||"",N.alphaTest,N.metalness,N.name==="lagoon"].join("/");z.has(X)||z.set(X,le(Ii,Di,{mapped:v(!!O),surface:v(O??null),alphaCut:v(N.alphaTest),diffuse:v((1-.83*N.metalness)*(N.name==="lagoon"?.66:.83))},{side:Je}));const ce=new xe(U.geometry,z.get(X));c.add(ce,U),s.add(ce)}o.attachLamp(s);const S=new R(...Te.origin),F=new R(...Te.dims).multiplyScalar(Te.pitch);P=de(Ni,{points:v(f.texture),solids:v(Fi(t.atlas.charts)),gridMin:v(S),gridExtent:v(F),cellSize:v(Te.pitch),bounceOrigin:g.bounceOrigin,bounceStep:g.bounceStep})}const L=new R,M=new R,C=new R,E=new R,T=new R;let D=-20,I=!1;const W=new se().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);function w(z,S,F,U,N){if(!S.torch){g.torchPower.value=0;return}P||q();const _=!g.torchPower.value;_&&(D=F);const O=S.motion,X=S.still?1:Math.max(0,F-D);if(g.torchPower.value=12.65*(1+.11*Math.exp(-X*19)),l.position.set(.139+Math.sin(F*1.77)*.011*O,-.168+.013*Math.sin(F*2.35)*O,-.096).applyQuaternion(z.quaternion).clampLength(0,.222).add(z.position),M.set(.008+.013*Math.cos(F*2.1)*O,-.027+.009*Math.sin(F*2.93)*O,-1).applyQuaternion(z.quaternion).normalize(),_||N||!O)L.copy(M);else{L.lerp(M,1-Math.exp(-U*14)).normalize();const he=L.angleTo(M);he>.167&&L.lerp(M,1-(.167+.092*Math.tanh((he-.167)/.092))/he).normalize()}if(!_&&!N&&I===S.gi&&X>.46&&l.position.distanceToSquared(T)<1e-7&&L.distanceToSquared(E)<2e-8)return;const ce=_||N||!I?0:Math.min(.8,Math.exp(-U*18-7*L.distanceTo(E)-2*l.position.distanceTo(T)));E.copy(L),T.copy(l.position),I=S.gi,C.copy(z.position).addScaledVector(L,4.85),l.lookAt(C),l.updateMatrixWorld(),g.torchVP.value.copy(W).multiply(l.projectionMatrix).multiply(l.matrixWorldInverse);const Le=e.getClearColor(new Pt),it=e.getClearAlpha();if(e.setClearColor(0,0),e.setRenderTarget(u),c.update(l,!1,S.uncull),o.updateLamp(l,c,i),e.render(s,l),g.torchDepth.value=u.depthTexture,e.setClearColor(Le,it),S.gi){const he=g.bounceStep.value;m.copy(g.bounceOrigin.value),g.bounceOrigin.value.copy(z.position).addScaledVector(L,4.03).divideScalar(he).round().addScalar(-16).multiplyScalar(he),m.subVectors(g.bounceOrigin.value,m).divideScalar(he).round(),m.toArray(y.uniforms.cellShift.value),y.uniforms.retention.value=ce,y.uniforms.history.value=x[b].texture,b=1-b,k.render(e,f),P.render(e,p),y.render(e,x[b]),g.torchBounce.value=x[b].texture}}return{draw:w,uniforms:g,readBounce(){if(!P||!I||!g.torchPower.value)return null;const z=new Uint16Array(1024*32*4);e.readRenderTargetPixels(x[b],0,0,1024,32,z);let S=0,F=0,U=0;for(let N=0;N<z.length;N+=4){const _=Math.max(z[N],z[N+1],z[N+2]);if(_>=31744){U++;continue}_>1024&&S++,F=Math.max(F,_)}return{lit:S,peak:Qt.fromHalfFloat(F),nonfinite:U}}}}const Bi=`precision highp float;
precision highp int;
uniform mat4 viewMatrix,projectionMatrix;
uniform vec3 cameraPosition;
uniform float limitPerMetre;
in float position;
in vec4 fragmentData;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vColor;
out vec2 vUV;
out vec3 vLight;

// Fracture the same small index template in a different way per instance.
// Cap and side vertices share an outline to avoid cracks. The base sinks
// into the true support plane, including the continuous 1:7.5 fall.
uint noise(uint a) {
  a^=a>>16u; a*=0x7feb352du; a^=a>>15u;
  a*=0x846ca68bu; a^=a>>16u;
  return a;
}
vec4 unpackRand(uint v){
  return vec4(uvec4(v,v>>8u,v>>16u,v>>24u)&255u)/255.;
}
#include <profile>
const float rough[8]=float[](.86,.78,.85,.25,.19,.82,.67,.91);
void main(){
  int data=int(fragmentData.z),family=(data>>11)&7;
  int level=data>>14;
  vec2 xz=fragmentData.xy*.001-vec2(38.,36.);
  float y=level==1?clamp(-2.72+(xz.y+6.5)/7.5,-2.72,-1.12):level==2?4.62:level==3?-1.5:0.;
  float slope=float(level==1&&xz.y> -6.5&&xz.y<5.5)/7.5;
  float diameter=float(data&2047)*.0001;
  vec3 center=vec3(xz.x,y,xz.y);
  #if !CAST
  // Fade projected area continuously. The CPU culls only pieces that have
  // already shrunk to zero, irrespective of how a cell crosses a room.
  float cutoff=limitPerMetre*distance(center,cameraPosition);
  diameter*=smoothstep(cutoff,cutoff*2.15+.00001,diameter);
  #endif
  uint seed=uint(fragmentData.w);
  vec4 a=unpackRand(noise(seed+41u));
  vec4 b=unpackRand(noise(seed+497u));
  float turn=fragmentData.w*.0000958738;
  float c=cos(turn),s=sin(turn);
  int id=int(position);
  float height=gauge[family]*(.54+.71*b.x);
  float span=(family==5?.13:.34)+.59*a.x;
  vec2 point;
  float H,occlusion;
  #if FINE
    // Tiny shards have three low edges and an off-centre ridge.
    point=id==0?vec2(1.,-.24):id==1?vec2(-.61,-.94):
      id==2?vec2(-.83,.91):vec2(.73*a.z-.48,.45*b.z-.22);
    H=id==3?height+.11:.023;
    occlusion=id==3?.94:.43;
  #else
    int j=id%5;
    bool top=id<5;
    vec2 p=corners[j];
    p*=.63+.55*fract(float(j+3)*b.y+3.16*a.z);
    p.x+=.16*(p.y*b.w-.4);
    point=p*(top?.63+.34*a.y:1.);
    H=top?height*(.98+.77*p.x*(a.w-.5)+.74*p.y*(b.z-.5)):-.024;
    occlusion=top?.91+.08*p.x:.17;
  #endif
  vec2 offset=mat2(c,s,-s,c)*(point*vec2(.5,.5*span)*diameter);
  vWorld=center+vec3(offset.x,H*diameter+offset.y*slope,offset.y);
  #if !CAST
  vec3 color=swatch[family]*(.46+.76*a.y);
  if(family==3&&a.z>.57)color*=vec3(.14,.46,.51);
  if(family==1&&b.z>.45)color*=vec3(1.47,1.22,1.02);
  color*=mix(.67,1.,smoothstep(.004,.027,diameter));
  vColor=color*occlusion*(level==1&&y< -2.35?.64:1.);
  vNormal=vec3(0.,1.,0.);
  vUV=vWorld.xz*1.83+a.xy;
  vLight=vec3(-1.,diameter,rough[family]);
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}
`,ut=Bi.replace("#include <profile>",Hn),Vi=[0,1,3,1,2,3,2,0,3],ji=`
precision highp float;
out vec4 color;
void main(){
  vec2 d=fract(gl_FragCoord.z*vec2(1.,255.));
  color=vec4(d.x-d.y/255.,d.y,1.,1.);
}`;function Wt(e,t){let n=0,a=e.length>>2;for(;n<a;){const o=n+a>>1;(e[4*o+2]&2047)>=t?n=o+1:a=o}return n}function Wi(e,t,n){const a=new wo;a.setAttribute("position",new bo(t?[0,1,2,3]:[0,1,2,3,4,5,6,7,8,9],1)),a.setIndex(t?Vi:Xn),a.setAttribute("fragmentData",new Mo(e,4)),a.instanceCount=e.length/4;let o=65535,r=65535,i=0,h=0;for(let u=0;u<e.length;u+=4)o=Math.min(e[u],o),i=Math.max(e[u],i),r=Math.min(e[u+1],r),h=Math.max(e[u+1],h);const c=u=>n===1?Math.max(-2.72,Math.min(-1.12,-2.72+(u+6.5)/7.5)):n===2?4.62:n===3?-1.5:0,l=t?.019:.129;return a.boundingBox=new zo(new R(o*.001-38,c(r*.001-36),r*.001-36),new R(i*.001-38,c(h*.001-36),h*.001-36)).expandByScalar(l),a.boundingSphere=a.boundingBox.getBoundingSphere(new Po),a}function _i({cells:e,data:t,count:n,totals:a}){const o=[];for(const{sector:c,support:l,start:u,partition:s,end:d}of e)for(const f of[!1,!0]){const p=t.subarray((f?s:u)*4,(f?d:s)*4);if(!p.length)continue;const x=Wi(p,f,l),b=x.boundingBox,y=bn(c,b);o.push({fine:f,values:p,geometry:x,bounds:b,mask:y,outside:c==="yard"})}const r=v(1),i=v(1);let h=0;return{count:n,totals:a,get submitted(){return h},cast(c){const l=le(ut,ji,{},{defines:{FINE:0,CAST:1},side:Je});for(const u of o)u.fine||c.add(new xe(u.geometry,l));return l},attachLamp(c){const l=le(ut,`
        precision highp float;
        in vec3 vColor;
        out vec4 flux;
        void main(){flux=vec4(.81*vColor,1./gl_FragCoord.w);}
      `,{limitPerMetre:r},{defines:{FINE:0,CAST:0},side:Je});for(const u of o){if(u.fine||u.outside)continue;const s=new xe(u.geometry,l);s.frustumCulled=s.matrixAutoUpdate=!1,u.lamp=s,c.add(s)}},updateLamp(c,l,u){const s=2.8/u;r.value=s;for(const d of o){if(!d.lamp||(d.lamp.visible=!1,!l.includes(d.mask,d.bounds)))continue;const f=d.bounds.distanceToPoint(c.position);if(f>14)continue;const p=Wt(d.values,1e4*s*f);d.geometry.instanceCount=p,d.lamp.visible=p>0}},add(c,l,u,s){const d=new Map;for(const f of o){const p=Number(f.fine)+Number(f.outside)*2;if(!d.has(p)){const b=le(ut,l,{...u,...f.outside?s:{},limitPerMetre:i,exterior:v(f.outside),mirrorMap:v(null),albedoMap:v(null),normalMap:v(null),hasMap:v(!1),hasNormal:v(!1),metalness:v(0),opacity:v(1),gain:v(1)},{defines:{SURFACE:13,EDGE_FINISH:0,CAST:0,FINE:Number(f.fine),HAS_FINISH:0,LOOSE_GLAZE:0,CUTOUT:0}});b.name="Scree / "+p,d.set(p,b)}const x=new xe(f.geometry,d.get(p));x.matrixAutoUpdate=!1,x.frustumCulled=!1,x.renderOrder=f.outside?6:1,c.add(x),f.mesh=x}},update(c,l,u,s,d){const f=.5*u.height/Math.tan(c.fov*Math.PI/360),p=(s?2.45:d.quality==="low"?1.65:d.quality==="ultra"?.77:1.04)/Math.max(330,f);i.value=p,h=0;for(const{mesh:x,geometry:b,values:y,bounds:m,mask:g}of o){if(x.visible=!1,d.scree===!1||!l.includes(g,m))continue;const k=1e4*p*m.distanceToPoint(c.position);if((y[2]&2047)<k)continue;const P=Wt(y,k);x.visible=P>0,b.instanceCount=P,h+=P}}}}const Oi=e=>e.w+e.x,Gi=e=>e.w-e.x,Hi=e=>e.w+e.y,Xi=e=>e.w-e.y,Yi=e=>e.w+e.z,Ki=e=>e.w-e.z,$i=[Yi,Ki,Oi,Gi,Hi,Xi];function Zi(e,t,n,a){const[o,r,i,h]=e;let c=[[o,r],[i,r],[i,h],[o,h]].map(([l,u])=>new ae(l,t,u,1).applyMatrix4(n));for(const l of $i){if(!c.length)return;let u=c.at(-1),s=l(u);const d=[];for(const f of c){const p=l(f);s<0!=p<0&&d.push(u.clone().lerp(f,s/(s-p))),p>=0&&d.push(f),u=f,s=p}c=d}for(const l of c){const u=l.x/l.w*.5+.5,s=l.y/l.w*.5+.5;a.min.x=Math.min(a.min.x,u),a.min.y=Math.min(a.min.y,s),a.max.x=Math.max(a.max.x,u),a.max.y=Math.max(a.max.y,s)}}function Qi(e,t,n,a){const{width:o,height:r}=t,i=Math.max(0,Math.floor(o*(n.min.x-a))),h=Math.max(0,Math.floor(r*(n.min.y-a))),c=Math.min(o,Math.ceil(o*(n.max.x+a)))-i,l=Math.min(r,Math.ceil(r*(n.max.y+a)))-h;t.viewport.set(i,h,c,l),t.scissor.copy(t.viewport),t.scissorTest=!0;const u=new se().set(o/c,0,0,(o-2*i-c)/c,0,r/l,0,(r-2*h-l)/l,0,0,1,0,0,0,0,1);e.projectionMatrix.premultiply(u),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}function Ji(e,t){const n=new So(new R(0,1,0),-t-.001);n.applyMatrix4(e.matrixWorldInverse);const a=new ae(...n.normal,n.constant),r=new ae(Math.sign(a.x)||1,Math.sign(a.y)||1,1,1).applyMatrix4(e.projectionMatrixInverse).dot(a);if(r<=1e-6)return!1;a.multiplyScalar(2/r);const i=e.projectionMatrix.elements;return i[2]=a.x-i[3],i[6]=a.y-i[7],i[10]=a.z-i[11],i[14]=a.w-i[15],!0}function dt(e,t,n){return{y:e,patches:t,margin:n,map:v(null),vp:v(new se),valid:!1,cached:new se,bounds:new ko,region:v(new ae)}}function ea(){const e=[dt(0,[[-14.5,-17.5,-11.82,17.5],[-1.18,-17.5,5.5,17.5],[-11.82,-17.5,-1.18,-12.82],[-11.82,12.82,-1.18,17.5],[5.8,-10.5,10.3,10.5,Re],[-14.5,-31.5,5.5,-17.9,Lt]],.115),dt(-1.12,[[-11.5,5.5,-1.5,12.5]],.109),dt(vt,[[-11.5,-12.5,-1.5,-5.93]],.069)],t=new St,n=new se;function a(o,r,i,h,c,l=je){for(const u of e)u.map.value=null;if(i.reflections){t.copy(o,!1),t.quaternion.x*=-1,t.quaternion.z*=-1;for(const[u,s]of e.entries()){const d=r[u];if(s.visible=!1,o.position.y<=s.y+.001)continue;if(t.position.y=2*s.y-o.position.y,t.updateMatrixWorld(),t.updateProjectionMatrix(),n.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),!c&&!i.torch&&!s.torch&&s.valid&&s.cached.equals(n)){s.visible=!0;continue}s.valid=!1,s.region.value.set(0,0,0,0),s.bounds.makeEmpty();for(const y of s.patches)l&(y[4]??be)&&Zi(y,s.y,n,s.bounds);if(s.bounds.isEmpty()||(s.vp.value.copy(n),Qi(t,d,s.bounds,s.margin),!Ji(t,s.y)))continue;h(t,d,s.y);const{x:f,y:p,z:x,w:b}=d.viewport;s.region.value.set(f/d.width,p/d.height,(f+x)/d.width,(p+b)/d.height),s.visible=s.valid=!0,s.torch=i.torch,s.cached.copy(n)}for(const[u,s]of e.entries())s.visible&&(s.map.value=r[u].texture)}}return{mirrors:e,render:a}}const _t=vi.replace("#include <props>",gi).replace("#include <finish>",xi).replace("#include <handlight>",wi).replace("#include <specular>",yi),ta=`
precision highp float;
in vec3 position;
in vec2 uv;
uniform mat4 projectionMatrix,viewMatrix;
out vec2 tex;
void main(){tex=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
`,na=`
precision highp float;
in vec2 tex;
uniform sampler2D map;
uniform float cutoff;
uniform int pane;
out vec4 color;
void main(){
  float z=gl_FragCoord.z;
  if(pane>0){
    float dust=sqrt(texture(map,tex).r);
    if(pane==2&&dust<.079)discard;
    float transmit=pane==2?clamp(.65-.8*dust,.12,.79):clamp(.84-1.11*dust,.16,.89);
    color=vec4(1.,1.,transmit,1.);
    return;
  }
  if(cutoff>0. && texture(map,tex).a<cutoff)discard;
  // Retain a linearly filterable blocker depth in RG. Blue is the
  // separately accumulated transmission through overlapping glass.
  vec2 d=fract(z*vec2(1.,255.));
  color=vec4(d.x-d.y/255.,d.y,1.,1.);
}
`;function oa(e,t,n,a,o){const r=new tt,i=new Map;for(const y of t){const{userData:m,alphaTest:g,name:k}=y.material,P=k==="paneBroken"?2:k.startsWith("pane")?1:0;if(!y.shadow&&!P)continue;const q=P||g?k:"solid";i.has(q)||i.set(q,le(ta,na,{map:v(n.textures.get(m.map)??null),cutoff:v(g),pane:v(P)},{side:Je,forceSinglePass:!0,...P?{depthWrite:!1,transparent:!0,blending:on,blendSrc:gt,blendDst:Ao}:{}})),r.add(new xe(y.geometry,i.get(q)))}const h=o.cast(r),c=new Co(-28.125,28.125,15,-15,1,101),l=new R(-3.32,3.34,-7.12);c.position.copy(l).addScaledVector(ln,53),c.lookAt(l),c.updateMatrixWorld();const u=new se().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);u.multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);const s=Math.round(a*8/15),d=new en(a,s,tn);d.compareFunction=sn,d.minFilter=d.magFilter=we;const f=new kt(a,s,{depthTexture:d}),p=e.getClearColor(new Pt),x=e.getClearAlpha();e.setClearColor(16777215,1),e.setRenderTarget(f),e.render(r,c),e.setRenderTarget(null),Mi(e,f),e.setClearColor(p,x);for(const y of i.values())y.dispose();h.dispose();const b=56.25/a;return{rt:f,matrix:u,step:new cn(1/a,1/s),texel:b,right:new R().setFromMatrixColumn(c.matrixWorld,0),up:new R().setFromMatrixColumn(c.matrixWorld,1)}}const ia=ye+`
in vec2 uv;
uniform mat4 skyMatrix;
uniform vec3 cameraPosition;
out vec4 fragColor;
void main(){
  vec4 w=skyMatrix*vec4(uv*2.-1.,1.,1.);
  vec3 ray=normalize(w.xyz/w.w-cameraPosition);
  float toward=max(dot(sun,ray),0.);
  float horizon=1.-smoothstep(-.05,.72,ray.y);
  vec2 dome=ray.xz/max(ray.y+.25,.01)*.24;
  vec4 haze=texture(noiseMap,dome);
  float clouds=smoothstep(.35,.76,haze.x*.56+haze.y*.44);
  vec3 color=mix(vec3(.48,.97,2.25),vec3(2.12,2.43,2.87),horizon);
  color=mix(color,vec3(3.21,3.54,3.94),clouds*.33);
  color+=vec3(3.79,2.17,1.05)*pow(toward,7.);
  color+=vec3(17.,8.35,3.76)*pow(toward,195.);
  color+=vec3(135.,79.,27.)*smoothstep(.999926,.999966,toward);
  fragColor=vec4(color,1.);
}`;function aa(e){const n=Xt(1826),a=new We,o=new Float32Array(52800*3);for(let l=0;l<52800;l++){const u=l>=25900&&l<31700,s=l<25900;if(o[3*l]=s||u?-14.45+n()*19.94:5.86+n()*4.25,o[3*l+1]=s?-2.45+n()*11.57:.18+n()*(u?3.81:3),o[3*l+2]=s?-17.45+n()*34.9:u?-31.43+n()*13.48:-10.3+n()*20.6,l>=34600)for(let d=0;d<3;d++)o[3*l+d]=n()*12}a.setAttribute("position",new Fe(o,3));const r=ye+`
  in vec3 position;
  uniform mat4 projectionMatrix,viewMatrix;
  uniform float pxScale;
  uniform vec3 cameraPosition;
  out float alpha;
  out float cold;
  out float scratch;
  void main(){
    float phase=position.x*113.42+position.z*5.7;
    vec3 p=position+vec3(.103*cos(.28*time+phase),.148*sin(.472*time+phase),.12*sin(.22*time+phase));
    bool local=gl_VertexID>=34600;
    if(local) {
      if(torchPower<=0.){gl_Position=vec4(-2.,-2.,-2.,1.);gl_PointSize=1.;return;}
      p=mod(p-cameraPosition+6.,12.)-6.+cameraPosition;
    }
    vec4 v=viewMatrix*vec4(p,1.);
    float d=length(v.xyz);
    float sz=.41+.59*fract(phase*12.69);
    float focus=1.-smoothstep(.29,1.74,d);
    gl_PointSize=clamp(pxScale*sz*(.0058+focus*.004)/d,.76,9.+focus*13.);
    scratch=step(.93,fract(phase*.42));
    gl_Position=projectionMatrix*v;
    float sunlit=visibility((sunMatrix*vec4(p,1.)).xyz);
    float drift=smoothstep(.19,.62,d)*(1.-smoothstep(local?4.1:5.,local?5.9:14.,d));
    float glint=.33+.52*pow(abs(sin(time+phase)),8.);
    float flash=torchPower>0.?luminance(beam(torchVP*vec4(p,1.))):0.;
    float glow=flash/(1.+flash*.35);
    alpha=((local?0.:sunlit*.89)+glow)*sz*drift*glint*(1.-.7*focus);
    cold=smoothstep(.0,.24,glow);
  }`,h=le(r,`
  precision highp float;
  in float alpha;
  in float cold;
  in float scratch;
  out vec4 color;
  void main(){
    vec2 d=gl_PointCoord*2.-1.;
    vec2 wick=vec2((d.x+d.y*.28)*2.65,d.y);
    d=mix(d,wick,scratch);
    float r=dot(d,d);
    float shape=1.-smoothstep(.07,1.,r);
    color=vec4(mix(vec3(.86,.61,.32),vec3(.71,.91,1.1),cold),min(1.,alpha*shape));
  }`,e,{blending:an,transparent:!0,depthWrite:!1}),c=new rn(a,h);return c.renderOrder=10,c}function ra(e){const t=e.material.name;return e.wet===3?9:e.wet?1:t==="yardShade"||t==="courtyardContact"?11:t==="yardPaving"?12:t==="glass"?2:t.startsWith("yardLeaf")?3:t.startsWith("graf")?4:t==="paneBroken"?8:t.startsWith("pane")?5:t==="glint"?6:t==="ceiling"?10:t==="plaster"||t==="paint"||t==="damaged"?7:0}function sa(e,t,n,a){const o=new tt,r=_i(t.scree),i=oa(e,t.batches,n,a,r),h=ea(),c=Ui(e,t,n,i.rt.depthTexture,r,a<4096),l=mt.map((M,C)=>{const E=t.atlas.charts.find(S=>S.court===C);if(!E||E.missing)throw Error("Missing courtyard lighting");const{x:T,y:D,w:I,h:W}=E,{width:w,height:z}=t.atlas;return new ae(T/w,D/z,I/w,W/z)}),u={volume:v(n.garden),gridSize:v(new R(...Ke.size)),gridOrigin:v(new R(...Ke.corner)),gridStep:v(Ke.spacing),courtCharts:v(l),courtBounds:v(mt.map(M=>new ae(M.x,M.z,M.width,M.length)))},s={...c.uniforms,earlyShadow:v(!0),sun:v(ln),time:v(0),shadowPhase:v(0),shadowMap:v(i.rt.depthTexture),sunMatrix:v(i.matrix),shadowStep:v(i.step),shadowData:v(i.rt.texture),shadowTexel:v(i.texel),sunRight:v(i.right),sunUp:v(i.up),sunPower:v(new R(...Kn)),gridSize:v(new R(...Ye.size)),gridOrigin:v(new R(...Ye.corner)),gridStep:v(Ye.spacing),weather:v(n.textures.get("/surface/weather.webp")),weatherN:v(n.textures.get("/surface/weather-n.webp")),traces:v(n.textures.get("/surface/traces.webp")),drip:v(Array.from({length:3},()=>new ae(0,0,0,-12))),stepWave:v(Array.from({length:6},()=>new ae(0,0,-12,0))),hasReflection:v(!1),specularMap:v(n.textures.get("/light/specular.webp")),centers:v(Yn.map(M=>new R(...M))),environmentGain:v(1),reflectionPass:v(0),indirect:v(1),pxScale:v(1),atlas:v(n.atlas),volume:v(n.volume),noiseMap:v(n.noise),microMap:v(n.textures.get("/surface/paint-n.webp")),bleedMap:v(n.textures.get("/surface/plaster.webp"))},{mirrors:d}=h,f=Mn(e);let p=!1,x=0;for(const M of t.batches){const C=M.material,E=C.userData,T=ra(M),{family:D,path:I}=vn(C.name),W={...s,propFamily:v(D),microMap:I?v(n.textures.get(I)):s.microMap,...M.outside?u:{},mirrorMap:M.wet?d[M.wet-1].map:v(null),mirrorRegion:d[Math.max(0,M.wet-1)].region,mirrorVP:d[Math.max(0,M.wet-1)].vp,exterior:v(M.outside),albedoMap:v(n.textures.get(E.map)??null),hasMap:v(!!E.map),normalMap:v(n.textures.get(E.normalMap)??null),hasNormal:v(!!E.normalMap),normalGain:v(E.bump),gain:v(1),roughness:v(C.roughness),metalness:v(C.metalness),opacity:v(C.opacity),alphaTest:v(C.alphaTest)},w=le(mi,ye+_t,W,{defines:{SURFACE:T,EDGE_FINISH:+(T===0&&!!M.geometry.attributes.margins),LOOSE_GLAZE:Number(!M.finished&&["ivory","lagoon","tile","gallery-faience"].includes(C.name)),HAS_FINISH:Number(M.finished||T===10),CUTOUT:+(C.alphaTest>0)},side:C.side,transparent:C.transparent,depthWrite:C.depthWrite,forceSinglePass:!0});w.name=C.name;const z=new xe(M.geometry,w);z.renderOrder=C.transparent?M.order:M.outside?5:0,f.add(z,M),o.add(z)}r.add(o,ye+_t,s,u);const b=v(new se),y=le(xn,ia,{...s,skyMatrix:b},{depthWrite:!1,depthTest:!0,depthFunc:Lo}),m=new We;m.setAttribute("position",new Jt([-1,-1,0,3,-1,0,-1,3,0],3));const g=new xe(m,y);g.frustumCulled=!1,g.renderOrder=8,o.add(g);const k=aa(s),P=ki(s);o.add(k,P);let q;function L(M,C){const E=s.reflectionPass.value===1;f.update(M,E,p),r.update(M,f,C,E,q),b.value.multiplyMatrices(M.matrixWorld,M.projectionMatrixInverse),e.setRenderTarget(C),e.render(o,M)}return{scene:o,shared:s,stones:r,readBounce:c.readBounce,drop(M,C,E,T){const D=C<0?0:M<0?1:2;s.drip.value[D].set(M,C<0?vt+.002:.005,E,T)},step(M,C,E,T,D){C>vt+.02||(s.stepWave.value[x].set(M,E,T,Math.min(1.25,D*.49)),x=(x+1)%s.stepWave.value.length)},draw(M,C,E,T,D,I){q=T,p=!!T.uncull,c.draw(M,T,s.time.value,D,I),s.earlyShadow.value=T.earlyShadow!==!1,s.indirect.value=T.gi,s.environmentGain.value=T.environment,s.pxScale.value=C.height,s.reflectionPass.value=1,k.visible=P.visible=!1,h.render(M,E,T,L,I,f.mask(M)),s.reflectionPass.value=0,s.hasReflection.value=!!T.reflections,k.visible=T.dust,P.visible=s.drip.value.some(W=>s.time.value-W.w<.31),L(M,C)}}}const ca=`in vec2 uv;
out vec4 result;
uniform sampler2D depthTex;
uniform mat4 invVP;
uniform vec3 eye;
uniform vec2 pixel;
uniform float frame;
uniform float air;
uniform int steps;
uniform bool ao;
vec3 position(vec2 xy) {
  float depth=texture(depthTex,xy).r;
  vec4 p=invVP*vec4(xy*2.-1.,depth*2.-1.,1.);
  return p.xyz/p.w;
}
vec3 nearer(vec3 a,vec3 b){return dot(a,a)<dot(b,b)?a:b;}
float ambient(vec3 P,float d,vec2 coord,float jitter) {
  if(!ao||d>26.)return 1.;
  vec3 dx=nearer(position(coord+vec2(pixel.x,0.))-P,P-position(coord-vec2(pixel.x,0.)));
  vec3 dy=nearer(position(coord+vec2(0.,pixel.y))-P,P-position(coord-vec2(0.,pixel.y)));
  vec3 n=normalize(cross(dx,dy)+vec3(1e-14));
  float freq=clamp(.19/d,pixel.y*3.,.15);
  float occlusion=0.;
  float phi=jitter*6.283;
  vec2 dir=vec2(cos(phi),sin(phi));
  for(int i=0;i<12;i++){
    float s=(float(i)+.51)/12.;
    vec2 offset=dir*vec2(pixel.x/pixel.y,1.)*(freq*s*s+pixel.y*1.5);
    vec3 dp=position(coord+offset)-P;
    float q=dot(dp,dp)+.000001;
    occlusion+=max(0.,(dot(n,dp)-.0024)*inversesqrt(q)-.105)*max(0.,1.-q*5.8);
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  return 1.-min(.74,occlusion*.159);
}
void main() {
  vec2 coord=(floor(uv/pixel)+.5)*pixel;
  vec3 pos=position(coord);
  vec3 ray=pos-eye;
  float d=length(ray);
  ray/=d;
  // Stop integrating at plaster, glass, or the boundary of the dusty interior.
  float len=airDistances(eye,ray,d).x;
  float jitter=samplePhase(gl_FragCoord.yx+vec2(23.,71.),int(frame));
  float occult=ambient(pos,d,coord,jitter);
  float shaft=0.;
  if(air>0.){
    vec3 sp=(sunMatrix*vec4(eye,1.)).xyz;
    vec3 stride=(sunMatrix*vec4(ray*len/float(steps),0.)).xyz;
    sp+=stride*jitter;
    for(int i=0;i<72;i++){
      if(i>=steps)break;
      float t=(float(i)+jitter)*(len/float(steps));
      vec3 p=eye+ray*t;
      float plume=smoothstep(-2.,3.2,p.y)*smoothstep(-4.,11.4,-p.x);
      float density=.15+plume*.83+smoothstep(1.38,7.2,p.y)*.22;
      shaft+=visibility(sp)*density*smoothstep(.1,2.5,t);
      sp+=stride;
    }
    shaft*=len/float(steps);
  }
  float cone=0.;
  if(torchPower>0.){
    float farT=min(16.,len);
    int count=min(steps,28);
    vec4 origin=torchVP*vec4(eye,1.);
    vec4 line=torchVP*vec4(ray,0.);
    // Use quadratic spacing to resolve the bright air close to the lamp.
    for(int i=0;i<28;i++){
      if(i>=count)break;
      float u=(float(i)+jitter)/float(count);
      float t=farT*u*u;
      vec3 illumination=beam(origin+line*t);
      cone+=luminance(illumination)*smoothstep(.31,1.3,t)*u;
    }
    cone*=2.*farT/float(count);
  }
  result=vec4(shaft,occult,cone,d);
}
`,la=`in vec2 uv;
out vec4 result;
uniform vec3 eye;
uniform mat4 invVP,previousVP;
uniform sampler2D depthTex;
uniform sampler2D radiance;
uniform sampler2D atmosphere;
uniform sampler2D history;
uniform vec2 pixel;
uniform float stable,air;
uniform bool stationary;

vec3 airSample(float depth){
  vec2 dims=vec2(textureSize(atmosphere,0));
  vec2 xy=uv*dims-.5;
  vec2 f=fract(xy);
  vec3 total=vec3(0.);
  float sum=0.;
  for(int i=0;i<4;i++){
    vec2 offset=vec2(i&1,i>>1);
    vec4 s=texture(atmosphere,(floor(xy)+offset+.5)/dims);
    vec2 weight=mix(vec2(1.)-f,f,offset);
    float delta=(s.a-depth)/(.08+.041*depth);
    float amount=weight.x*weight.y/(1.+delta*delta);
    sum+=amount;
    total+=amount*s.rgb;
  }
  return total/max(1e-12,sum);
}
void main(){
  float z=texture(depthTex,uv).r;
  vec4 pos=invVP*vec4(uv*2.-1.,z*2.-1.,1.);
  pos/=pos.w;
  vec3 ray=pos.xyz-eye;
  float d=length(ray);
  ray/=d;
  vec3 fog=airSample(d);
  float scatter=dot(sun,ray);
  float phase=.255+.68*pow(max(0.,scatter),1.6)+.76*pow(max(0.,scatter),7.);
  float optical=air*airDistances(eye,ray,d).y;
  vec3 extinction=exp(-vec3(.006,.007,.0085)*optical);
  vec3 shafts=vec3(.0112,.0066,.0032)*phase*fog.x*air;
  vec3 freeLight=shafts+vec3(.027,.033,.039)*(1.-extinction);
  freeLight+=vec3(.00122,.00139,.00172)*fog.z*mix(.52,1.,air);
  vec3 transfer=extinction*fog.y;
  vec3 rawColor=texture(radiance,uv).rgb;
  vec3 color=transfer*rawColor+freeLight;
  if(stationary && stable>0.) {
    // All samples land on the same sensor pixel. Average once in linear
    // scene radiance before exposure, bloom, lens effects and the tone curve.
    color=mix(color,texelFetch(history,ivec2(gl_FragCoord.xy),0).rgb,stable);
  } else if(stable>0.) {
    // Reproject the current surface into the prior camera. Restrict its
    // history in radiance space to the footprint of this actual surface.
    vec4 prev=previousVP*pos;
    vec2 oldUV=prev.xy/prev.w*.5+.5;
    vec4 old=texture(history,oldUV);
    vec3 low=rawColor, high=rawColor;
    for(int i=0;i<4;i++){
      vec2 axis=i<2?vec2(1.,0.):vec2(0.,1.);
      vec3 nearColor=texture(radiance,uv+axis*pixel*(i%2==0?1.:-1.)).rgb;
      low=min(nearColor,low);
      high=max(nearColor,high);
    }
    vec3 lo=low*transfer+freeLight;
    vec3 hi=high*transfer+freeLight;
    vec3 slack=.008+.135*color+.14*(hi-lo);
    vec3 past=clamp(old.rgb,max(vec3(0.),lo-slack),hi+slack);
    float mixFactor=stable*exp(-.009*length((uv-oldUV)/pixel));
    mixFactor*=1.-smoothstep(.007,.12,abs(old.a-prev.w)/max(.3,prev.w));
    if(prev.w<0.||any(greaterThan(abs(oldUV-.5),vec2(.5))))mixFactor=0.;
    color=mix(color,past,mixFactor);
  }
  result=vec4(color,1.);
  // Clip W is positive view depth for a perspective projection.
  result.a=1./(invVP*vec4(uv*2.-1.,z*2.-1.,1.)).w;
}
`,ha=`in vec2 uv;
out vec4 result;
uniform sampler2D sceneColor,bloom0,bloom1,bloom2,bloom3,bloom4,meter;
uniform float ev,grain,distort,fringe,halo,hdr,aspect,sharpness,bodycam;
uniform vec2 blur,disc;
uniform float tick;
#ifdef RECORDING
// Offline camera only. Reconstruct the visible point at the centre of
// the exposure. Its projections in the previous and following camera give
// the shutter path, including translation, yaw, breathing and roll.
uniform mat4 invVP,beforeVP,afterVP;
uniform vec3 eye;
uniform float shutter,blackout;
vec3 exposed(vec2 st,vec2 px,out float detail){
  vec4 centre=texture(sceneColor,st);
  vec4 f=invVP*vec4(st*2.-1.,1.,1.);
  vec4 P=vec4(eye+(f.xyz-eye*f.w)*centre.a,1.);
  vec4 start=beforeVP*P,end=afterVP*P;
  vec2 v=(end.xy/max(.03,end.w)-start.xy/max(.03,start.w))*.25;
  float speed=length(v/px);
  v*=min(1.,.139/(speed*px.x+.00001));
  // A short readout delay bends verticals slightly on a whip turn.
  vec2 tap=st+v*(.112*(st.y-.5));
  float extent=length(v/px)*shutter;
  detail=1.-smoothstep(.72,4.,extent);
  if(extent<.68)return centre.rgb;
  int n=int(clamp(ceil(extent)+2.,4.,32.));
  float j=samplePhase(gl_FragCoord.xy,int(tick))-.5;
  float sum=0.;
  vec3 accum=vec3(0.);
  for(int i=0;i<32;i++){
    if(i>=n)break;
    float t=(float(i)+.5+.68*j)/float(n)-.5;
    vec4 s=textureLod(sceneColor,tap+t*shutter*v,0.);
    float outside=smoothstep(.15,.55,abs(centre.a-s.a)/(.05+centre.a));
    float w=(1.-.56*t*t)*(1.-.65*outside);
    accum+=s.rgb*w;
    sum+=w;
  }
  return accum/sum;
}
#endif
float rnd(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec3 film(vec3 x){
  // Filmic shoulder and measured, neutral shadows. The secondary shoulder
  // is kept above reference white only for the extended-range compositor.
  x=max(vec3(0.),x-.0022);
  vec3 m=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
  vec3 extra=2.3*(1.-exp(-.23*max(vec3(0.),x-.89)));
  return clamp(m+hdr*extra,0.,1.+2.4*hdr);
}
vec3 sunFlare(vec2 st,float visible){
  if(visible<.003)return vec3(0.);
  vec2 size=vec2(aspect,1.);
  vec2 d=(st-disc)*size;
  float r=length(d);
  float a=atan(d.y,d.x);
  float shape=pow(abs(cos(a*5.+.32)),38.);
  float blades=shape*.72/(1.+r*r*426.);
  float glow=.037/(r*r*235.+.019);
  vec3 color=vec3(1.,.51,.155)*(blades+glow);
  // Low-contrast internal reflections on two opposite elements.
  vec2 v=(disc-.5)*size;
  vec2 p=(st-.5)*size;
  float ring=length(p+.77*v);
  color+=vec3(.23,.45,.36)*.012*(1.-smoothstep(.028,.046,abs(ring-.073)));
  color+=vec3(.95,.49,.21)*.056*(1.-smoothstep(0.,.137,length(p-.42*v)));
  return color*visible;
}
void main(){
  vec2 p=uv*2.-1.;
  vec2 aspectScale=vec2(aspect,1.);
  float r2=dot(p*aspectScale,p*aspectScale)/dot(aspectScale,aspectScale);
  // Inverse radial distortion in sensor coordinates. Keep the centre of
  // the image sharp; chromatic offsets are limited to the outer image.
  float bend=1.+bodycam*distort*(r2+.31*r2*r2-.968);
  vec2 st=.5+.5*p*bend;
  st+=bodycam*blur*(.62*p.y);
  vec2 px=1./vec2(textureSize(sceneColor,0));
  vec2 drift=p*r2*r2*min(fringe,px.x*1.8)*bodycam;
  float crisp=1.;
  #ifdef RECORDING
  vec3 c=exposed(st,px,crisp);
  #else
  vec3 c=texture(sceneColor,st).rgb;
  if(dot(blur,blur)>px.y*px.y*.23){
    c+=texture(sceneColor,st+blur*.33).rgb;
    c+=texture(sceneColor,st-blur*.34).rgb;
    c/=3.;
  }
  #endif
  vec3 around=.25*(texture(sceneColor,st+vec2(px.x,0.)).rgb + texture(sceneColor,st-vec2(px.x,0.)).rgb
                   +texture(sceneColor,st+vec2(0.,px.y)).rgb + texture(sceneColor,st-vec2(0.,px.y)).rgb);
  c.r=mix(c.r,texture(sceneColor,st+drift).r,.67*crisp);
  c.b=mix(c.b,texture(sceneColor,st-drift).b,.72*crisp);
  vec3 high=c-around;
  c+=crisp*clamp(high*sharpness,-c*.20,c*.29);
  vec3 b=texture(bloom0,st).rgb*.26+texture(bloom1,st).rgb*.26
    +texture(bloom2,st).rgb*.22+texture(bloom3,st).rgb*.16+texture(bloom4,st).rgb*.10;
  vec4 smears=texture(noiseMap,st*aspectScale*.48);
  c+=b*(.84+.3*smears.a+.35*(smears.g-.5))*halo;
  vec3 reading=texture(meter,vec2(.5)).rgb;
  c+=sunFlare(st,reading.y)*mix(.53,1.35,bodycam);
  float overshoot=clamp((reading.x-reading.z)/max(.2,reading.x),-.5,.62);
  c*=exp2(ev+.245*bodycam*overshoot)*reading.x;
  c*=mix(1.-.16*r2,1.-.26*r2-.29*r2*r2,bodycam);
  float l=luminance(c);
  // Cool white balance at the low end preserves the amber light source.
  float toe=1.-smoothstep(.038,.43,l);
  vec3 balance=mix(vec3(1.,1.,1.02),vec3(.805,1.014,1.27),toe*bodycam);
  c=max(vec3(0.),mix(vec3(l),c,.92+.16*bodycam)*balance);
  c=film(c);
  c=pow(c,vec3(1./2.2));
  c+=vec3(-.011,.004,.021)*toe*bodycam;
  float noise=rnd(gl_FragCoord.xy+tick)-rnd(gl_FragCoord.yx-tick+14.);
  c+=noise*grain*(1.-.71*min(1.,luminance(c)))*mix(.35,1.,bodycam);
  // Soft fall-off at the physical edge of a small wide-angle lens. A
  // thin rounded housing masks the unused area beyond the image circle.
  vec2 d=abs(p*aspectScale)-aspectScale+.158*min(1.,aspect);
  float edge=min(min(st.x,st.y),min(1.-st.x,1.-st.y));
  float corner=length(max(d,vec2(0.)))-.158*min(1.,aspect);
  float bound=(1.-smoothstep(-.032,.003,corner))*smoothstep(-.003,.009,edge);
  c*=mix(1.,(.97+.03*bound)*bound,bodycam);
  // A bounded transfer through the SDR WebGL swap chain in HDR mode.
  c/=mix(1.,pow(3.4,1./2.2),hdr);
  #ifdef RECORDING
  c*=1.-blackout;
  #endif
  result=vec4(c,1.);
}
`,ua=`precision highp float;
in vec2 uv;
uniform sampler2D src;
uniform float first;
out vec4 fragColor;
void main(){
  vec2 pixel=1./vec2(textureSize(src,0));
  vec3 sum=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec3 c=texture(src,uv+vec2(i,j)*pixel*1.28).rgb;
    if(first>.5){
      float y=max(max(c.x,c.y),c.z);
      c*=smoothstep(.16,1.15,y)*min(1.,8./max(.0001,y));
    }
    sum+=c*float((2-abs(i))*(2-abs(j)));
  }
  fragColor=vec4(sum*.0625,1.);
}
`,da=`precision highp float;
uniform sampler2D src, previousMeter;
uniform float dt, torchPower;
uniform vec2 disc;
uniform mat4 torchVP,invVP;
uniform vec3 eye;
uniform int initial;
out vec4 result;
float luminance(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
void main(){
  // Highlight-weighted auto exposure. Measure the actual HDR image, with
  // a ceiling on any single light source to keep the camera from hunting.
  float total=0.,weight=0.,bright=0.,spot=0.;
  float spotWeight=0.,hot=0.,closeWeight=0.;
  for(int y=0;y<20;y++)for(int x=0;x<32;x++){
    vec2 uv=(vec2(x,y)+.5)/vec2(32.,20.);
    vec4 sampleColor=texture(src,uv);
    float l=luminance(sampleColor.rgb);
    float w=1.1-.91*length(uv-.5);
    total+=w*log2(.0025+min(l,1.96));
    bright+=w*smoothstep(.86,4.,l);
    // The light sits below and to the right of the camera. Meter the
    // projected beam itself (including wrist lag and near-field parallax)
    // so the iris follows a close white object anywhere in that cone.
    if(torchPower>0.){
      vec4 f=invVP*vec4(uv*2.-1.,1.,1.);
      vec3 p=eye+(f.xyz-eye*f.w)*sampleColor.a;
      vec4 h=torchVP*vec4(p,1.);
      vec2 offset=h.xy/max(h.w,.03)-.5;
      float wLamp=(1.-smoothstep(.085,.344,length(offset)))*step(.065,h.w);
      float near=1.-smoothstep(1.16,4.7,h.w);
      float clipped=min(l,3.8);
      spot+=wLamp*clipped;
      hot+=wLamp*clipped*clipped;
      closeWeight+=wLamp*near;
      spotWeight+=wLamp;
    }
    weight+=w;
  }
  float avg=exp2(total/weight);
  float target=clamp(pow(.104/avg,.62+(.29*(1.-smoothstep(.017,.068,avg)))),.385,7.8);
  target/=1.+.69*smoothstep(.064,.39,bright/weight);
  float protect=0.;
  if(torchPower>0.) {
    float norm=1./max(4.,spotWeight);
    float mean=spot*norm;
    float rms=sqrt(hot*norm);
    protect=smoothstep(.03,.61,closeWeight*norm);
    float limitNear=.138+.613/(.076+mix(mean,rms,.82));
    float limitFar=.68+1.23/(.064+mean);
    target=min(target,mix(limitFar,limitNear,protect));
  }
  vec3 last=texture(previousMeter,vec2(.5)).rgb;
  float adapt=1.-exp(-dt*(target>last.x?1.69:3.47+8.8*protect));
  float value=mix(last.x,target,adapt);
  // A fast iris response with a short, damped overshoot relative to the
  // slower exposure estimate. Stored independently of user compensation.
  float trail=mix(last.z,value,1.-exp(-dt*1.72));
  float sun=0.;
  if(all(lessThan(abs(disc-.5),vec2(.5)))){
    vec2 size=vec2(textureSize(src,0));
    for(int k=0;k<16;k++){
      float a=float(k)*2.39996323;
      vec2 uv=disc+vec2(cos(a),sin(a))*sqrt(float(k))*.00095*size.y/size;
      sun+=smoothstep(8.7,30.,luminance(texture(src,uv).rgb))*.0625;
    }
  }
  float visible=mix(last.y,sun,1.-exp(-dt*31.));
  result=initial>0?vec4(target,sun,target,1.):vec4(value,visible,trail,1.);
}
`,ft=cn,Ot=se,Gt=[[.5,1/3],[.25,2/3],[.75,1/9],[.125,4/9],[.625,7/9],[.375,2/9],[.875,5/9],[.0625,8/9]];function fa(e=!1){return{gi:1,air:1,ao:!0,reflections:!0,environment:1,dust:!0,exposure:0,quality:e?"low":"high",grain:.019,halo:.032,fringe:62e-5,distort:.103,sharpness:.95,bodycam:1,hdr:!1,motion:1,temporal:!0,torch:!1}}const pa={low:{maxPixels:975e3,rayScale:.333,steps:25,reflectionScale:.35},balanced:{maxPixels:37e5,rayScale:.43,steps:36,reflectionScale:.45},high:{maxPixels:1/0,rayScale:.5,steps:48,reflectionScale:.56},ultra:{maxPixels:1/0,rayScale:.66,steps:72,reflectionScale:.85}};class ma{constructor(t,n,a,o){this.renderer=t,this.settings=o;const r=o.quality==="low"?3840:7680;this.set=sa(t,n,a,Math.min(r,t.capabilities.maxTextureSize)),this.frame=0,this.main=ee(1,1,!0),this.mirror=Array.from({length:3},(l,u)=>{const s=ee(1,1,!0);return u<2&&(s.texture.generateMipmaps=!0,s.texture.minFilter=qo),s}),this.atmo=ee(),this.frames=[ee(),ee()],this.glow=Array.from({length:5},()=>ee()),this.reading=[ee(),ee()];const i={...this.set.shared,invVP:v(new Ot),previousVP:v(new Ot),pixel:v(new ft),eye:v(new R),frame:v(0),air:v(1),depthTex:v(this.main.depthTexture)};this.uniforms=i,this.volume=de(ye+ca,{...i,steps:v(48),ao:v(!0)}),this.resolve=de(ye+la,{...i,atmosphere:v(this.atmo.texture),radiance:v(this.main.texture),history:v(null),stable:v(0),stationary:v(!1)}),this.bloom=de(ua,{src:v(null),first:v(0)}),this.toDisc=new ae;const h=v(new ft),c=v(1);this.expose=de(da,{disc:h,torchVP:i.torchVP,invVP:i.invVP,eye:i.eye,torchPower:i.torchPower,src:v(null),previousMeter:v(null),dt:v(.016),initial:v(1)}),this.final=de(ye+ha,{...i,disc:h,bodycam:c,ev:v(0),sharpness:v(.95),halo:v(.12),grain:v(.025),fringe:v(73e-5),distort:v(.036),hdr:v(0),blur:v(new ft),tick:v(0),meter:v(null),sceneColor:v(null),aspect:v(1),bloom0:v(this.glow[0].texture),bloom1:v(this.glow[1].texture),bloom2:v(this.glow[2].texture),bloom3:v(this.glow[3].texture),bloom4:v(this.glow[4].texture)}),this.previousLook=new R,this.cameraDirection=new R,this.stats={},this.renderer.info.autoReset=!1}resize(t,n,a=1){const o=pa[this.settings.quality],r=this.renderer.capabilities.maxTextureSize,i=Math.min(a,r/Math.max(t,n),Math.sqrt(o.maxPixels/(t*n))),h=Math.max(2,Math.round(t*i)),c=Math.max(2,Math.round(n*i));this.width=h,this.height=c,this.renderer.setSize(h,c,!1),this.uniforms.pixel.value.set(1/h,1/c),this.final.uniforms.aspect.value=h/c,this.volume.uniforms.steps.value=o.steps;const l=(u,s=1)=>u.setSize(Math.max(1,Math.floor(h*s)),Math.max(1,Math.floor(c*s)));l(this.main),this.mirror.forEach((u,s)=>l(u,o.reflectionScale*(s===2?1:.86))),l(this.atmo,o.rayScale),this.frames.forEach(u=>l(u)),this.glow.forEach((u,s)=>l(u,1/2**(s+1))),this.uniforms.depthTex.value=this.main.depthTexture,this.reset()}invalidate(){this.cut=!0}reset(){this.frame=0,this.invalidate()}render(t,n,a,o=null){const r=this.renderer,i=this.frame,h=this.uniforms,c=o?.settings??this.settings;r.info.reset(),t.updateMatrixWorld();const l=Gt[i%Gt.length];if(t.updateProjectionMatrix(),c.temporal){if(t.projectionMatrix.elements[8]+=2*(o?o.offset[0]:l[0]-.45)/this.width,t.projectionMatrix.elements[9]+=2*(o?o.offset[1]:l[1]-.5)/this.height,o){const g=t.projectionMatrix.elements;g[8]-=o.shiftX*g[0],g[9]-=o.shiftY*g[5]}t.projectionMatrixInverse.copy(t.projectionMatrix).invert()}h.time.value=n,h.frame.value=i%1024,h.shadowPhase.value=c.temporal?i%8:0,h.air.value=c.air,h.eye.value.copy(t.position),h.invVP.value.multiplyMatrices(t.matrixWorld,t.projectionMatrixInverse),this.set.draw(t,this.main,this.mirror,c,a,!i||this.cut),this.volume.uniforms.ao.value=c.ao,this.volume.render(r,this.atmo);const u=i%2,s=1-u,d=this.frames[u];if(this.resolve.uniforms.history.value=this.frames[s].texture,this.resolve.uniforms.stationary.value=!!o,this.resolve.uniforms.stable.value=i&&!this.cut&&c.temporal?Math.min(i/(i+1),o?1:.73):0,this.resolve.render(r,d),o&&!o.last){this.cut=!1,this.frame++;return}h.previousVP.value.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse);const f=this.expose.uniforms,p=this.toDisc.set(...h.sun.value,0);p.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix),p.w>.01?f.disc.value.set(p.x/p.w*.5+.5,p.y/p.w*.5+.5):f.disc.value.set(-4,-4),this.final.uniforms.bodycam.value=c.bodycam,f.src.value=d.texture,f.previousMeter.value=this.reading[s].texture,f.initial.value=i&&!o?0:1,f.dt.value=a,this.expose.render(r,this.reading[u]);let x=d;for(const g of this.glow)this.bloom.uniforms.src.value=x.texture,this.bloom.uniforms.first.value=x===d?1:0,this.bloom.render(r,g),x=g;const b=this.final.uniforms;b.sceneColor.value=d.texture,b.meter.value=this.reading[u].texture,b.tick.value=(n*30|0)%32768,b.ev.value=c.exposure,b.hdr.value=c.hdr?1:0;for(const g of["halo","grain","fringe","distort","sharpness"])b[g].value=c[g];t.getWorldDirection(this.cameraDirection);const y=this.previousLook.transformDirection(t.matrixWorldInverse),m=b.blur.value;i&&a>0?m.set(y.x/t.aspect,y.y).multiplyScalar(Math.min(.51,.0021/a)*c.motion).clampLength(0,.004):m.set(0,0),this.previousLook.copy(this.cameraDirection),this.final.render(r),this.stats={draws:r.info.render.calls,triangles:r.info.render.triangles,textures:r.info.memory.textures,resolution:[this.width,this.height]},this.cut=!1,this.frame++}}const va=`
@group(0) @binding(0) var frame: texture_2d<f32>;

@vertex fn vertex(@builtin(vertex_index) n: u32) -> @builtin(position) vec4f {
  let uv = vec2f(f32((n<<1u)&2u),f32(n&2u));
  return vec4f(uv*2.-vec2f(1.),0.,1.);
}

@fragment fn present(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let signal = textureLoad(frame, vec2i(pos.xy), 0).rgb;
  let scale = pow(3.4,1./2.2);
  return vec4f(signal * scale, 1.);
}
`;async function ga(e,t,n){if(!navigator.gpu||!isSecureContext)return null;const a=await navigator.gpu.requestAdapter({powerPreference:"high-performance"});if(!a)return null;const o=t.getContext("webgpu");if(!o||typeof o.getConfiguration!="function")return null;const r=await a.requestDevice(),i="rgba16float",{RENDER_ATTACHMENT:h,COPY_SRC:c,COPY_DST:l,TEXTURE_BINDING:u}=GPUTextureUsage;if(r.pushErrorScope("validation"),o.configure({device:r,format:i,colorSpace:"srgb",alphaMode:"opaque",usage:h|c,toneMapping:{mode:"extended"}}),await r.popErrorScope()||o.getConfiguration()?.toneMapping?.mode!=="extended")return o.unconfigure(),r.destroy(),null;const d=r.createShaderModule({code:va}),f=await r.createRenderPipelineAsync({layout:"auto",vertex:{module:d,entryPoint:"vertex"},fragment:{module:d,entryPoint:"present",targets:[{format:i}]}});let p,x,b=!0;function y(g){b&&(b=!1,console.warn("Disabling extended-range presentation",g?.message),t.hidden=!0,n())}r.lost.then(y),r.addEventListener("uncapturederror",g=>y(g.error));function m(g=!1){if(b)try{const k=e.width,P=e.height;(!p||p.width!==k||p.height!==P)&&(t.width=k,t.height=P,p?.destroy(),p=r.createTexture({size:[k,P],format:"rgba8unorm",usage:u|l|h}),x=r.createBindGroup({layout:f.getBindGroupLayout(0),entries:[{binding:0,resource:p.createView()}]})),r.queue.copyExternalImageToTexture({source:e},{texture:p,colorSpace:"srgb"},[k,P]);const q=o.getCurrentTexture(),L=r.createCommandEncoder(),M=L.beginRenderPass({colorAttachments:[{view:q.createView(),loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});M.setPipeline(f),M.setBindGroup(0,x),M.draw(3),M.end();let C;const E=Math.ceil(k*8/256)*256;if(g&&(C=r.createBuffer({size:E*P,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),L.copyTextureToBuffer({texture:q},{buffer:C,bytesPerRow:E},[k,P])),r.queue.submit([L.finish()]),t.hidden=!1,C)return(async()=>{await C.mapAsync(GPUMapMode.READ);const T=new Uint16Array(C.getMappedRange());let D=0,I=0;for(let W=0;W<P;W++)for(let w=0;w<k;w++){const z=W*E/2+w*4,S=Math.max(T[z],T[z+1],T[z+2]);S>15360&&D++,I=Math.max(I,S)}return C.unmap(),C.destroy(),{format:i,mode:o.getConfiguration().toneMapping.mode,overWhite:D,pixels:k*P,peak:(1+(I&1023)/1024)*2**((I>>10)-15)}})()}catch(k){y(k)}}return{draw:m,hide(){t.hidden=!0}}}const A=e=>document.getElementById(e),me=A("world"),ue=new URLSearchParams(location.search),$e=matchMedia("(pointer:coarse)").matches,j=fa($e),ge=ue.has("qa"),zn=!(ue.has("clean")||ge);let Ht,qe=!1,Be;const zt="afterlight-recover";function xa(){try{const e=JSON.parse(sessionStorage.getItem(zt));if(sessionStorage.removeItem(zt),e&&Date.now()-e.time<12e4)return e}catch{}}const Ze=ge?null:xa();function ya(e){e.preventDefault(),qe=!0,Be?.pause();for(const t of["intro","panel","edr","pause","torch-toggle"])A(t).hidden=!0;if(A("loading").textContent="Graphics interrupted. Reopening the pool…",A("loader").hidden=!1,A("reopen").hidden=!1,!ge&&Be){const{x:t,y:n,z:a}=Be.position,{yaw:o,pitch:r}=Be.motion;try{sessionStorage.setItem(zt,JSON.stringify({time:Date.now(),pose:{x:t,y:n,z:a,yaw:o,pitch:r},torch:j.torch}))}catch{}}}me.addEventListener("webglcontextlost",ya);me.addEventListener("webglcontextrestored",()=>{!ge&&!Ze?location.reload():A("loading").textContent="Graphics interrupted. Reload to try again."});A("reopen").onclick=()=>location.reload();function pt(e){zn&&(A("toast").textContent=e,A("toast").classList.add("show"),clearTimeout(Ht),Ht=setTimeout(()=>A("toast").classList.remove("show"),1350))}function wa(){return new Promise((e,t)=>{const n=new Worker(new URL(""+new URL("scree.worker-0HoopEZn.js",import.meta.url).href,import.meta.url),{type:"module"});n.onmessage=({data:a})=>{n.terminate(),e(a)},n.onerror=a=>{n.terminate(),t(a)},n.postMessage(null)}).catch(async()=>(await Do(async()=>{const{buildScree:e}=await import("./pool-CH1glMD5.js").then(t=>t.a1);return{buildScree:e}},__vite__mapDeps([0,1,2,3]),import.meta.url)).buildScree())}async function ba(){["high","low","balanced","ultra"].includes(ue.get("quality"))&&(j.quality=ue.get("quality"));const e=new Ln({canvas:me,alpha:!1,antialias:!1,powerPreference:"high-performance",preserveDrawingBuffer:ge});if(!e.extensions.has("EXT_color_buffer_float")&&!e.extensions.has("EXT_color_buffer_half_float"))throw Error("This scene needs a browser with floating-point WebGL 2 color buffers.");const t=new St(69,1,.038,148),n=await fetch("./light/charts.json",{cache:"no-cache"}).then(w=>w.json()),a=wa(),o=Bo(n);o.atlas.missing&&console.info("New faces using volume lighting",o.atlas.missing),A("progress").style.width="14%",A("loading").textContent="Loading surfaces and light";const r=await si(o,e,w=>{A("progress").style.width=14+70*w+"%"},$e&&j.quality==="low");if(qe)return;o.streams=hi(o),o.scree=await a,A("loading").textContent="Developing the first frame";const i=new ma(e,o,r,j);let h=!1,c=!1,l=!1,u=0,s=performance.now(),d=0;const f=new oi(t,me,o.blockers,Eo,w=>{h=w,c=!w,document.body.classList.toggle("active",w),A("panel").hidden=w,A("intro").hidden=!0,A("pause").hidden=A("torch-toggle").hidden=!(w&&$e),w&&me.focus()});Be=f,Ze?.pose&&f.teleport(Ze.pose),f.onStep=(w,z,S,F,U)=>i.set.step(w,S,z,u,U),f.onDrip=(w,z,S)=>i.set.drop(w,S,z,u);const p=[[-7.71,-2.645,-8.49],[-9.57,.025,-24.65],[4.2,.025,-28.45]];let x=1.5,b=0,y=null,m=null;const g=matchMedia("(dynamic-range: high)");function k(){j.hdr=!!y&&(m??g.matches),j.hdr||y?.hide(),A("hdr").disabled=!y,A("hdr").checked=j.hdr,A("display").textContent="16-bit scene · "+(j.hdr?"Extended HDR output":y?"SDR output":"SDR tone mapping"),d=0}function P(){y=null,k()}async function q(){if(!y&&(g.matches||ge||ue.has("hdr")))try{y=await ga(me,A("edr"),P)}catch(w){console.warn("Extended HDR unavailable",w.message)}k()}ue.has("hdr")&&(m=ue.get("hdr")!=="0"),g.addEventListener("change",q),A("hdr").onchange=w=>{m=w.target.checked,k()};const L=()=>{t.aspect=innerWidth/innerHeight,t.fov=t.aspect<1?83:74,i.resize(innerWidth,innerHeight,devicePixelRatio);const w=Math.abs(i.width-innerWidth*devicePixelRatio)<1.1;A("dimensions").textContent=i.width+" × "+i.height+(w?" · Native":" · Scaled"),d=0};L(),window.addEventListener("resize",L);function M(){matchMedia("(resolution: "+devicePixelRatio+"dppx)").addEventListener("change",()=>{L(),M()},{once:!0})}M();function C(w){if(h&&f.update(w),u+=w,h&&!f.audio&&u>x){const z=p[b%3];i.set.drop(...z,u),x=u+1.63+Math.sin(++b*1.617)*.97}i.render(t,u,w),j.hdr&&y.draw()}let E=0;function T(w){if(requestAnimationFrame(T),qe||document.hidden||l||(d||(E=w),!h&&d>15&&(c||w-E>6500||w-s<1e3/12)))return;const z=Math.max(5e-4,Math.min(.1,(w-s)/1e3));s=w,d=h?0:d+1,C(z)}function D(){!h&&!l&&!qe&&f.start()}function I(){h&&f.pause(),c=!0,d=0,A("intro").hidden=!0,A("panel").hidden=!1,A("resume").textContent=u>1?"Resume":"Explore"}A("still").onclick=async()=>{if(l||h)return;l=!0;const w=A("panel");w.setAttribute("aria-busy","true"),w.inert=!0;try{const z=await Bt(i,t,u,{samples:8,type:"image/jpeg",quality:.96,onProgress:(F,U)=>{A("shutter").textContent="Saving "+F+" / "+U}}),S=document.createElement("a");S.href=URL.createObjectURL(z),S.download="Afterlight-"+new Date().toISOString().slice(0,19).replaceAll(":","-")+".jpg",S.click(),setTimeout(()=>URL.revokeObjectURL(S.href),3e4)}catch(z){pt(z.message)}finally{w.inert=!1,w.removeAttribute("aria-busy"),A("shutter").textContent="Save still",l=!1,d=0}},A("enter").onclick=D,A("resume").onclick=D,A("controls").onclick=I,A("pause").onclick=I,A("close").onclick=D;function W(w){j.torch=w,A("torch").checked=w,A("torch-toggle").setAttribute("aria-pressed",String(w)),f.flashlight(w),i.invalidate(),d=0}A("torch").onchange=w=>W(w.target.checked),A("torch-toggle").onclick=()=>{W(!j.torch),me.focus()},A("reset").onclick=()=>{f.reset(),W(!1),i.reset(),D()},(ue.has("torch")||Ze?.torch)&&W(!0),me.addEventListener("click",()=>{h||D()}),A("quality").value=j.quality,A("quality").onchange=w=>{j.quality=w.target.value,L()},A("sharpness").oninput=w=>{j.sharpness=+w.target.value,d=0},A("bodycam").oninput=w=>{j.bodycam=+w.target.value,d=0},A("motion").oninput=w=>{j.motion=+w.target.value,f.setMotion(j.motion)},A("exposure").oninput=w=>{j.exposure=+w.target.value,A("stops").textContent=(j.exposure>0?"+":"")+j.exposure+" EV",d=0},A("sound").onchange=w=>f.setAudio(w.target.checked);for(const w of["gi","air","reflections"])A(w).onchange=z=>{j[w]=+z.target.checked,i.invalidate(),d=0};await q(),$e&&(A("guide").textContent="Drag left side to walk · Drag right side to look",A("keys").textContent=A("guide").textContent),document.addEventListener("keydown",w=>{qe||l||w.repeat||w.metaKey||w.altKey||w.ctrlKey||(w.code==="Escape"&&!h&&!c&&I(),!w.target.matches("input,select,button")&&((w.code==="Enter"||w.code==="Space")&&!h&&(w.preventDefault(),D()),w.code==="KeyG"&&(j.gi=1-j.gi,A("gi").checked=!!j.gi,i.invalidate(),d=0,pt(j.gi?"Bounced light on":"Bounced light off")),(w.code==="KeyF"&&!w.shiftKey||w.code==="KeyL")&&(w.preventDefault(),W(!j.torch)),w.code==="KeyF"&&w.shiftKey&&(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>pt("Full screen unavailable")))))}),A("progress").style.width="95%",await new Promise(w=>requestAnimationFrame(w)),!qe&&(C(0),A("loader").hidden=!0,A("intro").hidden=!zn,ge&&(window.afterlight={world:o,renderer:e,camera:t,pipeline:i,walker:f,s:j,draw:C,photograph:(w,z)=>Bt(i,t,w,z),async checkHDR(){if(!y)return null;const w=j.hdr;j.hdr=!0,i.render(t,u,1/60);const z=await y.draw(!0);return j.hdr=w,w||y.hide(),z},pose(w,z,S,F,U,N=0){t.position.set(w,z,S),t.rotation.set(U,F,N,"YXZ"),i.reset()},render(w=1,z=1/60){for(let S=0;S<w;S++)C(z);return i.stats},resize:L}),(!ge||ue.has("auto"))&&requestAnimationFrame(T),console.info("Afterlight ready",o.summary,i.stats))}ba().catch(e=>{console.error(e),A("loading").textContent=e.message,A("reopen").hidden=!1,A("loader").hidden=!1});
