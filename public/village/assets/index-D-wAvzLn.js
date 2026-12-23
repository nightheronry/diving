(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=1e3,t=1001,n=1002,r=1003,i=1004,a=1005,o=1006,s=1007,c=1008,l=1008,u=1009,d=1010,f=1011,p=1012,m=1013,h=1014,g=1015,_=1016,v=1017,y=1018,b=1020,x=35902,S=35899,C=1021,w=1022,T=1023,E=1026,D=1027,O=1028,k=1029,A=1030,j=1031,M=1033,N=33776,P=33777,ee=33778,F=33779,te=35840,I=35841,ne=35842,re=35843,ie=36196,ae=37492,oe=37496,L=37488,se=37489,ce=37490,le=37491,ue=37808,de=37809,fe=37810,pe=37811,me=37812,he=37813,ge=37814,_e=37815,ve=37816,ye=37817,be=37818,xe=37819,Se=37820,Ce=37821,we=36492,Te=36494,Ee=36495,et=36283,tt=36284,nt=36285,rt=36286,it=2300,R=2301,at=2302,ot=2303,st=2400,z=2401,ct=2402,B=3200,lt=`srgb`,V=`srgb-linear`,ut=`linear`,dt=`srgb`,ft=7680,pt=35044,mt=35048,ht=2e3;function gt(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function _t(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function vt(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function yt(){let e=vt(`canvas`);return e.style.display=`block`,e}var bt={};function xt(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function St(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function H(...e){e=St(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function U(...e){e=St(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Ct(...e){let t=e.join(` `);t in bt||(bt[t]=!0,H(...e))}function wt(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var Tt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Et=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},en=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),tn=Math.PI/180,nn=180/Math.PI;function rn(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(en[e&255]+en[e>>8&255]+en[e>>16&255]+en[e>>24&255]+`-`+en[t&255]+en[t>>8&255]+`-`+en[t>>16&15|64]+en[t>>24&255]+`-`+en[n&63|128]+en[n>>8&255]+`-`+en[n>>16&255]+en[n>>24&255]+en[r&255]+en[r>>8&255]+en[r>>16&255]+en[r>>24&255]).toLowerCase()}function W(e,t,n){return Math.max(t,Math.min(n,e))}function an(e,t){return(e%t+t)%t}function on(e,t,n){return(1-n)*e+n*t}function sn(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function cn(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function ln(e,t){if(t.constructor===Float32Array)return e;let n=cn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function un(e,t){if(t.constructor===Float32Array)return e;let n=cn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var G=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=W(this.x,e.x,t.x),this.y=W(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=W(this.x,e,t),this.y=W(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(W(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},dn=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:H(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(W(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},K=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(pn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(pn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=W(this.x,e.x,t.x),this.y=W(this.y,e.y,t.y),this.z=W(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=W(this.x,e,t),this.y=W(this.y,e,t),this.z=W(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return fn.copy(this).projectOnVector(e),this.sub(fn)}reflect(e){return this.sub(fn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(W(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},fn=new K,pn=new dn,q=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Ct(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(mn.makeScale(e,t)),this}rotate(e){return Ct(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(mn.makeRotation(-e)),this}translate(e,t){return Ct(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(mn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},mn=new q,hn=new q().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),gn=new q().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),J=function(){let e={enabled:!0,workingColorSpace:V,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_n(e.r),e.g=_n(e.g),e.b=_n(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=vn(e.r),e.g=vn(e.g),e.b=vn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?ut:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[V]:{primaries:t,whitePoint:r,transfer:ut,toXYZ:hn,fromXYZ:gn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:lt},outputColorSpaceConfig:{drawingBufferColorSpace:lt}},[lt]:{primaries:t,whitePoint:r,transfer:dt,toXYZ:hn,fromXYZ:gn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:lt}}}),e}();function _n(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function vn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var yn,bn=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{yn===void 0&&(yn=vt(`canvas`)),yn.width=e.width,yn.height=e.height;let t=yn.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=yn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=vt(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_n(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_n(t[e]/255)*255):t[e]=_n(t[e]);return{data:t,width:e.width,height:e.height}}return H(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},xn=0,Sn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xn++}),this.uuid=rn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Cn(r[t].image)):e.push(Cn(r[t]))}else e=Cn(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Cn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?bn.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(H(`Texture: Unable to serialize Texture.`),{})}var wn=0,Tn=new K,En=class r extends Et{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,i=t,a=t,s=o,l=c,d=T,f=u,p=r.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wn++}),this.uuid=rn(),this.name=``,this.source=new Sn(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=s,this.minFilter=l,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new G(0,0),this.repeat=new G(1,1),this.center=new G(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new q,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Tn).x}get height(){return this.source.getSize(Tn).y}get depth(){return this.source.getSize(Tn).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){H(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?H(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};En.DEFAULT_IMAGE=null,En.DEFAULT_MAPPING=300,En.DEFAULT_ANISOTROPY=1;var er=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=W(this.x,e.x,t.x),this.y=W(this.y,e.y,t.y),this.z=W(this.z,e.z,t.z),this.w=W(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=W(this.x,e,t),this.y=W(this.y,e,t),this.z=W(this.z,e,t),this.w=W(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},tr=class extends Et{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:o,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new er(0,0,e,t),this.scissorTest=!1,this.viewport=new er(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new En({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:o,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Sn(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},nr=class extends tr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},rr=class extends En{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},ir=class extends En{constructor(e=null,n=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Y=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ar.setFromMatrixColumn(e,0).length(),i=1/ar.setFromMatrixColumn(e,1).length(),a=1/ar.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(sr,e,cr)}lookAt(e,t,n){let r=this.elements;return dr.subVectors(e,t),dr.lengthSq()===0&&(dr.z=1),dr.normalize(),lr.crossVectors(n,dr),lr.lengthSq()===0&&(Math.abs(n.z)===1?dr.x+=1e-4:dr.z+=1e-4,dr.normalize(),lr.crossVectors(n,dr)),lr.normalize(),ur.crossVectors(dr,lr),r[0]=lr.x,r[4]=ur.x,r[8]=dr.x,r[1]=lr.y,r[5]=ur.y,r[9]=dr.y,r[2]=lr.z,r[6]=ur.z,r[10]=dr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],ee=r[11],F=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*ee,i[12]=a*w+o*O+s*M+c*F,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*ee,i[13]=l*w+u*O+d*M+f*F,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*ee,i[14]=p*w+m*O+h*M+g*F,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*ee,i[15]=_*w+v*O+y*M+b*F,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ar.set(r[0],r[1],r[2]).length(),o=ar.set(r[4],r[5],r[6]).length(),s=ar.set(r[8],r[9],r[10]).length();i<0&&(a=-a),or.copy(this);let c=1/a,l=1/o,u=1/s;return or.elements[0]*=c,or.elements[1]*=c,or.elements[2]*=c,or.elements[4]*=l,or.elements[5]*=l,or.elements[6]*=l,or.elements[8]*=u,or.elements[9]*=u,or.elements[10]*=u,t.setFromRotationMatrix(or),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=ht,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=ht,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ar=new K,or=new Y,sr=new K(0,0,0),cr=new K(1,1,1),lr=new K,ur=new K,dr=new K,fr=new Y,pr=new dn,mr=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(W(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-W(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(W(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-W(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(W(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-W(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:H(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return fr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(fr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return pr.setFromEuler(this),this.setFromQuaternion(pr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};mr.DEFAULT_ORDER=`XYZ`;var hr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},gr=0,_r=new K,vr=new dn,yr=new Y,br=new K,xr=new K,Sr=new K,Cr=new dn,wr=new K(1,0,0),Tr=new K(0,1,0),Er=new K(0,0,1),ei={type:`added`},ti={type:`removed`},ni={type:`childadded`,child:null},ri={type:`childremoved`,child:null},ii=class e extends Et{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gr++}),this.uuid=rn(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new K,n=new mr,r=new dn,i=new K(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Y},normalMatrix:{value:new q}}),this.matrix=new Y,this.matrixWorld=new Y,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new hr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vr.setFromAxisAngle(e,t),this.quaternion.multiply(vr),this}rotateOnWorldAxis(e,t){return vr.setFromAxisAngle(e,t),this.quaternion.premultiply(vr),this}rotateX(e){return this.rotateOnAxis(wr,e)}rotateY(e){return this.rotateOnAxis(Tr,e)}rotateZ(e){return this.rotateOnAxis(Er,e)}translateOnAxis(e,t){return _r.copy(e).applyQuaternion(this.quaternion),this.position.add(_r.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(wr,e)}translateY(e){return this.translateOnAxis(Tr,e)}translateZ(e){return this.translateOnAxis(Er,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(yr.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?br.copy(e):br.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),xr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yr.lookAt(xr,br,this.up):yr.lookAt(br,xr,this.up),this.quaternion.setFromRotationMatrix(yr),r&&(yr.extractRotation(r.matrixWorld),vr.setFromRotationMatrix(yr),this.quaternion.premultiply(vr.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(U(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ei),ni.child=e,this.dispatchEvent(ni),ni.child=null):U(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ti),ri.child=e,this.dispatchEvent(ri),ri.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),yr.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),yr.multiply(e.parent.matrixWorld)),e.applyMatrix4(yr),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ei),ni.child=e,this.dispatchEvent(ni),ni.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,e,Sr),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,Cr,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};ii.DEFAULT_UP=new K(0,1,0),ii.DEFAULT_MATRIX_AUTO_UPDATE=!0,ii.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ai=class extends ii{constructor(){super(),this.isGroup=!0,this.type=`Group`}},oi={type:`move`},si=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ai,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ai,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ai,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(oi)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ai;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ci={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},li={h:0,s:0,l:0},ui={h:0,s:0,l:0};function di(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var fi=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=lt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,J.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=J.workingColorSpace){return this.r=e,this.g=t,this.b=n,J.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=J.workingColorSpace){if(e=an(e,1),t=W(t,0,1),n=W(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=di(i,r,e+1/3),this.g=di(i,r,e),this.b=di(i,r,e-1/3)}return J.colorSpaceToWorking(this,r),this}setStyle(e,t=lt){function n(t){t!==void 0&&parseFloat(t)<1&&H(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:H(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);H(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=lt){let n=ci[e.toLowerCase()];return n===void 0?H(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_n(e.r),this.g=_n(e.g),this.b=_n(e.b),this}copyLinearToSRGB(e){return this.r=vn(e.r),this.g=vn(e.g),this.b=vn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=lt){return J.workingToColorSpace(pi.copy(this),e),Math.round(W(pi.r*255,0,255))*65536+Math.round(W(pi.g*255,0,255))*256+Math.round(W(pi.b*255,0,255))}getHexString(e=lt){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=J.workingColorSpace){J.workingToColorSpace(pi.copy(this),t);let n=pi.r,r=pi.g,i=pi.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=J.workingColorSpace){return J.workingToColorSpace(pi.copy(this),t),e.r=pi.r,e.g=pi.g,e.b=pi.b,e}getStyle(e=lt){J.workingToColorSpace(pi.copy(this),e);let t=pi.r,n=pi.g,r=pi.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(li),this.setHSL(li.h+e,li.s+t,li.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(li),e.getHSL(ui);let n=on(li.h,ui.h,t),r=on(li.s,ui.s,t),i=on(li.l,ui.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},pi=new fi;fi.NAMES=ci;var mi=class extends ii{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new mr,this.environmentIntensity=1,this.environmentRotation=new mr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},hi=new K,gi=new K,_i=new K,vi=new K,yi=new K,bi=new K,xi=new K,Si=new K,Ci=new K,wi=new K,Ti=new er,Ei=new er,ea=new er,ta=class e{constructor(e=new K,t=new K,n=new K){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),hi.subVectors(e,t),r.cross(hi);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){hi.subVectors(r,t),gi.subVectors(n,t),_i.subVectors(e,t);let a=hi.dot(hi),o=hi.dot(gi),s=hi.dot(_i),c=gi.dot(gi),l=gi.dot(_i),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,vi)!==null&&vi.x>=0&&vi.y>=0&&vi.x+vi.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,vi)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,vi.x),s.addScaledVector(a,vi.y),s.addScaledVector(o,vi.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Ti.setScalar(0),Ei.setScalar(0),ea.setScalar(0),Ti.fromBufferAttribute(e,t),Ei.fromBufferAttribute(e,n),ea.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Ti,i.x),a.addScaledVector(Ei,i.y),a.addScaledVector(ea,i.z),a}static isFrontFacing(e,t,n,r){return hi.subVectors(n,t),gi.subVectors(e,t),hi.cross(gi).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return hi.subVectors(this.c,this.b),gi.subVectors(this.a,this.b),hi.cross(gi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;yi.subVectors(r,n),bi.subVectors(i,n),Si.subVectors(e,n);let s=yi.dot(Si),c=bi.dot(Si);if(s<=0&&c<=0)return t.copy(n);Ci.subVectors(e,r);let l=yi.dot(Ci),u=bi.dot(Ci);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(yi,a);wi.subVectors(e,i);let f=yi.dot(wi),p=bi.dot(wi);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(bi,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return xi.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(xi,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(yi,a).addScaledVector(bi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},na=class{constructor(e=new K(1/0,1/0,1/0),t=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ia.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ia.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ia.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,ia):ia.fromBufferAttribute(r,t),ia.applyMatrix4(e.matrixWorld),this.expandByPoint(ia);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),aa.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),aa.copy(e.boundingBox)),aa.applyMatrix4(e.matrixWorld),this.union(aa)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ia),ia.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(fa),pa.subVectors(this.max,fa),oa.subVectors(e.a,fa),sa.subVectors(e.b,fa),ca.subVectors(e.c,fa),la.subVectors(sa,oa),ua.subVectors(ca,sa),da.subVectors(oa,ca);let t=[0,-la.z,la.y,0,-ua.z,ua.y,0,-da.z,da.y,la.z,0,-la.x,ua.z,0,-ua.x,da.z,0,-da.x,-la.y,la.x,0,-ua.y,ua.x,0,-da.y,da.x,0];return!ga(t,oa,sa,ca,pa)||(t=[1,0,0,0,1,0,0,0,1],!ga(t,oa,sa,ca,pa))?!1:(ma.crossVectors(la,ua),t=[ma.x,ma.y,ma.z],ga(t,oa,sa,ca,pa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ia).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ia).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(ra[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ra[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ra[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ra[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ra[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ra[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ra[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ra[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ra)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ra=[new K,new K,new K,new K,new K,new K,new K,new K],ia=new K,aa=new na,oa=new K,sa=new K,ca=new K,la=new K,ua=new K,da=new K,fa=new K,pa=new K,ma=new K,ha=new K;function ga(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ha.fromArray(e,a);let o=i.x*Math.abs(ha.x)+i.y*Math.abs(ha.y)+i.z*Math.abs(ha.z),s=t.dot(ha),c=n.dot(ha),l=r.dot(ha);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var _a=function(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),r=new Uint32Array(512),i=new Uint32Array(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(r[e]=0,r[e|256]=32768,i[e]=24,i[e|256]=24):t<-14?(r[e]=1024>>-t-14,r[e|256]=1024>>-t-14|32768,i[e]=-t-1,i[e|256]=-t-1):t<=15?(r[e]=t+15<<10,r[e|256]=t+15<<10|32768,i[e]=13,i[e|256]=13):t<128?(r[e]=31744,r[e|256]=64512,i[e]=24,i[e|256]=24):(r[e]=31744,r[e|256]=64512,i[e]=13,i[e|256]=13)}let a=new Uint32Array(2048),o=new Uint32Array(64),s=new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,a[e]=t|n}for(let e=1024;e<2048;++e)a[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)o[e]=e<<23;o[31]=0x47800000,o[32]=0x80000000;for(let e=33;e<63;++e)o[e]=0x80000000+(e-32<<23);o[63]=0xc7800000;for(let e=1;e<64;++e)e!==32&&(s[e]=1024);return{floatView:t,uint32View:n,baseTable:r,shiftTable:i,mantissaTable:a,exponentTable:o,offsetTable:s}}();function va(e){Math.abs(e)>65504&&H(`DataUtils.toHalfFloat(): Value out of range.`),e=W(e,-65504,65504),_a.floatView[0]=e;let t=_a.uint32View[0],n=t>>23&511;return _a.baseTable[n]+((t&8388607)>>_a.shiftTable[n])}function ya(e){let t=e>>10;return _a.uint32View[0]=_a.mantissaTable[_a.offsetTable[t]+(e&1023)]+_a.exponentTable[t],_a.floatView[0]}var ba=class{static toHalfFloat(e){return va(e)}static fromHalfFloat(e){return ya(e)}},xa=new K,Sa=new G,Ca=0,wa=class extends Et{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ca++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=pt,this.updateRanges=[],this.gpuType=g,this.version=0,this._normalizationScale=e===void 0?void 0:cn(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Sa.fromBufferAttribute(this,t),Sa.applyMatrix3(e),this.setXY(t,Sa.x,Sa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.applyMatrix3(e),this.setXYZ(t,xa.x,xa.y,xa.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.applyMatrix4(e),this.setXYZ(t,xa.x,xa.y,xa.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.applyNormalMatrix(e),this.setXYZ(t,xa.x,xa.y,xa.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.transformDirection(e),this.setXYZ(t,xa.x,xa.y,xa.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?ln(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?un(e,this.array):Math.round(e*t)}},Ta=class extends wa{constructor(e,t,n){super(new Int8Array(e),t,n)}},Ea=class extends wa{constructor(e,t,n){super(new Uint8Array(e),t,n)}},eo=class extends wa{constructor(e,t,n){super(new Uint16Array(e),t,n)}},to=class extends wa{constructor(e,t,n){super(new Uint32Array(e),t,n)}},no=class extends wa{constructor(e,t,n){super(new Float32Array(e),t,n)}},ro=new na,io=new K,ao=new K,oo=class{constructor(e=new K,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?ro.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;io.subVectors(e,this.center);let t=io.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(io,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ao.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(io.copy(e.center).add(ao)),this.expandByPoint(io.copy(e.center).sub(ao))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},so=0,co=new Y,lo=new ii,uo=new K,fo=new na,po=new na,mo=new K,ho=class e extends Et{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:so++}),this.uuid=rn(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(gt(e)?to:eo)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new q().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return co.makeRotationFromQuaternion(e),this.applyMatrix4(co),this}rotateX(e){return co.makeRotationX(e),this.applyMatrix4(co),this}rotateY(e){return co.makeRotationY(e),this.applyMatrix4(co),this}rotateZ(e){return co.makeRotationZ(e),this.applyMatrix4(co),this}translate(e,t,n){return co.makeTranslation(e,t,n),this.applyMatrix4(co),this}scale(e,t,n){return co.makeScale(e,t,n),this.applyMatrix4(co),this}lookAt(e){return lo.lookAt(e),lo.updateMatrix(),this.applyMatrix4(lo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(uo).negate(),this.translate(uo.x,uo.y,uo.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new no(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&H(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new na);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)U(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];fo.setFromBufferAttribute(n),this.morphTargetsRelative?(mo.addVectors(this.boundingBox.min,fo.min),this.boundingBox.expandByPoint(mo),mo.addVectors(this.boundingBox.max,fo.max),this.boundingBox.expandByPoint(mo)):(this.boundingBox.expandByPoint(fo.min),this.boundingBox.expandByPoint(fo.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&U(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new oo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)U(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new K,1/0);else if(e){let n=this.boundingSphere.center;if(fo.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];po.setFromBufferAttribute(n),this.morphTargetsRelative?(mo.addVectors(fo.min,po.min),fo.expandByPoint(mo),mo.addVectors(fo.max,po.max),fo.expandByPoint(mo)):(fo.expandByPoint(po.min),fo.expandByPoint(po.max))}fo.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)mo.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(mo));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)mo.fromBufferAttribute(a,t),o&&(uo.fromBufferAttribute(e,t),mo.add(uo)),r=Math.max(r,n.distanceToSquared(mo))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&U(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){U(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new wa(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new K,s[e]=new K;let l=new K,u=new K,d=new K,f=new G,p=new G,m=new G,h=new K,g=new K;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new K,b=new K,x=new K,S=new K;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new wa(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new K,i=new K,a=new K,o=new K,s=new K,c=new K,l=new K,u=new K;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)mo.fromBufferAttribute(e,t),mo.normalize(),e.setXYZ(t,mo.x,mo.y,mo.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new wa(a,r,i)}if(this.index===null)return H(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},go=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=pt,this.updateRanges=[],this.version=0,this.uuid=rn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=_o(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=_o(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function _o(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=rn()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var vo=new K,yo=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:cn(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)vo.fromBufferAttribute(this,t),vo.applyMatrix4(e),this.setXYZ(t,vo.x,vo.y,vo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)vo.fromBufferAttribute(this,t),vo.applyNormalMatrix(e),this.setXYZ(t,vo.x,vo.y,vo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)vo.fromBufferAttribute(this,t),vo.transformDirection(e),this.setXYZ(t,vo.x,vo.y,vo.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){xt(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new wa(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){xt(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?ln(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?un(e,this.data.array):Math.round(e*t)}},bo=new K,xo=new K,So=new q,Co=class{constructor(e=new K(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=bo.subVectors(n,t).cross(xo.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(bo),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||So.getNormalMatrix(e),r=this.coplanarPoint(bo).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},wo=0,To=class extends Et{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:wo++}),this.uuid=rn(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new fi(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ft,this.stencilZFail=ft,this.stencilZPass=ft,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){H(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?H(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new fi().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Co().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new G().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new G().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Eo=new K,es=new K,ts=new K,ns=new K,rs=class{constructor(e=new K,t=new K(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Eo)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Eo.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Eo.copy(this.origin).addScaledVector(this.direction,t),Eo.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){es.copy(e).add(t).multiplyScalar(.5),ts.copy(t).sub(e).normalize(),ns.copy(this.origin).sub(es);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ts),o=ns.dot(this.direction),s=-ns.dot(ts),c=ns.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(es).addScaledVector(ts,d),f}intersectSphere(e,t){if(e.radius<0)return null;Eo.subVectors(e.center,this.origin);let n=Eo.dot(this.direction),r=Eo.dot(Eo)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Eo)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,ee=C/w,F=1/w,te=T-P*D,I=E-ee*D,ne=O-P*A,re=k-ee*A,ie=j-P*N,ae=M-ee*N,oe=ie*re-ae*ne,L=te*ae-I*ie,se=ne*I-re*te;if(r){if(oe<0||L<0||se<0)return null}else if((oe<0||L<0||se<0)&&(oe>0||L>0||se>0))return null;let ce=oe+L+se;if(ce===0)return null;let le=F*(oe*D+L*A+se*N);return(ce>0?le<0:le>0)?null:this.at(le/ce,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},is=class extends To{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new fi(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},as=new Y,os=new rs,ss=new oo,cs=new K,ls=new K,us=new K,ds=new K,fs=new K,ps=new K,ms=new K,hs=new K,gs=class extends ii{constructor(e=new ho,t=new is){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){ps.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(fs.fromBufferAttribute(s,e),a?ps.addScaledVector(fs,r):ps.addScaledVector(fs.sub(t),r))}t.add(ps)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ss.copy(n.boundingSphere),ss.applyMatrix4(i),os.copy(e.ray).recast(e.near),ss.containsPoint(os.origin)===!1&&(os.intersectSphere(ss,cs)===null||os.origin.distanceToSquared(cs)>(e.far-e.near)**2)||(as.copy(i).invert(),os.copy(e.ray).applyMatrix4(as),(n.boundingBox===null||os.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,os)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=vs(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=vs(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=vs(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=vs(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function _s(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;hs.copy(s),hs.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(hs);return c<n.near||c>n.far?null:{distance:c,point:hs.clone(),object:e}}function vs(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,ls),e.getVertexPosition(c,us),e.getVertexPosition(l,ds);let u=_s(e,t,n,r,ls,us,ds,ms);if(u){let e=new K;ta.getBarycoord(ms,ls,us,ds,e),i&&(u.uv=ta.getInterpolatedAttribute(i,s,c,l,e,new G)),a&&(u.uv1=ta.getInterpolatedAttribute(a,s,c,l,e,new G)),o&&(u.normal=ta.getInterpolatedAttribute(o,s,c,l,e,new K),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new K,materialIndex:0};ta.getNormal(ls,us,ds,t.normal),u.face=t,u.barycoord=e}return u}var ys=class extends En{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},bs=class extends wa{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},xs=new Y,Ss=new Y,Cs=[],ws=new na,Ts=new Y,Es=new gs,ec=new oo,tc=class extends gs{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new bs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ts)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new na),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,xs),ws.copy(e.boundingBox).applyMatrix4(xs),this.boundingBox.union(ws)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new oo),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,xs),ec.copy(e.boundingSphere).applyMatrix4(xs),this.boundingSphere.union(ec)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Es.geometry=this.geometry,Es.material=this.material,Es.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ec.copy(this.boundingSphere),ec.applyMatrix4(n),e.ray.intersectsSphere(ec)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,xs),Ss.multiplyMatrices(n,xs),Es.matrixWorld=Ss,Es.raycast(e,Cs);for(let e=0,n=Cs.length;e<n;e++){let n=Cs[e];n.instanceId=i,n.object=this,t.push(n)}Cs.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new bs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new ys(new Float32Array(r*this.count),r,this.count,O,g));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},nc=new oo,rc=new G(.5,.5),ic=new K,ac=class{constructor(e=new Co,t=new Co,n=new Co,r=new Co,i=new Co,a=new Co){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ht,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),nc.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),nc.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(nc)}intersectsSprite(e){return nc.center.set(0,0,0),nc.radius=.7071067811865476+rc.distanceTo(e.center),nc.applyMatrix4(e.matrixWorld),this.intersectsSphere(nc)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(ic.x=r.normal.x>0?e.max.x:e.min.x,ic.y=r.normal.y>0?e.max.y:e.min.y,ic.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ic)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},oc=new Y,sc=class e{constructor(){this.coordinateSystem=ht,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];oc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new ac),n[e].setFromProjectionMatrix(oc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new ac),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},cc=class extends En{constructor(e=[],t,n,r,i,a,o,s,c,l,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isCompressedTexture=!0,this.image={width:t,height:n},this.mipmaps=e,this.flipY=!1,this.generateMipmaps=!1}},lc=class extends En{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},uc=class extends En{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},dc=class extends En{constructor(e,t,n=h,i,a,o,s=r,c=r,l,u=E,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},i,a,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Sn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},fc=class extends dc{constructor(e,t=h,n=301,i,a,o=r,s=r,c,l=E){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,i,a,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},pc=class extends En{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},mc=class e extends ho{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new no(c,3)),this.setAttribute(`normal`,new no(l,3)),this.setAttribute(`uv`,new no(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new K;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},hc=class e extends ho{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new K,_=new K,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new no(u,3)),this.setAttribute(`normal`,new no(d,3)),this.setAttribute(`uv`,new no(f,2));function _(n){let i=p,a=new G,m=new K,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},gc=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){H(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new G:new K);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new K,r=[],i=[],a=[],o=new K,s=new Y;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new K)}i[0]=new K,a[0]=new K;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(W(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(W(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},_c=class extends gc{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new G){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},vc=class extends _c{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function yc(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var bc=new K,xc=new K,Sc=new yc,Cc=new yc,wc=new yc,Tc=class extends gc{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new K){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(xc.subVectors(r[0],r[1]).add(r[0]),c=xc);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(bc.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=bc),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Sc.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),Cc.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),wc.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Sc.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),Cc.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),wc.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Sc.calc(s),Cc.calc(s),wc.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new K().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Ec(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function el(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function tl(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var nl=class extends gc{constructor(e=new G,t=new G,n=new G,r=new G){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(tl(e,r.x,i.x,a.x,o.x),tl(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},rl=class extends gc{constructor(e=new K,t=new K,n=new K,r=new K){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(tl(e,r.x,i.x,a.x,o.x),tl(e,r.y,i.y,a.y,o.y),tl(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},il=class extends gc{constructor(e=new G,t=new G){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new G){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new G){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},al=class extends gc{constructor(e=new K,t=new K){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new K){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new K){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ol=class extends gc{constructor(e=new G,t=new G,n=new G){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(el(e,r.x,i.x,a.x),el(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},sl=class extends gc{constructor(e=new K,t=new K,n=new K){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(el(e,r.x,i.x,a.x),el(e,r.y,i.y,a.y),el(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},cl=Object.freeze({__proto__:null,ArcCurve:vc,CatmullRomCurve3:Tc,CubicBezierCurve:nl,CubicBezierCurve3:rl,EllipseCurve:_c,LineCurve:il,LineCurve3:al,QuadraticBezierCurve:ol,QuadraticBezierCurve3:sl,SplineCurve:class extends gc{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new G){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(Ec(o,s.x,c.x,l.x,u.x),Ec(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new G().fromArray(n))}return this}}});function ll(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=ul(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=_l(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return fl(a,o,n,s,c,l,0),o}function ul(e,t,n,r,i){let a;if(i===mu(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=du(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=du(i/r|0,e[i],e[i+1],a);return a&&ru(a,a.next)&&(fu(a),a=a.next),a}function dl(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(ru(n,n.next)||nu(n.prev,n,n.next)===0)){if(fu(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function fl(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Sl(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?ml(e,r,i,a):pl(e))t.push(c.i,e.i,l.i),fu(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=hl(dl(e),t),fl(e,t,n,r,i,a,2)):o===2&&gl(e,t,n,r,i,a):fl(dl(e),t,n,r,i,a,1);break}}}function pl(e){let t=e.prev,n=e,r=e.next;if(nu(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&eu(i,s,a,c,o,l,m.x,m.y)&&nu(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ml(e,t,n,r){let i=e.prev,a=e,o=e.next;if(nu(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=wl(p,m,t,n,r),v=wl(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&eu(s,u,c,d,l,f,y.x,y.y)&&nu(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&eu(s,u,c,d,l,f,b.x,b.y)&&nu(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&eu(s,u,c,d,l,f,y.x,y.y)&&nu(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&eu(s,u,c,d,l,f,b.x,b.y)&&nu(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function hl(e,t){let n=e;do{let r=n.prev,i=n.next.next;!ru(r,i)&&iu(r,n,n.next,i)&&cu(r,i)&&cu(i,r)&&(t.push(r.i,n.i,i.i),fu(n),fu(n.next),n=e=i),n=n.next}while(n!==e);return dl(n)}function gl(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&tu(o,e)){let s=uu(o,e);o=dl(o,o.next),s=dl(s,s.next),fl(o,t,n,r,i,a,0),fl(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function _l(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=ul(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(Tl(o))}i.sort(vl);for(let e=0;e<i.length;e++)n=yl(i[e],n);return n}function vl(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function yl(e,t){let n=bl(e,t);if(!n)return t;let r=uu(n,e);return dl(r,r.next),dl(n,n.next)}function bl(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(ru(e,n))return n;do{if(ru(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&El(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);cu(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&xl(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function xl(e,t){return nu(e.prev,e,t.prev)<0&&nu(t.next,e,e.next)<0}function Sl(e,t,n,r){let i=e;do i.z===0&&(i.z=wl(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Cl(i)}function Cl(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function wl(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function Tl(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function El(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function eu(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&El(e,t,n,r,i,a,o,s)}function tu(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!su(e,t)&&(cu(e,t)&&cu(t,e)&&lu(e,t)&&(nu(e.prev,e,t.prev)||nu(e,t.prev,t))||ru(e,t)&&nu(e.prev,e,e.next)>0&&nu(t.prev,t,t.next)>0)}function nu(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function ru(e,t){return e.x===t.x&&e.y===t.y}function iu(e,t,n,r){let i=ou(nu(e,t,n)),a=ou(nu(e,t,r)),o=ou(nu(n,r,e)),s=ou(nu(n,r,t));return!!(i!==a&&o!==s||i===0&&au(e,n,t)||a===0&&au(e,r,t)||o===0&&au(n,e,r)||s===0&&au(n,t,r))}function au(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function ou(e){return e>0?1:e<0?-1:0}function su(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&iu(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function cu(e,t){return nu(e.prev,e,e.next)<0?nu(e,t,e.next)>=0&&nu(e,e.prev,t)>=0:nu(e,t,e.prev)<0||nu(e,e.next,t)<0}function lu(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function uu(e,t){let n=pu(e.i,e.x,e.y),r=pu(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function du(e,t,n,r){let i=pu(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function fu(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function pu(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function mu(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var hu=class{static triangulate(e,t,n=2){return ll(e,t,n)}},gu=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];_u(e),vu(n,e);let a=e.length;t.forEach(_u);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,vu(n,t[e]);let o=hu.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function _u(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function vu(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var yu=class e extends ho{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new no(p,3)),this.setAttribute(`normal`,new no(m,3)),this.setAttribute(`uv`,new no(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},bu=class e extends ho{constructor(e=new sl(new K(-1,-1,0),new K(-1,1,0),new K(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new K,s=new K,c=new G,l=new K,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),h()})(),this.setIndex(p),this.setAttribute(`position`,new no(u,3)),this.setAttribute(`normal`,new no(d,3)),this.setAttribute(`uv`,new no(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function h(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new cl[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function xu(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Cu(i))i.isRenderTargetTexture?(H(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Cu(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Su(e){let t={};for(let n=0;n<e.length;n++){let r=xu(e[n]);for(let e in r)t[e]=r[e]}return t}function Cu(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function wu(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Tu(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:J.workingColorSpace}var Eu={clone:xu,merge:Su},ed=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,td=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,nd=class extends To{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ed,this.fragmentShader=td,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=xu(e.uniforms),this.uniformsGroups=wu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new fi().setHex(r.value);break;case`v2`:this.uniforms[n].value=new G().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new K().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new er().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new q().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Y().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},rd=class extends nd{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},id=class extends To{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=B,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ad=class extends To{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function od(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function sd(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var cd=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},ld=class extends cd{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:st,endingEnd:st}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case z:i=e,o=2*t-n;break;case ct:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case z:a=e,s=2*n-t;break;case ct:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},ud=class extends cd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},dd=class extends cd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},fd=class extends cd{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=hd(n,t,g,y,r);i[p]=pd(x,o,_,b,m)}return i}};function pd(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function md(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function hd(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=pd(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=md(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var gd=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=od(t,this.TimeBufferType),this.values=od(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:od(e.times,Array),values:od(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),sd(e.settings)&&(n.settings={inTangents:od(e.settings.inTangents,Array),outTangents:od(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new dd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ud(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ld(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new fd(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case it:t=this.InterpolantFactoryMethodDiscrete;break;case R:t=this.InterpolantFactoryMethodLinear;break;case at:t=this.InterpolantFactoryMethodSmooth;break;case ot:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return H(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return it;case this.InterpolantFactoryMethodLinear:return R;case this.InterpolantFactoryMethodSmooth:return at;case this.InterpolantFactoryMethodBezier:return ot}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;sd(this.settings)&&(_d(this.settings.inTangents,e),_d(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;sd(this.settings)&&(vd(this.settings.inTangents,e),vd(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(U(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(U(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){U(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){U(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&_t(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){U(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===at,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,sd(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function _d(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function vd(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}gd.prototype.ValueTypeName=``,gd.prototype.TimeBufferType=Float32Array,gd.prototype.ValueBufferType=Float32Array,gd.prototype.DefaultInterpolation=R;var yd=class extends gd{constructor(e,t,n){super(e,t,n)}};yd.prototype.ValueTypeName=`bool`,yd.prototype.ValueBufferType=Array,yd.prototype.DefaultInterpolation=it,yd.prototype.InterpolantFactoryMethodLinear=void 0,yd.prototype.InterpolantFactoryMethodSmooth=void 0;var bd=class extends gd{constructor(e,t,n,r){super(e,t,n,r)}};bd.prototype.ValueTypeName=`color`;var xd=class extends gd{constructor(e,t,n,r){super(e,t,n,r)}};xd.prototype.ValueTypeName=`number`;var Sd=class extends cd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)dn.slerpFlat(i,0,a,c-o,a,c,s);return i}},Cd=class extends gd{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Sd(this.times,this.values,this.getValueSize(),e)}};Cd.prototype.ValueTypeName=`quaternion`,Cd.prototype.InterpolantFactoryMethodSmooth=void 0;var wd=class extends gd{constructor(e,t,n){super(e,t,n)}};wd.prototype.ValueTypeName=`string`,wd.prototype.ValueBufferType=Array,wd.prototype.DefaultInterpolation=it,wd.prototype.InterpolantFactoryMethodLinear=void 0,wd.prototype.InterpolantFactoryMethodSmooth=void 0;var Td=class extends gd{constructor(e,t,n,r){super(e,t,n,r)}};Td.prototype.ValueTypeName=`vector`;var Ed=new K,ef=new dn,tf=new K,nf=class extends ii{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Y,this.projectionMatrix=new Y,this.projectionMatrixInverse=new Y,this.coordinateSystem=ht,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ed,ef,tf),tf.x===1&&tf.y===1&&tf.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ed,ef,tf.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Ed,ef,tf),tf.x===1&&tf.y===1&&tf.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ed,ef,tf.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},rf=new K,af=new G,of=new G,sf=class extends nf{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=nn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(tn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return nn*2*Math.atan(Math.tan(tn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){rf.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(rf.x,rf.y).multiplyScalar(-e/rf.z),rf.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(rf.x,rf.y).multiplyScalar(-e/rf.z)}getViewSize(e,t){return this.getViewBounds(e,af,of),t.subVectors(of,af)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(tn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},cf=class extends nf{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},lf=-90,uf=1,df=class extends ii{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new sf(lf,uf,e,t);r.layers=this.layers,this.add(r);let i=new sf(lf,uf,e,t);i.layers=this.layers,this.add(i);let a=new sf(lf,uf,e,t);a.layers=this.layers,this.add(a);let o=new sf(lf,uf,e,t);o.layers=this.layers,this.add(o);let s=new sf(lf,uf,e,t);s.layers=this.layers,this.add(s);let c=new sf(lf,uf,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ff=class extends sf{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},pf=RegExp(`[\\[\\]\\.:\\/]`,`g`),mf=`[^\\[\\]\\.:\\/]`,hf=`((?:WC+[\\/:])*)`.replace(`WC`,mf),gf=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,mf),_f=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,mf),vf=RegExp(`^`+hf+`([^\\[\\]:\\/]+)?`+gf+_f+`$`),yf=[`material`,`materials`,`bones`,`map`],bf=class{constructor(e,t,n){let r=n||xf.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},xf=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(pf,``)}static parseTrackName(e){let t=vf.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);yf.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){H(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){U(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){U(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){U(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){U(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){U(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){U(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){U(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){U(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){U(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){U(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};xf.Composite=bf,xf.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},xf.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},xf.prototype.GetterByBindingType=[xf.prototype._getValue_direct,xf.prototype._getValue_array,xf.prototype._getValue_arrayElement,xf.prototype._getValue_toArray],xf.prototype.SetterByBindingTypeAndVersioning=[[xf.prototype._setValue_direct,xf.prototype._setValue_direct_setNeedsUpdate,xf.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[xf.prototype._setValue_array,xf.prototype._setValue_array_setNeedsUpdate,xf.prototype._setValue_array_setMatrixWorldNeedsUpdate],[xf.prototype._setValue_arrayElement,xf.prototype._setValue_arrayElement_setNeedsUpdate,xf.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[xf.prototype._setValue_fromArray,xf.prototype._setValue_fromArray_setNeedsUpdate,xf.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function Sf(e,t,n,r){let i=Cf(r);switch(n){case C:return e*t;case O:case k:return e*t/i.components*i.byteLength;case A:case j:return e*t*2/i.components*i.byteLength;case w:return e*t*3/i.components*i.byteLength;case T:case M:return e*t*4/i.components*i.byteLength;case N:case P:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ee:case F:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case I:case re:return Math.max(e,16)*Math.max(t,8)/4;case te:case ne:return Math.max(e,8)*Math.max(t,8)/2;case ie:case ae:case L:case se:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case oe:case ce:case le:case ue:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case de:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case fe:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case pe:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case me:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case he:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case ge:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case _e:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case ve:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case ye:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case be:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case xe:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Se:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Ce:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case we:case Te:case Ee:return Math.ceil(e/4)*Math.ceil(t/4)*16;case et:case tt:return Math.ceil(e/4)*Math.ceil(t/4)*8;case nt:case rt:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Cf(e){switch(e){case u:case d:return{byteLength:1,components:1};case p:case f:case _:return{byteLength:2,components:1};case v:case y:return{byteLength:2,components:4};case h:case m:case g:return{byteLength:4,components:1};case x:case S:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?H(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function wf(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Tf(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var X={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Z={common:{diffuse:{value:new fi(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new q}},envmap:{envMap:{value:null},envMapRotation:{value:new q},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new q}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new q}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new q},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new q},normalScale:{value:new G(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new q},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new q}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new q}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new q}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new fi(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new fi(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0},uvTransform:{value:new q}},sprite:{diffuse:{value:new fi(0xffffff)},opacity:{value:1},center:{value:new G(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}}},Ef={basic:{uniforms:Su([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:X.meshbasic_vert,fragmentShader:X.meshbasic_frag},lambert:{uniforms:Su([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new fi(0)},envMapIntensity:{value:1}}]),vertexShader:X.meshlambert_vert,fragmentShader:X.meshlambert_frag},phong:{uniforms:Su([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new fi(0)},specular:{value:new fi(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:X.meshphong_vert,fragmentShader:X.meshphong_frag},standard:{uniforms:Su([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new fi(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag},toon:{uniforms:Su([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new fi(0)}}]),vertexShader:X.meshtoon_vert,fragmentShader:X.meshtoon_frag},matcap:{uniforms:Su([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:X.meshmatcap_vert,fragmentShader:X.meshmatcap_frag},points:{uniforms:Su([Z.points,Z.fog]),vertexShader:X.points_vert,fragmentShader:X.points_frag},dashed:{uniforms:Su([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:X.linedashed_vert,fragmentShader:X.linedashed_frag},depth:{uniforms:Su([Z.common,Z.displacementmap]),vertexShader:X.depth_vert,fragmentShader:X.depth_frag},normal:{uniforms:Su([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:X.meshnormal_vert,fragmentShader:X.meshnormal_frag},sprite:{uniforms:Su([Z.sprite,Z.fog]),vertexShader:X.sprite_vert,fragmentShader:X.sprite_frag},background:{uniforms:{uvTransform:{value:new q},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:X.background_vert,fragmentShader:X.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new q}},vertexShader:X.backgroundCube_vert,fragmentShader:X.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:X.cube_vert,fragmentShader:X.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:X.equirect_vert,fragmentShader:X.equirect_frag},distance:{uniforms:Su([Z.common,Z.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:X.distance_vert,fragmentShader:X.distance_frag},shadow:{uniforms:Su([Z.lights,Z.fog,{color:{value:new fi(0)},opacity:{value:1}}]),vertexShader:X.shadow_vert,fragmentShader:X.shadow_frag}};Ef.physical={uniforms:Su([Ef.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new q},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new q},clearcoatNormalScale:{value:new G(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new q},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new q},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new q},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new q},sheen:{value:0},sheenColor:{value:new fi(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new q},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new q},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new q},transmissionSamplerSize:{value:new G},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new q},attenuationDistance:{value:0},attenuationColor:{value:new fi(0)},specularColor:{value:new fi(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new q},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new q},anisotropyVector:{value:new G},anisotropyMap:{value:null},anisotropyMapTransform:{value:new q}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag};var ep={r:0,b:0,g:0},tp=new Y,np=new q;np.set(-1,0,0,0,1,0,0,0,1);function rp(e,t,n,r,i,a){let o=new fi(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(ep,Tu(e)),n.buffers.color.setClear(ep.r,ep.g,ep.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new gs(new mc(1,1,1),new nd({name:`BackgroundCubeMaterial`,uniforms:xu(Ef.backgroundCube.uniforms),vertexShader:Ef.backgroundCube.vertexShader,fragmentShader:Ef.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(tp.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(np),l.material.toneMapped=J.getTransfer(i.colorSpace)!==dt,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new gs(new yu(2,2),new nd({name:`BackgroundMaterial`,uniforms:xu(Ef.background.uniforms),vertexShader:Ef.background.vertexShader,fragmentShader:Ef.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=J.getTransfer(i.colorSpace)!==dt,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function ip(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function ap(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function op(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(H(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&H(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&H(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function sp(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Co,s=new q,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var cp=class extends nr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new lc(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new mc(5,5,5),i=new nd({name:`CubemapFromEquirect`,uniforms:xu(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new gs(r,i),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=o),new df(1,10,this).update(e,a),t.minFilter=s,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},lp=256,up=3,dp=20,fp=256,pp=16,mp=3,hp=new K,gp=new fi,_p=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new df(1,10,null),this._boxMesh=new gs(new mc(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=hp}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(gp));let h=new df(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=wp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Cp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(lp,sn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?lp:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=vp(e,!1,!1),n=Math.log2(e)-up;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=vp(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=wp()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Cp()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=bp(),this._integrationMaterial=xp());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/pp);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-mp)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(fp*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Sp());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function vp(e,t,n){return new cp(e,{minFilter:c,generateMipmaps:t,type:_,colorSpace:V,depthBuffer:n})}function yp(e,t,n){return new nd({name:e,uniforms:t,vertexShader:X.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function bp(){return yp(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${fp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function xp(){return yp(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:pp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Sp(){return yp(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${dp}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Cp(){return yp(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function wp(){return yp(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Tp(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new cp(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new _p(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new _p(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function Ep(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Ct(`WebGLRenderer: `+e+` extension not supported.`),t}}}function em(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?to:eo)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function tm(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function nm(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:U(`WebGLInfo: Unknown draw mode:`,r)}}}}function rm(e,t,n){let r=new WeakMap,i=new er;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),_=new rr(h,p,m,u);_.type=g,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new G(p,m)},r.set(o,d);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function im(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var am={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function om(e,t,n,r,i,a){let o=new nr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ho;u.setAttribute(`position`,new no([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new no([0,2,0,0,2,0],2));let d=new rd({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new gs(u,d),p=new cf(-1,1,1,-1,0,1),m=null,h=null,g=!1,v,y=null,x=[],S=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new nr(t,n,{type:_,depthBuffer:!1,stencilBuffer:!1}),c=new nr(t,n,{type:_,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new dc(t,n),a===!0&&(l.format=D,l.type=b)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&x.length===0)return!1;if(y=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),v=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e,t){e.toneMapping=v,g=!0;let n=o,r=s;for(let i=0;i<x.length;i++){let a=x[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},J.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=am[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(y),e.render(f,p),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var sm=new En,cm=new dc(1,1),lm=new fc(1),um=new rr,dm=new ir,fm=new lc,pm=[],mm=[],hm=new Float32Array(16),gm=new Float32Array(9),_m=new Float32Array(4);function vm(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=pm[i];if(a===void 0&&(a=new Float32Array(i),pm[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ym(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function bm(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function xm(e,t){let n=mm[t];n===void 0&&(n=new Int32Array(t),mm[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Sm(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Cm(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ym(n,t))return;e.uniform2fv(this.addr,t),bm(n,t)}}function wm(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ym(n,t))return;e.uniform3fv(this.addr,t),bm(n,t)}}function Tm(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ym(n,t))return;e.uniform4fv(this.addr,t),bm(n,t)}}function Em(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ym(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),bm(n,t)}else{if(ym(n,r))return;_m.set(r),e.uniformMatrix2fv(this.addr,!1,_m),bm(n,r)}}function eh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ym(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),bm(n,t)}else{if(ym(n,r))return;gm.set(r),e.uniformMatrix3fv(this.addr,!1,gm),bm(n,r)}}function th(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ym(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),bm(n,t)}else{if(ym(n,r))return;hm.set(r),e.uniformMatrix4fv(this.addr,!1,hm),bm(n,r)}}function nh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function rh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ym(n,t))return;e.uniform2iv(this.addr,t),bm(n,t)}}function ih(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ym(n,t))return;e.uniform3iv(this.addr,t),bm(n,t)}}function ah(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ym(n,t))return;e.uniform4iv(this.addr,t),bm(n,t)}}function oh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function sh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ym(n,t))return;e.uniform2uiv(this.addr,t),bm(n,t)}}function ch(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ym(n,t))return;e.uniform3uiv(this.addr,t),bm(n,t)}}function lh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ym(n,t))return;e.uniform4uiv(this.addr,t),bm(n,t)}}function uh(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function dh(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?uh(cm):sm,n.setTexture2D(t||a,i)}function fh(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||dm,i)}function ph(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?uh(lm):fm,n.setTextureCube(t||a,i)}function mh(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||um,i)}function hh(e){switch(e){case 5126:return Sm;case 35664:return Cm;case 35665:return wm;case 35666:return Tm;case 35674:return Em;case 35675:return eh;case 35676:return th;case 5124:case 35670:return nh;case 35667:case 35671:return rh;case 35668:case 35672:return ih;case 35669:case 35673:return ah;case 5125:return oh;case 36294:return sh;case 36295:return ch;case 36296:return lh;case 35678:case 36198:case 36298:case 36306:case 35682:return dh;case 35679:case 36299:case 36307:return fh;case 35680:case 36300:case 36308:case 36293:return ph;case 36289:case 36303:case 36311:case 36292:return mh}}function gh(e,t){e.uniform1fv(this.addr,t)}function _h(e,t){let n=vm(t,this.size,2);e.uniform2fv(this.addr,n)}function vh(e,t){let n=vm(t,this.size,3);e.uniform3fv(this.addr,n)}function yh(e,t){let n=vm(t,this.size,4);e.uniform4fv(this.addr,n)}function bh(e,t){let n=vm(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function xh(e,t){let n=vm(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Sh(e,t){let n=vm(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Ch(e,t){e.uniform1iv(this.addr,t)}function wh(e,t){e.uniform2iv(this.addr,t)}function Th(e,t){e.uniform3iv(this.addr,t)}function Eh(e,t){e.uniform4iv(this.addr,t)}function eg(e,t){e.uniform1uiv(this.addr,t)}function tg(e,t){e.uniform2uiv(this.addr,t)}function ng(e,t){e.uniform3uiv(this.addr,t)}function rg(e,t){e.uniform4uiv(this.addr,t)}function ig(e,t,n){let r=this.cache,i=t.length,a=xm(n,i),o;ym(r,a)||(e.uniform1iv(this.addr,a),bm(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?uh(cm):sm;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function ag(e,t,n){let r=this.cache,i=t.length,a=xm(n,i);ym(r,a)||(e.uniform1iv(this.addr,a),bm(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||dm,a[e])}function og(e,t,n){let r=this.cache,i=t.length,a=xm(n,i),o;ym(r,a)||(e.uniform1iv(this.addr,a),bm(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?uh(lm):fm;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function sg(e,t,n){let r=this.cache,i=t.length,a=xm(n,i);ym(r,a)||(e.uniform1iv(this.addr,a),bm(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||um,a[e])}function cg(e){switch(e){case 5126:return gh;case 35664:return _h;case 35665:return vh;case 35666:return yh;case 35674:return bh;case 35675:return xh;case 35676:return Sh;case 5124:case 35670:return Ch;case 35667:case 35671:return wh;case 35668:case 35672:return Th;case 35669:case 35673:return Eh;case 5125:return eg;case 36294:return tg;case 36295:return ng;case 36296:return rg;case 35678:case 36198:case 36298:case 36306:case 35682:return ig;case 35679:case 36299:case 36307:return ag;case 35680:case 36300:case 36308:case 36293:return og;case 36289:case 36303:case 36311:case 36292:return sg}}var lg=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=hh(t.type)}},ug=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=cg(t.type)}},dg=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},fg=/(\w+)(\])?(\[|\.)?/g;function pg(e,t){e.seq.push(t),e.map[t.id]=t}function mg(e,t,n){let r=e.name,i=r.length;for(fg.lastIndex=0;;){let a=fg.exec(r),o=fg.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){pg(n,l===void 0?new lg(s,e,t):new ug(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new dg(s),pg(n,e)),n=e}}}var hg=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);mg(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function gg(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var _g=37297,vg=0;function yg(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var bg=new q;function xg(e){J._getMatrix(bg,J.workingColorSpace,e);let t=`mat3( ${bg.elements.map(e=>e.toFixed(4))} )`;switch(J.getTransfer(e)){case ut:return[t,`LinearTransferOETF`];case dt:return[t,`sRGBTransferOETF`];default:return H(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Sg(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+yg(e.getShaderSource(t),r)}return i}var Cg={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},wg=new K;function Tg(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Eg(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function e_(e){return e!==``}function t_(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function n_(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var r_=/^[ \t]*#include +<([\w\d./]+)>/gm;function i_(e){return e.replace(r_,a_)}function a_(e,t){let n=X[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return i_(n)}var o_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function s_(e){return e.replace(o_,c_)}function c_(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function l_(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var u_={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},d_={302:`ENVMAP_MODE_REFRACTION`},f_={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function p_(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return u_[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:d_[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:f_[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(e_).join(`
`),p=Tg(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(e_).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(e_).join(`
`)).length>0&&(g+=`
`)):(h=[l_(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(e_).join(`
`),g=[l_(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:X.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=Cg[t];return n===void 0?(H(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,X.colorspace_pars_fragment,function(e,t){let n=xg(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(J.getLuminanceCoefficients(wg),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${wg.x.toFixed(4)}, ${wg.y.toFixed(4)}, ${wg.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(e_).join(`
`)),o=i_(o),o=t_(o,n),o=n_(o,n),s=i_(s),s=t_(s,n),s=n_(s,n),o=s_(o),s=s_(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=gg(i,i.VERTEX_SHADER,v),x=gg(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Sg(i,b,`vertex`),n=Sg(i,x,`fragment`);U(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):H(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new hg(i,m),w=Eg(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,_g)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=vg++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var m_=0,h_=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new g_(e),t.set(e,n)),n}},g_=class{constructor(e){this.id=m_++,this.code=e,this.usedTimes=0}};function __(e,t,n,r,i,a){let o=new hr,s=new h_,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&H(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=Ef[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,P=m.isBatchedMesh===!0,ee=!!i.map,F=!!i.matcap,te=!!x,I=te&&x.isPMREMTexture===!0,ne=!!i.aoMap,re=!!i.lightMap,ie=!!i.bumpMap&&i.wireframe===!1,ae=!!i.normalMap,oe=!!i.displacementMap,L=!!i.emissiveMap,se=!!i.metalnessMap,ce=!!i.roughnessMap,le=i.anisotropy>0,ue=i.clearcoat>0,de=i.diffuseRoughness>0,fe=i.dispersion>0,pe=i.retroreflectivity>0,me=i.iridescence>0,he=i.sheen>0,ge=i.transmission>0,_e=le&&!!i.anisotropyMap,ve=ue&&!!i.clearcoatMap,ye=ue&&!!i.clearcoatNormalMap,be=ue&&!!i.clearcoatRoughnessMap,xe=de&&!!i.diffuseRoughnessMap,Se=me&&!!i.iridescenceMap,Ce=me&&!!i.iridescenceThicknessMap,we=he&&!!i.sheenColorMap,Te=he&&!!i.sheenRoughnessMap,Ee=!!i.specularMap,et=!!i.specularColorMap,tt=!!i.specularIntensityMap,nt=ge&&!!i.transmissionMap,rt=ge&&!!i.thicknessMap,it=!!i.gradientMap,R=!!i.alphaMap,at=i.alphaTest>0,ot=!!i.alphaHash,st=!!i.extensions,z=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(z=e.toneMapping);let ct=I?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,B={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:P,batchingColor:P&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:J.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ee,matcap:F,envMap:te,envMapMode:te&&x.mapping,envMapPMREM:I,envMapMaxLod:I?ct.length-1:null,envMapSize:I?ct[0].width:null,aoMap:ne,lightMap:re,bumpMap:ie,normalMap:ae,displacementMap:oe,emissiveMap:L,normalMapObjectSpace:ae&&i.normalMapType===1,normalMapTangentSpace:ae&&i.normalMapType===0,packedNormalMap:ae&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:se,roughnessMap:ce,anisotropy:le,anisotropyMap:_e,clearcoat:ue,clearcoatMap:ve,clearcoatNormalMap:ye,clearcoatRoughnessMap:be,diffuseRoughness:de,diffuseRoughnessMap:xe,dispersion:fe,retroreflection:pe,iridescence:me,iridescenceMap:Se,iridescenceThicknessMap:Ce,sheen:he,sheenColorMap:we,sheenRoughnessMap:Te,specularMap:Ee,specularColorMap:et,specularIntensityMap:tt,transmission:ge,transmissionMap:nt,thicknessMap:rt,gradientMap:it,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:R,alphaTest:at,alphaHash:ot,combine:i.combine,mapUv:ee&&p(i.map.channel),aoMapUv:ne&&p(i.aoMap.channel),lightMapUv:re&&p(i.lightMap.channel),bumpMapUv:ie&&p(i.bumpMap.channel),normalMapUv:ae&&p(i.normalMap.channel),displacementMapUv:oe&&p(i.displacementMap.channel),emissiveMapUv:L&&p(i.emissiveMap.channel),metalnessMapUv:se&&p(i.metalnessMap.channel),roughnessMapUv:ce&&p(i.roughnessMap.channel),anisotropyMapUv:_e&&p(i.anisotropyMap.channel),clearcoatMapUv:ve&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ye&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xe&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Se&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:we&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Te&&p(i.sheenRoughnessMap.channel),specularMapUv:Ee&&p(i.specularMap.channel),specularColorMapUv:et&&p(i.specularColorMap.channel),specularIntensityMapUv:tt&&p(i.specularIntensityMap.channel),transmissionMapUv:nt&&p(i.transmissionMap.channel),thicknessMapUv:rt&&p(i.thicknessMap.channel),alphaMapUv:R&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ae||le),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ee||R),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ae===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:z,decodeVideoTexture:ee&&i.map.isVideoTexture===!0&&J.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:L&&i.emissiveMap.isVideoTexture===!0&&J.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:st&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(st&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return B.vertexUv1s=c.has(1),B.vertexUv2s=c.has(2),B.vertexUv3s=c.has(3),c.clear(),B},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(m(n,t),h(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=Ef[t];n=Eu.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new p_(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function v_(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function y_(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function b_(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function x_(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||y_),r.length>1&&r.sort(t||b_),i.length>1&&i.sort(t||b_)}}}function S_(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new x_,e.set(t,[i])):n>=r.length?(i=new x_,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function C_(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new K,color:new fi};break;case`SpotLight`:n={position:new K,direction:new K,color:new fi,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new K,color:new fi,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new K,skyColor:new fi,groundColor:new fi};break;case`RectAreaLight`:n={color:new fi,position:new K,halfWidth:new K,halfHeight:new K}}return e[t.id]=n,n}}}function w_(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var T_=0;function E_(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function e1(e){let t=new C_,n=w_(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new K);let i=new K,a=new Y,o=new Y;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(E_);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=T_++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function t1(e){let t=new e1(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function n1(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new t1(e),t.set(n,[a])):r>=i.length?(a=new t1(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var r1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,i1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,a1=[new K(1,0,0),new K(-1,0,0),new K(0,1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1)],o1=[new K(0,-1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1),new K(0,-1,0),new K(0,-1,0)],s1=new Y,c1=new K,l1=new K;function u1(e,t,n){let i=new ac,a=new G,s=new G,c=new er,l=new id,u=new ad,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new nd({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new G},radius:{value:4}},vertexShader:r1,fragmentShader:i1}),v=m.clone();v.defines.HORIZONTAL_PASS=1;let y=new ho;y.setAttribute(`position`,new wa(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new gs(y,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(H(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let v=S!==this.type;v&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){H(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;a.copy(p.mapSize);let y=p.getFrameExtents();a.multiply(y),s.copy(p.mapSize),(a.x>f||a.y>f)&&(a.x>f&&(s.x=Math.floor(f/y.x),a.x=s.x*y.x,p.mapSize.x=s.x),a.y>f&&(s.y=Math.floor(f/y.y),a.y=s.y*y.y,p.mapSize.y=s.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||v===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){H(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new nr(a.x,a.y,{format:A,type:_,minFilter:o,magFilter:o,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new dc(a.x,a.y,g),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=E,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=r,p.map.depthTexture.magFilter=r}else d.isPointLight?(p.map=new cp(a.x),p.map.depthTexture=new fc(a.x,h)):(p.map=new nr(a.x,a.y),p.map.depthTexture=new dc(a.x,a.y,h)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=E,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=o,p.map.depthTexture.magFilter=o):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=r,p.map.depthTexture.magFilter=r);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==a.x||p.map.height!==a.y)&&p.map.setSize(a.x,a.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);let S=p.camera.layers.mask&0xfffffffe?p.camera.layers:l.layers;for(let t=0;t<x;t++){let r=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),c1.setFromMatrixPosition(d.matrixWorld),e.position.copy(c1),l1.copy(e.position),l1.add(a1[t]),e.up.copy(o1[t]),e.lookAt(l1),e.updateMatrixWorld(),n.makeTranslation(-c1.x,-c1.y,-c1.z),s1.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(s1,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);c.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),m.viewport(c)}i=p.getFrustum(t),T(n,l,r,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let i=t.update(b);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,v.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,v.needsUpdate=!0),n.mapPass===null?n.mapPass=new nr(a.x,a.y,{format:A,type:_}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,m,b,null),v.uniforms.shadow_pass.value=n.mapPass.texture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,v,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,D)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,r,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(i))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let i=t.update(n),s=n.material;if(Array.isArray(s)){let t=i.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,r,a,i,t,u),e.renderBufferDirect(a,null,i,t,n,u),n.onAfterShadow(e,n,r,a,i,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,r,a,i,t,null),e.renderBufferDirect(a,null,i,t,n,null),n.onAfterShadow(e,n,r,a,i,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],r,a,o,s,c)}function D(e){e.target.removeEventListener(`dispose`,D);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function d1(e,t){let n=new function(){let t=!1,n=new er,r=null,i=new er(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ie(e.DEPTH_TEST):ae(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Tt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ie(e.STENCIL_TEST):ae(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new fi(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},ee=e.getParameter(e.SCISSOR_BOX),F=e.getParameter(e.VIEWPORT),te=new er().fromArray(ee),I=new er().fromArray(F);function ne(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let re={};re[e.TEXTURE_2D]=ne(e.TEXTURE_2D,e.TEXTURE_2D,1),re[e.TEXTURE_CUBE_MAP]=ne(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),re[e.TEXTURE_2D_ARRAY]=ne(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),re[e.TEXTURE_3D]=ne(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ie(e.DEPTH_TEST),r.setFunc(3),ce(!1),le(1),ie(e.CULL_FACE),se(0);function ie(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ae(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let oe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};oe[103]=e.MIN,oe[104]=e.MAX;let L={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function se(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(ae(e.BLEND),p=!1);else if(p===!1&&(ie(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:U(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:U(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:U(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:U(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(oe[n],oe[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(L[r],L[i],L[o],L[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ce(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function le(t){t===0?ae(e.CULL_FACE):(ie(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function ue(t,n,i){t?(ie(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):ae(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ie,disable:ae,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:se,setMaterial:function(t,a){t.side===2?ae(e.CULL_FACE):ie(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ce(o),t.blending===1&&t.transparent===!1?se(0):se(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ue(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ie(e.SAMPLE_ALPHA_TO_COVERAGE):ae(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ce,setCullFace:le,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:ue,setScissorTest:function(t){t?ie(e.SCISSOR_TEST):ae(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||re[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){U(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){U(`WebGLState:`,e)}},scissor:function(t){te.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),te.copy(t))},viewport:function(t){I.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),I.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new fi(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,te.set(0,0,e.canvas.width,e.canvas.height),I.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function f1(l,u,d,f,p,m,h){let g=u.has(`WEBGL_multisampled_render_to_texture`)?u.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new G,y=new WeakMap,b=new Set,x,S=new WeakMap,C=new Set,w=new FinalizationRegistry(e=>C.delete(e)),T=!1;try{T=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function E(e,t){return T?new OffscreenCanvas(e,t):vt(`canvas`)}function O(e,t,n){let r=1,i=et(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=E(n,a));let o=t?E(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),H(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&H(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function k(e){return e.generateMipmaps}function A(e){l.generateMipmap(e)}function j(e){return e.isWebGLCubeRenderTarget?l.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?l.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?l.TEXTURE_2D_ARRAY:l.TEXTURE_2D}function M(e,t,n,r,i,a=!1){if(e!==null){if(l[e]!==void 0)return l[e];H(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let o;r&&((o=u.get(`EXT_texture_norm16`))||H(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let s=t;if(t===l.RED&&(n===l.FLOAT&&(s=l.R32F),n===l.HALF_FLOAT&&(s=l.R16F),n===l.UNSIGNED_BYTE&&(s=l.R8),n===l.UNSIGNED_SHORT&&o&&(s=o.R16_EXT),n===l.SHORT&&o&&(s=o.R16_SNORM_EXT)),t===l.RED_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.R8UI),n===l.UNSIGNED_SHORT&&(s=l.R16UI),n===l.UNSIGNED_INT&&(s=l.R32UI),n===l.BYTE&&(s=l.R8I),n===l.SHORT&&(s=l.R16I),n===l.INT&&(s=l.R32I)),t===l.RG&&(n===l.FLOAT&&(s=l.RG32F),n===l.HALF_FLOAT&&(s=l.RG16F),n===l.UNSIGNED_BYTE&&(s=l.RG8),n===l.UNSIGNED_SHORT&&o&&(s=o.RG16_EXT),n===l.SHORT&&o&&(s=o.RG16_SNORM_EXT)),t===l.RG_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RG8UI),n===l.UNSIGNED_SHORT&&(s=l.RG16UI),n===l.UNSIGNED_INT&&(s=l.RG32UI),n===l.BYTE&&(s=l.RG8I),n===l.SHORT&&(s=l.RG16I),n===l.INT&&(s=l.RG32I)),t===l.RGB_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RGB8UI),n===l.UNSIGNED_SHORT&&(s=l.RGB16UI),n===l.UNSIGNED_INT&&(s=l.RGB32UI),n===l.BYTE&&(s=l.RGB8I),n===l.SHORT&&(s=l.RGB16I),n===l.INT&&(s=l.RGB32I)),t===l.RGBA_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RGBA8UI),n===l.UNSIGNED_SHORT&&(s=l.RGBA16UI),n===l.UNSIGNED_INT&&(s=l.RGBA32UI),n===l.BYTE&&(s=l.RGBA8I),n===l.SHORT&&(s=l.RGBA16I),n===l.INT&&(s=l.RGBA32I)),t===l.RGB&&(n===l.UNSIGNED_SHORT&&o&&(s=o.RGB16_EXT),n===l.SHORT&&o&&(s=o.RGB16_SNORM_EXT),n===l.UNSIGNED_INT_5_9_9_9_REV&&(s=l.RGB9_E5),n===l.UNSIGNED_INT_10F_11F_11F_REV&&(s=l.R11F_G11F_B10F)),t===l.RGBA){let e=a?ut:J.getTransfer(i);n===l.FLOAT&&(s=l.RGBA32F),n===l.HALF_FLOAT&&(s=l.RGBA16F),n===l.UNSIGNED_BYTE&&(s=e===`srgb`?l.SRGB8_ALPHA8:l.RGBA8),n===l.UNSIGNED_SHORT&&o&&(s=o.RGBA16_EXT),n===l.SHORT&&o&&(s=o.RGBA16_SNORM_EXT),n===l.UNSIGNED_SHORT_4_4_4_4&&(s=l.RGBA4),n===l.UNSIGNED_SHORT_5_5_5_1&&(s=l.RGB5_A1)}return(s===l.R16F||s===l.R32F||s===l.RG16F||s===l.RG32F||s===l.RGBA16F||s===l.RGBA32F)&&u.get(`EXT_color_buffer_float`),s}function N(e,t){let n;return e?t===null||t===1014||t===1020?n=l.DEPTH24_STENCIL8:t===1015?n=l.DEPTH32F_STENCIL8:t===1012&&(n=l.DEPTH24_STENCIL8,H(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):t===null||t===1014||t===1020?n=l.DEPTH_COMPONENT24:t===1015?n=l.DEPTH_COMPONENT32F:t===1012&&(n=l.DEPTH_COMPONENT16),n}function P(e,t){return k(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ee(e){let t=new WeakRef(e);f.get(e).__ref=t,C.add(t),w.register(e,t,t)}function F(e){let t=f.get(e).__ref;t!==void 0&&(C.delete(t),w.unregister(t))}function te(e){ne(e.target)}function I(e){re(e.target)}function ne(e){e.removeEventListener(`dispose`,te),F(e),ie(e),e.isVideoTexture&&y.delete(e),e.isHTMLTexture&&b.delete(e)}function re(e){e.removeEventListener(`dispose`,I),F(e),oe(e)}function ie(e){let t=f.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=S.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&ae(e),Object.keys(r).length===0&&S.delete(n)}f.remove(e)}function ae(e){let t=f.get(e);l.deleteTexture(t.__webglTexture);let n=e.source,r=S.get(n);delete r[t.__cacheKey],h.memory.textures--}function oe(e){let t=f.get(e);t.__depthDisposeCallback&&t.__depthDisposeCallback();let n=e.depthTexture;if(n&&n.renderTarget===e&&ne(n),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(t.__webglFramebuffer[e]))for(let n=0;n<t.__webglFramebuffer[e].length;n++)l.deleteFramebuffer(t.__webglFramebuffer[e][n]);else l.deleteFramebuffer(t.__webglFramebuffer[e]);t.__webglDepthbuffer&&l.deleteRenderbuffer(t.__webglDepthbuffer[e])}else{if(Array.isArray(t.__webglFramebuffer))for(let e=0;e<t.__webglFramebuffer.length;e++)l.deleteFramebuffer(t.__webglFramebuffer[e]);else l.deleteFramebuffer(t.__webglFramebuffer);if(t.__webglDepthbuffer&&l.deleteRenderbuffer(t.__webglDepthbuffer),t.__webglMultisampledFramebuffer&&l.deleteFramebuffer(t.__webglMultisampledFramebuffer),t.__webglColorRenderbuffer)for(let e=0;e<t.__webglColorRenderbuffer.length;e++)t.__webglColorRenderbuffer[e]&&l.deleteRenderbuffer(t.__webglColorRenderbuffer[e]);t.__webglDepthRenderbuffer&&l.deleteRenderbuffer(t.__webglDepthRenderbuffer)}let r=e.textures;for(let e=0,t=r.length;e<t;e++){let t=f.get(r[e]);t.__webglTexture&&(l.deleteTexture(t.__webglTexture),h.memory.textures--),f.remove(r[e])}f.remove(e)}let L=0;function se(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ce(e,t){let n=f.get(e);if(e.isVideoTexture&&function(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&n.__version!==e.version){let r=e.image;if(r===null)H(`WebGLRenderer: Texture marked for update but no image data found.`);else if(r.complete===!1)H(`WebGLRenderer: Texture marked for update but image is incomplete`);else{_e(n,e,t);return}}else e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null);d.bindTexture(l.TEXTURE_2D,n.__webglTexture,l.TEXTURE0+t)}function le(e,t){let n=f.get(e);e.version>0&&n.__version!==e.version?ve(n,e,t):d.bindTexture(l.TEXTURE_CUBE_MAP,n.__webglTexture,l.TEXTURE0+t)}let ue={[e]:l.REPEAT,[t]:l.CLAMP_TO_EDGE,[n]:l.MIRRORED_REPEAT},de={[r]:l.NEAREST,[i]:l.NEAREST_MIPMAP_NEAREST,[a]:l.NEAREST_MIPMAP_LINEAR,[o]:l.LINEAR,[s]:l.LINEAR_MIPMAP_NEAREST,[c]:l.LINEAR_MIPMAP_LINEAR},fe={512:l.NEVER,519:l.ALWAYS,513:l.LESS,515:l.LEQUAL,514:l.EQUAL,518:l.GEQUAL,516:l.GREATER,517:l.NOTEQUAL};function pe(e,t){if(t.type===1015&&u.has(`OES_texture_float_linear`)===!1&&(t.magFilter===1006||t.magFilter===1007||t.magFilter===1005||t.magFilter===1008||t.minFilter===1006||t.minFilter===1007||t.minFilter===1005||t.minFilter===1008)&&H(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),l.texParameteri(e,l.TEXTURE_WRAP_S,ue[t.wrapS]),l.texParameteri(e,l.TEXTURE_WRAP_T,ue[t.wrapT]),(e===l.TEXTURE_3D||e===l.TEXTURE_2D_ARRAY)&&l.texParameteri(e,l.TEXTURE_WRAP_R,ue[t.wrapR]),l.texParameteri(e,l.TEXTURE_MAG_FILTER,de[t.magFilter]),l.texParameteri(e,l.TEXTURE_MIN_FILTER,de[t.minFilter]),t.compareFunction&&(l.texParameteri(e,l.TEXTURE_COMPARE_MODE,l.COMPARE_REF_TO_TEXTURE),l.texParameteri(e,l.TEXTURE_COMPARE_FUNC,fe[t.compareFunction])),u.has(`EXT_texture_filter_anisotropic`)===!0){if(t.magFilter===1003||t.minFilter!==1005&&t.minFilter!==1008||t.type===1015&&u.has(`OES_texture_float_linear`)===!1)return;if(t.anisotropy>1||f.get(t).__currentAnisotropy){let n=u.get(`EXT_texture_filter_anisotropic`);l.texParameterf(e,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,p.getMaxAnisotropy())),f.get(t).__currentAnisotropy=t.anisotropy}}}function me(e,t){let n=!1;e.__webglInit===void 0&&(e.__webglInit=!0,t.addEventListener(`dispose`,te),ee(t));let r=t.source,i=S.get(r);i===void 0&&(i={},S.set(r,i));let a=se(t);if(a!==e.__cacheKey){i[a]===void 0&&(i[a]={texture:l.createTexture(),usedTimes:0},h.memory.textures++,n=!0),i[a].usedTimes++;let r=i[e.__cacheKey];r!==void 0&&(i[e.__cacheKey].usedTimes--,r.usedTimes===0&&ae(t)),e.__cacheKey=a,e.__webglTexture=i[a].texture}return n}function he(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ge(e,t,n,r){let i=e.updateRanges;if(i.length===0)d.texSubImage2D(l.TEXTURE_2D,0,0,0,t.width,t.height,n,r,t.data);else{i.sort((e,t)=>e.start-t.start);let a=0;for(let e=1;e<i.length;e++){let n=i[a],r=i[e],o=n.start+n.count,s=he(r.start,t.width,4),c=he(n.start,t.width,4);r.start<=o+1&&s===c&&he(r.start+r.count-1,t.width,4)===s?n.count=Math.max(n.count,r.start+r.count-n.start):(++a,i[a]=r)}i.length=a+1;let o=d.getParameter(l.UNPACK_ROW_LENGTH),s=d.getParameter(l.UNPACK_SKIP_PIXELS),c=d.getParameter(l.UNPACK_SKIP_ROWS);d.pixelStorei(l.UNPACK_ROW_LENGTH,t.width);for(let e=0,a=i.length;e<a;e++){let a=i[e],o=Math.floor(a.start/4),s=Math.ceil(a.count/4),c=o%t.width,u=Math.floor(o/t.width),f=s;d.pixelStorei(l.UNPACK_SKIP_PIXELS,c),d.pixelStorei(l.UNPACK_SKIP_ROWS,u),d.texSubImage2D(l.TEXTURE_2D,0,c,u,f,1,n,r,t.data)}e.clearUpdateRanges(),d.pixelStorei(l.UNPACK_ROW_LENGTH,o),d.pixelStorei(l.UNPACK_SKIP_PIXELS,s),d.pixelStorei(l.UNPACK_SKIP_ROWS,c)}}function _e(e,t,n){let r=l.TEXTURE_2D;(t.isDataArrayTexture||t.isCompressedArrayTexture)&&(r=l.TEXTURE_2D_ARRAY),t.isData3DTexture&&(r=l.TEXTURE_3D);let i=me(e,t),a=t.source;d.bindTexture(r,e.__webglTexture,l.TEXTURE0+n);let o=f.get(a);if(a.version!==o.__version||i===!0){if(d.activeTexture(l.TEXTURE0+n),!(typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap)){let e=J.getPrimaries(J.workingColorSpace),n=t.colorSpace===``?null:J.getPrimaries(t.colorSpace),r=t.colorSpace===``||e===n?l.NONE:l.BROWSER_DEFAULT_WEBGL;d.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,t.flipY),d.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),d.pixelStorei(l.UNPACK_COLORSPACE_CONVERSION_WEBGL,r)}d.pixelStorei(l.UNPACK_ALIGNMENT,t.unpackAlignment);let e=O(t.image,!1,p.maxTextureSize);e=Ee(t,e);let s=m.convert(t.format,t.colorSpace),c=m.convert(t.type),u=M(t.internalFormat,s,c,t.normalized,t.colorSpace,t.isVideoTexture);pe(r,t);let f,h=t.mipmaps,g=t.isVideoTexture!==!0,_=o.__version===void 0||i===!0,v=a.dataReady,y=P(t,e);if(t.isDepthTexture)u=N(t.format===D,t.type),_&&(g?d.texStorage2D(l.TEXTURE_2D,1,u,e.width,e.height):d.texImage2D(l.TEXTURE_2D,0,u,e.width,e.height,0,s,c,null));else if(t.isDataTexture){if(h.length>0){g&&_&&d.texStorage2D(l.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let e=0,t=h.length;e<t;e++)f=h[e],g?v&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,f.width,f.height,s,c,f.data):d.texImage2D(l.TEXTURE_2D,e,u,f.width,f.height,0,s,c,f.data);t.generateMipmaps=!1}else g?(_&&d.texStorage2D(l.TEXTURE_2D,y,u,e.width,e.height),v&&ge(t,e,s,c)):d.texImage2D(l.TEXTURE_2D,0,u,e.width,e.height,0,s,c,e.data)}else if(t.isCompressedTexture){if(t.isCompressedArrayTexture){g&&_&&d.texStorage3D(l.TEXTURE_2D_ARRAY,y,u,h[0].width,h[0].height,e.depth);for(let n=0,r=h.length;n<r;n++)if(f=h[n],t.format!==1023){if(s!==null){if(g){if(v){if(t.layerUpdates.size>0){let e=Sf(f.width,f.height,t.format,t.type);for(let r of t.layerUpdates){let t=f.data.subarray(r*e/f.data.BYTES_PER_ELEMENT,(r+1)*e/f.data.BYTES_PER_ELEMENT);d.compressedTexSubImage3D(l.TEXTURE_2D_ARRAY,n,0,0,r,f.width,f.height,1,s,t)}}else d.compressedTexSubImage3D(l.TEXTURE_2D_ARRAY,n,0,0,0,f.width,f.height,e.depth,s,f.data)}}else d.compressedTexImage3D(l.TEXTURE_2D_ARRAY,n,u,f.width,f.height,e.depth,0,f.data,0,0)}else H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&d.texSubImage3D(l.TEXTURE_2D_ARRAY,n,0,0,0,f.width,f.height,e.depth,s,c,f.data):d.texImage3D(l.TEXTURE_2D_ARRAY,n,u,f.width,f.height,e.depth,0,s,c,f.data);t.layerUpdates.size>0&&t.clearLayerUpdates()}else{g&&_&&d.texStorage2D(l.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let e=0,n=h.length;e<n;e++)f=h[e],t.format===1023?g?v&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,f.width,f.height,s,c,f.data):d.texImage2D(l.TEXTURE_2D,e,u,f.width,f.height,0,s,c,f.data):s===null?H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&d.compressedTexSubImage2D(l.TEXTURE_2D,e,0,0,f.width,f.height,s,f.data):d.compressedTexImage2D(l.TEXTURE_2D,e,u,f.width,f.height,0,f.data)}}else if(t.isDataArrayTexture){if(g){if(_&&d.texStorage3D(l.TEXTURE_2D_ARRAY,y,u,e.width,e.height,e.depth),v){if(t.layerUpdates.size>0){let n=Sf(e.width,e.height,t.format,t.type);for(let r of t.layerUpdates){let t=e.data.subarray(r*n/e.data.BYTES_PER_ELEMENT,(r+1)*n/e.data.BYTES_PER_ELEMENT);d.texSubImage3D(l.TEXTURE_2D_ARRAY,0,0,0,r,e.width,e.height,1,s,c,t)}t.clearLayerUpdates()}else d.texSubImage3D(l.TEXTURE_2D_ARRAY,0,0,0,0,e.width,e.height,e.depth,s,c,e.data)}}else d.texImage3D(l.TEXTURE_2D_ARRAY,0,u,e.width,e.height,e.depth,0,s,c,e.data)}else if(t.isData3DTexture)g?(_&&d.texStorage3D(l.TEXTURE_3D,y,u,e.width,e.height,e.depth),v&&d.texSubImage3D(l.TEXTURE_3D,0,0,0,0,e.width,e.height,e.depth,s,c,e.data)):d.texImage3D(l.TEXTURE_3D,0,u,e.width,e.height,e.depth,0,s,c,e.data);else if(t.isFramebufferTexture){if(_){if(g)d.texStorage2D(l.TEXTURE_2D,y,u,e.width,e.height);else{let t=e.width,n=e.height;for(let e=0;e<y;e++)d.texImage2D(l.TEXTURE_2D,e,u,t,n,0,s,c,null),t>>=1,n>>=1}}}else if(t.isHTMLTexture){if(`texElementImage2D`in l){let n=l.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),e.parentNode!==n){n.appendChild(e),b.add(t),n.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(l.texElementImage2D.length===3)l.texElementImage2D(l.TEXTURE_2D,l.RGBA8,e);else{let t=l.RGBA,n=l.RGBA,r=l.UNSIGNED_BYTE;l.texElementImage2D(l.TEXTURE_2D,0,t,n,r,e)}l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let e=et(h[0]);d.texStorage2D(l.TEXTURE_2D,y,u,e.width,e.height)}for(let e=0,t=h.length;e<t;e++)f=h[e],g?v&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,s,c,f):d.texImage2D(l.TEXTURE_2D,e,u,s,c,f);t.generateMipmaps=!1}else if(g){if(_){let t=et(e);d.texStorage2D(l.TEXTURE_2D,y,u,t.width,t.height)}v&&d.texSubImage2D(l.TEXTURE_2D,0,0,0,s,c,e)}else d.texImage2D(l.TEXTURE_2D,0,u,s,c,e);k(t)&&t.mipmapsAutoUpdate===!0&&A(r),o.__version=a.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function ve(e,t,n){if(t.image.length!==6)return;let r=me(e,t),i=t.source;d.bindTexture(l.TEXTURE_CUBE_MAP,e.__webglTexture,l.TEXTURE0+n);let a=f.get(i);if(i.version!==a.__version||r===!0){d.activeTexture(l.TEXTURE0+n);let e=J.getPrimaries(J.workingColorSpace),o=t.colorSpace===``?null:J.getPrimaries(t.colorSpace),s=t.colorSpace===``||e===o?l.NONE:l.BROWSER_DEFAULT_WEBGL;d.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,t.flipY),d.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),d.pixelStorei(l.UNPACK_ALIGNMENT,t.unpackAlignment),d.pixelStorei(l.UNPACK_COLORSPACE_CONVERSION_WEBGL,s);let c=t.isCompressedTexture||t.image[0].isCompressedTexture,u=t.image[0]&&t.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!c&&!u?f[e]=O(t.image[e],!0,p.maxCubemapSize):f[e]=u?t.image[e].image:t.image[e],f[e]=Ee(t,f[e]);let h=f[0],g=m.convert(t.format,t.colorSpace),_=m.convert(t.type),v=M(t.internalFormat,g,_,t.normalized,t.colorSpace),y=t.isVideoTexture!==!0,b=a.__version===void 0||r===!0,x=i.dataReady,S=P(t,h),C;if(pe(l.TEXTURE_CUBE_MAP,t),t.isDepthTexture){if(v=N(t.format===D,t.type),b){if(y)d.texStorage2D(l.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let e=0;e<6;e++)d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,h.width,h.height,0,g,_,null)}}else if(c){y&&b&&d.texStorage2D(l.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let e=0;e<6;e++){C=f[e].mipmaps;for(let n=0;n<C.length;n++){let r=C[n];t.format===1023?y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,g,_,r.data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,v,r.width,r.height,0,g,_,r.data):g===null?H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&d.compressedTexSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,g,r.data):d.compressedTexImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,v,r.width,r.height,0,r.data)}}}else{if(C=t.mipmaps,y&&b){C.length>0&&S++;let e=et(f[0]);d.texStorage2D(l.TEXTURE_CUBE_MAP,S,v,e.width,e.height)}for(let e=0;e<6;e++)if(u){y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,f[e].width,f[e].height,g,_,f[e].data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,f[e].width,f[e].height,0,g,_,f[e].data);for(let t=0;t<C.length;t++){let n=C[t].image[e].image;y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,n.width,n.height,g,_,n.data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,v,n.width,n.height,0,g,_,n.data)}}else{y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,g,_,f[e]):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,g,_,f[e]);for(let t=0;t<C.length;t++){let n=C[t];y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,g,_,n.image[e]):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,v,g,_,n.image[e])}}}k(t)&&t.mipmapsAutoUpdate===!0&&A(l.TEXTURE_CUBE_MAP),a.__version=i.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function ye(e,t,n,r,i,a){let o=m.convert(n.format,n.colorSpace),s=m.convert(n.type),c=M(n.internalFormat,o,s,n.normalized,n.colorSpace),u=f.get(t),p=f.get(n);if(p.__renderTarget=t,!u.__hasExternalTextures){let e=Math.max(1,t.width>>a),n=Math.max(1,t.height>>a);i===l.TEXTURE_3D||i===l.TEXTURE_2D_ARRAY?d.texImage3D(i,a,c,e,n,t.depth,0,o,s,null):d.texImage2D(i,a,c,e,n,0,o,s,null)}d.bindFramebuffer(l.FRAMEBUFFER,e),Te(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,r,i,p.__webglTexture,0,we(t)):(i===l.TEXTURE_2D||i>=l.TEXTURE_CUBE_MAP_POSITIVE_X&&i<=l.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&l.framebufferTexture2D(l.FRAMEBUFFER,r,i,p.__webglTexture,a),d.bindFramebuffer(l.FRAMEBUFFER,null)}function be(e,t,n){if(l.bindRenderbuffer(l.RENDERBUFFER,e),t.depthBuffer){let r=t.depthTexture,i=r&&r.isDepthTexture?r.type:null,a=N(t.stencilBuffer,i),o=t.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;Te(t)?g.renderbufferStorageMultisampleEXT(l.RENDERBUFFER,we(t),a,t.width,t.height):n?l.renderbufferStorageMultisample(l.RENDERBUFFER,we(t),a,t.width,t.height):l.renderbufferStorage(l.RENDERBUFFER,a,t.width,t.height),l.framebufferRenderbuffer(l.FRAMEBUFFER,o,l.RENDERBUFFER,e)}else{let e=t.textures;for(let r=0;r<e.length;r++){let i=e[r],a=m.convert(i.format,i.colorSpace),o=m.convert(i.type),s=M(i.internalFormat,a,o,i.normalized,i.colorSpace);Te(t)?g.renderbufferStorageMultisampleEXT(l.RENDERBUFFER,we(t),s,t.width,t.height):n?l.renderbufferStorageMultisample(l.RENDERBUFFER,we(t),s,t.width,t.height):l.renderbufferStorage(l.RENDERBUFFER,s,t.width,t.height)}}l.bindRenderbuffer(l.RENDERBUFFER,null)}function xe(e,t,n){let r=t.isWebGLCubeRenderTarget===!0;if(d.bindFramebuffer(l.FRAMEBUFFER,e),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let i=f.get(t.depthTexture);i.__renderTarget=t;let a=r?t.depthTexture.image[0]:t.depthTexture.image;i.__webglTexture&&a.width===t.width&&a.height===t.height||(a.width=t.width,a.height=t.height,t.depthTexture.needsUpdate=!0),r?le(t.depthTexture,0):ce(t.depthTexture,0);let o=i.__webglTexture,s=we(t),c=r?l.TEXTURE_CUBE_MAP_POSITIVE_X+n:l.TEXTURE_2D,u=t.depthTexture.format===1027?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;if(t.depthTexture.format===1026)Te(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,u,c,o,0,s):l.framebufferTexture2D(l.FRAMEBUFFER,u,c,o,0);else if(t.depthTexture.format===1027)Te(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,u,c,o,0,s):l.framebufferTexture2D(l.FRAMEBUFFER,u,c,o,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Se(e){let t=f.get(e),n=e.isWebGLCubeRenderTarget===!0;if(t.__boundDepthTexture!==e.depthTexture){let n=e.depthTexture;if(t.__depthDisposeCallback&&t.__depthDisposeCallback(),n){let e=()=>{delete t.__boundDepthTexture,delete t.__depthDisposeCallback,n.removeEventListener(`dispose`,e)};n.addEventListener(`dispose`,e),t.__depthDisposeCallback=e}t.__boundDepthTexture=n}if(e.depthTexture&&!t.__autoAllocateDepthBuffer){if(n)for(let n=0;n<6;n++)xe(t.__webglFramebuffer[n],e,n);else e.texture.mipmaps.length>0?xe(t.__webglFramebuffer[0],e,0):xe(t.__webglFramebuffer,e,0)}else if(n){t.__webglDepthbuffer=[];for(let n=0;n<6;n++)if(d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer[n]),t.__webglDepthbuffer[n]===void 0)t.__webglDepthbuffer[n]=l.createRenderbuffer(),be(t.__webglDepthbuffer[n],e,!1);else{let r=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,i=t.__webglDepthbuffer[n];l.bindRenderbuffer(l.RENDERBUFFER,i),l.framebufferRenderbuffer(l.FRAMEBUFFER,r,l.RENDERBUFFER,i)}}else if(e.texture.mipmaps.length>0?d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer[0]):d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer),t.__webglDepthbuffer===void 0)t.__webglDepthbuffer=l.createRenderbuffer(),be(t.__webglDepthbuffer,e,!1);else{let n=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,r=t.__webglDepthbuffer;l.bindRenderbuffer(l.RENDERBUFFER,r),l.framebufferRenderbuffer(l.FRAMEBUFFER,n,l.RENDERBUFFER,r)}d.bindFramebuffer(l.FRAMEBUFFER,null)}let Ce=[];function we(e){return Math.min(p.maxSamples,e.samples)}function Te(e){let t=f.get(e);return e.samples>0&&u.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function Ee(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(J.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&H(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):U(`WebGLTextures: Unsupported texture color space:`,n)),t}function et(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=function(){let e=L;return e>=p.maxTextures&&H(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+p.maxTextures),L+=1,e},this.resetTextureUnits=function(){L=0},this.getTextureUnits=function(){return L},this.setTextureUnits=function(e){L=e},this.setTexture2D=ce,this.setTexture2DArray=function(e,t){let n=f.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?_e(n,e,t):(e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null),d.bindTexture(l.TEXTURE_2D_ARRAY,n.__webglTexture,l.TEXTURE0+t))},this.setTexture3D=function(e,t){let n=f.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?_e(n,e,t):d.bindTexture(l.TEXTURE_3D,n.__webglTexture,l.TEXTURE0+t)},this.setTextureCube=le,this.rebindTextures=function(e,t,n){let r=f.get(e);t!==void 0&&ye(r.__webglFramebuffer,e,e.texture,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,0),n!==void 0&&Se(e)},this.setupRenderTarget=function(e){let t=e.texture,n=f.get(e),r=f.get(t);e.addEventListener(`dispose`,I),ee(e);let i=e.textures,a=e.isWebGLCubeRenderTarget===!0,o=i.length>1;if(o||(r.__webglTexture===void 0&&(r.__webglTexture=l.createTexture()),r.__version=t.version,h.memory.textures++),a){n.__webglFramebuffer=[];for(let e=0;e<6;e++)if(t.mipmaps.length>0){n.__webglFramebuffer[e]=[];for(let r=0;r<t.mipmaps.length;r++)n.__webglFramebuffer[e][r]=l.createFramebuffer()}else n.__webglFramebuffer[e]=l.createFramebuffer()}else{if(t.mipmaps.length>0){n.__webglFramebuffer=[];for(let e=0;e<t.mipmaps.length;e++)n.__webglFramebuffer[e]=l.createFramebuffer()}else n.__webglFramebuffer=l.createFramebuffer();if(o)for(let e=0,t=i.length;e<t;e++){let t=f.get(i[e]);t.__webglTexture===void 0&&(t.__webglTexture=l.createTexture(),h.memory.textures++)}if(e.samples>0&&Te(e)===!1){n.__webglMultisampledFramebuffer=l.createFramebuffer(),n.__webglColorRenderbuffer=[],d.bindFramebuffer(l.FRAMEBUFFER,n.__webglMultisampledFramebuffer);for(let t=0;t<i.length;t++){let r=i[t];n.__webglColorRenderbuffer[t]=l.createRenderbuffer(),l.bindRenderbuffer(l.RENDERBUFFER,n.__webglColorRenderbuffer[t]);let a=m.convert(r.format,r.colorSpace),o=m.convert(r.type),s=M(r.internalFormat,a,o,r.normalized,r.colorSpace,e.isXRRenderTarget===!0),c=we(e);l.renderbufferStorageMultisample(l.RENDERBUFFER,c,s,e.width,e.height),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+t,l.RENDERBUFFER,n.__webglColorRenderbuffer[t])}l.bindRenderbuffer(l.RENDERBUFFER,null),e.depthBuffer&&(n.__webglDepthRenderbuffer=l.createRenderbuffer(),be(n.__webglDepthRenderbuffer,e,!0)),d.bindFramebuffer(l.FRAMEBUFFER,null)}}if(a){d.bindTexture(l.TEXTURE_CUBE_MAP,r.__webglTexture),pe(l.TEXTURE_CUBE_MAP,t);for(let r=0;r<6;r++)if(t.mipmaps.length>0)for(let i=0;i<t.mipmaps.length;i++)ye(n.__webglFramebuffer[r][i],e,t,l.COLOR_ATTACHMENT0,l.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else ye(n.__webglFramebuffer[r],e,t,l.COLOR_ATTACHMENT0,l.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);k(t)?A(l.TEXTURE_CUBE_MAP):t.mipmaps.length>0&&l.texParameteri(l.TEXTURE_CUBE_MAP,l.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),d.unbindTexture()}else if(o){for(let t=0,r=i.length;t<r;t++){let r=i[t],a=f.get(r),o=l.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(o=e.isWebGL3DRenderTarget?l.TEXTURE_3D:l.TEXTURE_2D_ARRAY),d.bindTexture(o,a.__webglTexture),pe(o,r),ye(n.__webglFramebuffer,e,r,l.COLOR_ATTACHMENT0+t,o,0),k(r)&&A(o)}d.unbindTexture()}else{let i=l.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?l.TEXTURE_3D:l.TEXTURE_2D_ARRAY),d.bindTexture(i,r.__webglTexture),pe(i,t),t.mipmaps.length>0)for(let r=0;r<t.mipmaps.length;r++)ye(n.__webglFramebuffer[r],e,t,l.COLOR_ATTACHMENT0,i,r);else ye(n.__webglFramebuffer,e,t,l.COLOR_ATTACHMENT0,i,0);k(t)?A(i):t.mipmaps.length>0&&l.texParameteri(i,l.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),d.unbindTexture()}e.depthBuffer&&Se(e)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(k(r)&&r.mipmapsAutoUpdate===!0){let t=j(e),n=f.get(r).__webglTexture;d.bindTexture(t,n),A(t),d.unbindTexture()}}},this.updateMultisampleRenderTarget=function(e){if(e.samples>0){if(Te(e)===!1){let t=e.textures,n=e.width,r=e.height,i=l.COLOR_BUFFER_BIT,a=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,o=f.get(e),s=t.length>1;if(s)for(let e=0;e<t.length;e++)d.bindFramebuffer(l.FRAMEBUFFER,o.__webglMultisampledFramebuffer),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.RENDERBUFFER,null),d.bindFramebuffer(l.FRAMEBUFFER,o.__webglFramebuffer),l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.TEXTURE_2D,null,0);d.bindFramebuffer(l.READ_FRAMEBUFFER,o.__webglMultisampledFramebuffer),e.texture.mipmaps.length>0?d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglFramebuffer[0]):d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglFramebuffer);for(let c=0;c<t.length;c++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(i|=l.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(i|=l.STENCIL_BUFFER_BIT)),s){l.framebufferRenderbuffer(l.READ_FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.RENDERBUFFER,o.__webglColorRenderbuffer[c]);let e=f.get(t[c]).__webglTexture;l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,e,0)}l.blitFramebuffer(0,0,n,r,0,0,n,r,i,l.NEAREST),_===!0&&(Ce.length=0,Ce.push(l.COLOR_ATTACHMENT0+c),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&Ce.push(a),l.invalidateFramebuffer(l.READ_FRAMEBUFFER,Ce))}if(d.bindFramebuffer(l.READ_FRAMEBUFFER,null),d.bindFramebuffer(l.DRAW_FRAMEBUFFER,null),s)for(let e=0;e<t.length;e++){d.bindFramebuffer(l.FRAMEBUFFER,o.__webglMultisampledFramebuffer),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.RENDERBUFFER,o.__webglColorRenderbuffer[e]);let n=f.get(t[e]).__webglTexture;d.bindFramebuffer(l.FRAMEBUFFER,o.__webglFramebuffer),l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.TEXTURE_2D,n,0)}d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&_){let t=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;l.invalidateFramebuffer(l.DRAW_FRAMEBUFFER,[t])}}},this.setupDepthRenderbuffer=Se,this.setupFrameBufferTexture=ye,this.useMultisampledRTT=Te,this.dispose=function(){for(let e of C){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?re(t):ne(t))}C.clear(),b.clear()}}function p1(e,t){return{convert:function(n,r=``){let i,a=J.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var m1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,h1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,g1=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new pc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new nd({vertexShader:m1,fragmentShader:h1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new gs(new yu(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},_1=class extends Et{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,d=null,f=null,p=null,m=null,g=typeof XRWebGLBinding<`u`,_=new g1,v={},y=t.getContextAttributes(),x=null,S=null,C=[],w=[],O=new G,k=null,A=null,j=new sf;j.viewport=new er;let M=new sf;M.viewport=new er;let N=[j,M],P=new ff,ee=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new si,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new si,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new si,C[e]=t),t.getHandSpace()};function te(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function I(){r.removeEventListener(`select`,te),r.removeEventListener(`selectstart`,te),r.removeEventListener(`selectend`,te),r.removeEventListener(`squeeze`,te),r.removeEventListener(`squeezestart`,te),r.removeEventListener(`squeezeend`,te),r.removeEventListener(`end`,I),r.removeEventListener(`inputsourceschange`,ne);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}ee=null,F=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),p=null,f=null,d=null,r=null,S=null,oe.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&H(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&H(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,te),r.addEventListener(`selectstart`,te),r.addEventListener(`selectend`,te),r.addEventListener(`squeeze`,te),r.addEventListener(`squeezestart`,te),r.addEventListener(`squeezeend`,te),r.addEventListener(`end`,I),r.addEventListener(`inputsourceschange`,ne),y.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?D:E,a=y.stencil?b:h);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new nr(f.textureWidth,f.textureHeight,{format:T,type:u,depthTexture:new dc(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new nr(p.framebufferWidth,p.framebufferHeight,{format:T,type:u,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),oe.setContext(r),oe.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function ne(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function re(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),P.near=M.near=j.near=t,P.far=M.far=j.far=n,(ee!==P.near||F!==P.far)&&(r.updateRenderState({depthNear:P.near,depthFar:P.far}),ee=P.near,F=P.far),P.layers.mask=e.layers.mask|6,j.layers.mask=P.layers.mask&-5,M.layers.mask=P.layers.mask&-3;let i=e.parent,a=P.cameras;re(P,i);for(let e=0;e<a.length;e++)re(a[e],i);P.projectionMatrix.copy(j.projectionMatrix),P.projectionMatrixInverse.copy(j.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),ie(e,P,i)};function ie(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=nn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(P)},this.getCameraTexture=function(e){return v[e]};let ae=null,oe=new wf;oe.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==P.cameras.length&&(P.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=N[n];o===void 0&&(o=new sf,o.layers.enable(n),o.viewport=new er,N[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(P.matrix.copy(o.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),i===!0&&P.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new pc,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ae&&ae(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}),this.setAnimationLoop=function(e){ae=e},this.dispose=function(){}}},v1=new Y,y1=new q;y1.set(-1,0,0,0,1,0,0,0,1);function b1(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(v1.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(y1),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,Tu(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function x1(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?H(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):H(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var S1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),C1=null;function w1(){return C1===null&&(C1=new ys(S1,16,16,A,_),C1.name=`DFG_LUT`,C1.minFilter=o,C1.magFilter=o,C1.wrapS=t,C1.wrapT=t,C1.generateMipmaps=!1,C1.needsUpdate=!0),C1}var T1=class{constructor(e={}){let{canvas:t=yt(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:l=!1,powerPreference:d=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:m=!1,outputBufferType:g=u}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);x=n.getContextAttributes().alpha}else x=a;let S=g,C=new Set([M,j,k]),w=new Set([u,h,p,b,v,y]),T=new Uint32Array(4),E=new Int32Array(4),D={textures:[],min:[],max:[],resolution:[]},O=null,A=null,N=[],P=[],ee=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let F=this,te=!1,I=null,ne=null,re=null,ie=null;this._outputColorSpace=lt;let ae=0,oe=0,L=null,se=-1,ce=null,le=new er,ue=new er,de=null,fe=new fi(0),pe=0,me=t.width,he=t.height,ge=1,_e=null,ve=null,ye=new er(0,0,me,he),be=new er(0,0,me,he),xe=!1,Se=new ac,Ce=new sc,we=!1,Te=!1,Ee=new Y,et=new K,tt=new er,nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},rt=!1;function it(){return L===null?ge:1}let R=n;function at(e,n){return t.getContext(e,n)}let ot,st,z,ct,B,V,ut,dt,ft,pt,mt,gt,_t,vt,bt,St,Ct,Tt,Et,en,tn,nn,rn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,on,!1),t.addEventListener(`webglcontextrestored`,sn,!1),t.addEventListener(`webglcontextcreationerror`,cn,!1),R===null){let t=`webgl2`;if((R=at(t,e))===null)throw at(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}W()}catch(e){throw t.removeEventListener(`webglcontextlost`,on,!1),t.removeEventListener(`webglcontextrestored`,sn,!1),t.removeEventListener(`webglcontextcreationerror`,cn,!1),U(`WebGLRenderer: `+e.message),e}function W(){ot=new Ep(R),ot.init(),tn=new p1(R,ot),st=new op(R,ot,e,tn),z=new d1(R,ot),st.reversedDepthBuffer&&m&&z.buffers.depth.setReversed(!0),ne=R.createFramebuffer(),re=R.createFramebuffer(),ie=R.createFramebuffer(),ct=new nm(R),B=new v_,V=new f1(R,ot,z,B,st,tn,ct),ut=new Tp(F),dt=new Tf(R),nn=new ip(R,dt),ft=new em(R,dt,ct,nn),pt=new im(R,ft,dt,nn,ct),Tt=new rm(R,st,V),bt=new sp(B),mt=new __(F,ut,ot,st,nn,bt),gt=new b1(F,B),_t=new S_,vt=new n1(ot),Ct=new rp(F,ut,z,pt,x,s),St=new u1(F,pt,st),rn=new x1(R,ct,st,z),Et=new ap(R,ot,ct),en=new tm(R,ot,ct),ct.programs=mt.programs,F.capabilities=st,F.extensions=ot,F.properties=B,F.renderLists=_t,F.shadowMap=St,F.state=z,F.info=ct}S!==1009&&(ee=new om(S,t.width,t.height,o,r,i));let an=new _1(F,R);this.xr=an,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let e=ot.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ot.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(e){e!==void 0&&(ge=e,this.setSize(me,he,!1))},this.getSize=function(e){return e.set(me,he)},this.setSize=function(e,n,r=!0){an.isPresenting?H(`WebGLRenderer: Can't change size while VR device is presenting.`):(me=e,he=n,t.width=Math.floor(e*ge),t.height=Math.floor(n*ge),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),ee!==null&&ee.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(me*ge,he*ge).floor()},this.setDrawingBufferSize=function(e,n,r){me=e,he=n,ge=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(S===1009)U(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){H(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ee.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(le)},this.getViewport=function(e){return e.copy(ye)},this.setViewport=function(e,t,n,r){e.isVector4?ye.set(e.x,e.y,e.z,e.w):ye.set(e,t,n,r),z.viewport(le.copy(ye).multiplyScalar(it()).round())},this.getScissor=function(e){return e.copy(be)},this.setScissor=function(e,t,n,r){e.isVector4?be.set(e.x,e.y,e.z,e.w):be.set(e,t,n,r),z.scissor(ue.copy(be).multiplyScalar(it()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(e){z.setScissorTest(xe=e)},this.setOpaqueSort=function(e){_e=e},this.setTransparentSort=function(e){ve=e},this.getClearColor=function(e){return e.copy(Ct.getClearColor())},this.setClearColor=function(){Ct.setClearColor(...arguments)},this.getClearAlpha=function(){return Ct.getClearAlpha()},this.setClearAlpha=function(){Ct.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(L!==null){let t=L.texture.format;e=C.has(t)}if(e){let e=L.texture.type,t=w.has(e),n=Ct.getClearColor(),r=Ct.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,R.clearBufferuiv(R.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,R.clearBufferiv(R.COLOR,0,E))}else r|=R.COLOR_BUFFER_BIT}t&&(r|=R.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&R.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),I=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,on,!1),t.removeEventListener(`webglcontextrestored`,sn,!1),t.removeEventListener(`webglcontextcreationerror`,cn,!1),Ct.dispose(),_t.dispose(),vt.dispose(),V.dispose(),B.dispose(),ut.dispose(),pt.dispose(),ft.dispose(),nn.dispose(),rn.dispose(),mt.dispose(),an.dispose(),an.removeEventListener(`sessionstart`,dn),an.removeEventListener(`sessionend`,fn),pn.stop()};function on(e){e.preventDefault(),xt(`WebGLRenderer: Context Lost.`),te=!0}function sn(){xt(`WebGLRenderer: Context Restored.`),te=!1;let e=ct.autoReset,t=St.enabled,n=St.autoUpdate,r=St.needsUpdate,i=St.type;W(),ct.autoReset=e,St.enabled=t,St.autoUpdate=n,St.needsUpdate=r,St.type=i}function cn(e){U(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ln(e){let t=e.target;t.removeEventListener(`dispose`,ln),function(e){(function(e){let t=B.get(e).programs;t!==void 0&&(t.forEach(function(e){mt.releaseProgram(e)}),e.isShaderMaterial&&mt.releaseShaderCache(e))})(e),B.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=nt);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Cn(e,t,n,r,i);z.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=ft.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;nn.setup(i,r,s,n,c);let h,g=Et;if(c!==null&&(h=dt.get(c),(g=en).setIndex(h)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*it()),g.setMode(R.LINES)):g.setMode(R.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*it()),i.isLineSegments?g.setMode(R.LINES):i.isLineLoop?g.setMode(R.LINE_LOOP):g.setMode(R.LINE_STRIP)}else i.isPoints?g.setMode(R.POINTS):i.isSprite&&g.setMode(R.TRIANGLES);if(i.isBatchedMesh){if(ot.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?dt.get(c).bytesPerElement:1,o=B.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(R,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function un(e,t,n,r){I!==null&&e.isNodeMaterial&&I.setObject(r,e),we===!0&&bt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,yn(e,t,r),e.side=0,e.needsUpdate=!0,yn(e,t,r),e.side=2):yn(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),I!==null&&I.renderStart(e,t,n),A=vt.get(n),A.init(t),P.push(A),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(A.pushLight(e),e.castShadow&&A.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(A.pushLight(e),e.castShadow&&A.pushShadow(e))}),A.setupLights(),I!==null&&I.updateLights(A.state.lightsArray),Te=this.localClippingEnabled,(we=bt.init(this.clippingPlanes,Te))===!0&&bt.setGlobalState(this.clippingPlanes,t),I!==null&&St.render(A.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];un(o,n,t,e),r.add(o)}else un(i,n,t,e),r.add(i)}}),A=P.pop(),I!==null&&I.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=B.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ot.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let G=null;function dn(){pn.stop()}function fn(){pn.start()}let pn=new wf;pn.setAnimationLoop(function(e){G&&G(e)}),typeof self<`u`&&pn.setContext(self),this.setAnimationLoop=function(e){G=e,an.setAnimationLoop(e),e===null?pn.stop():pn.start()},an.addEventListener(`sessionstart`,dn),an.addEventListener(`sessionend`,fn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){U(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(te===!0)return;I!==null&&I.renderStart(e,t);let n=an.enabled===!0&&an.isPresenting===!0,r=ee!==null&&(L===null||n)&&ee.begin(F,L);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),an.enabled===!0&&an.isPresenting===!0&&(ee===null||ee.isCompositing()===!1)&&(an.cameraAutoUpdate===!0&&an.updateCamera(t),t=an.getCamera()),e.isScene===!0&&e.onBeforeRender(F,e,t,L),A=vt.get(e,P.length),A.init(t),A.state.textureUnits=V.getTextureUnits(),P.push(A),Ee.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Ce.setFromArrayCamera(t):Se.setFromProjectionMatrix(Ee,ht,t.reversedDepth),Te=this.localClippingEnabled,we=bt.init(this.clippingPlanes,Te),O=_t.get(e,N.length),O.init(),N.push(O),this.info.render.frame++,an.enabled===!0&&an.isPresenting===!0){let e=F.xr.getDepthSensingMesh();e!==null&&q(e,t,-1/0,F.sortObjects)}q(e,t,0,F.sortObjects),O.finish(),I!==null&&I.updateLights(A.state.lightsArray),F.sortObjects===!0&&O.sort(_e,ve),(rt=an.enabled===!1||an.isPresenting===!1||an.hasDepthSensing()===!1)&&Ct.addToRenderList(O,e),this.info.autoReset===!0&&this.info.reset(),we===!0&&bt.beginShadows();let i=A.state.shadowsArray;if(St.render(i,e,t),we===!0&&bt.endShadows(),(r&&ee.hasRenderPass())===!1){let n=O.opaque,r=O.transmissive;if(A.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)hn(n,r,e,i[t]);rt&&Ct.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];mn(O,e,n,n.viewport)}}else r.length>0&&hn(n,r,e,t),rt&&Ct.render(e),mn(O,e,t)}L!==null&&oe===0&&(V.updateMultisampleRenderTarget(L),V.updateRenderTargetMipmap(L)),r&&ee.end(F),e.isScene===!0&&e.onAfterRender(F,e,t),nn.resetDefaultState(),se=-1,ce=null,P.pop(),P.length>0?(A=P[P.length-1],V.setTextureUnits(A.state.textureUnits),we===!0&&bt.setGlobalState(F.clippingPlanes,A.state.camera)):A=null,N.pop(),O=N.length>0?N[N.length-1]:null,I!==null&&I.renderEnd()};function q(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)A.pushLight(e),e.castShadow&&A.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Ce:Se;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&tt.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ee);let i=pt.update(e),a=e.material;a.visible&&O.push(e,i,a,n,tt.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Ce:Se;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=pt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),tt.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),tt.copy(e.boundingSphere.center)),tt.applyMatrix4(e.matrixWorld).applyMatrix4(Ee)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&O.push(e,i,c,n,tt.z,s,t)}}else a.visible&&O.push(e,i,a,n,tt.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)q(i[e],t,n,r)}function mn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;A.setupLightsView(n),we===!0&&bt.setGlobalState(F.clippingPlanes,n),r&&z.viewport(le.copy(r)),i.length>0&&gn(i,t,n),a.length>0&&gn(a,t,n),o.length>0&&gn(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function hn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[r.id]===void 0){let e=ot.has(`EXT_color_buffer_half_float`)||ot.has(`EXT_color_buffer_float`);A.state.transmissionRenderTarget[r.id]=new nr(1,1,{generateMipmaps:!0,type:e?_:u,minFilter:c,samples:Math.max(4,st.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:J.workingColorSpace})}let a=A.state.transmissionRenderTarget[r.id],o=r.viewport||le;a.setSize(o.z*F.transmissionResolutionScale,o.w*F.transmissionResolutionScale);let s=F.getRenderTarget(),l=F.getActiveCubeFace(),d=F.getActiveMipmapLevel();F.setRenderTarget(a),F.getClearColor(fe),(pe=F.getClearAlpha())<1&&F.setClearColor(0xffffff,.5),F.clear(),rt&&Ct.render(n);let f=F.toneMapping;F.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),A.setupLightsView(r),we===!0&&bt.setGlobalState(F.clippingPlanes,r),gn(e,n,r),V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a),ot.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,_n(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a))}F.setRenderTarget(s,l,d),F.setClearColor(fe,pe),p!==void 0&&(r.viewport=p),F.toneMapping=f}function gn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&_n(o,t,n,s,l,c)}}function _n(e,t,n,r,i,a){I!==null&&i.isNodeMaterial&&I.setObject(e,i),e.onBeforeRender(F,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(F,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,F.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,F.renderBufferDirect(n,t,r,i,e,a),i.side=2):F.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(F,t,n,r,i,a)}function vn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function yn(e,t,n){t.isScene!==!0&&(t=nt);let r=B.get(e),i=A.state.lights,a=A.state.shadowsArray,o=i.state.version,s=mt.getParameters(e,i.state,a,t,n,A.state.lightProbeGridArray),c=mt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=ut.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ln),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Sn(e,s),d}else s.uniforms=mt.getUniforms(e),I!==null&&e.isNodeMaterial&&I.build(e,n,s),e.onBeforeCompile(s,F),d=mt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=bt.uniform),Sn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=vn(A.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function bn(e,t,n,r,i){let a=B.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=yn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function xn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=hg.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Sn(e,t){let n=B.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Cn(e,t,n,r,i){t.isScene!==!0&&(t=nt),V.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=L===null?F.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:J.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=ut.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(h=F.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=B.get(r),y=A.state.lights;if(we===!0&&(Te===!0||e!==ce)){let t=e===ce&&r.id===se;bt.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==bt.numPlanes||v.numIntersection!==bt.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===vn(A.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?bn(r,t,i,s,h):yn(r,t,i),I&&r.isNodeMaterial&&I.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),O=v.uniforms;if(z.useProgram(S.program)&&(T=w=C=!0),r.id!==se&&(se=r.id,w=!0),C||ce!==e){z.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(R,`projectionMatrix`,e.projectionMatrix),E.setValue(R,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(R,et.setFromMatrixPosition(e.matrixWorld)),st.logarithmicDepthBuffer&&E.setValue(R,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(R,`isOrthographic`,e.isOrthographicCamera===!0),ce!==e&&(ce=e,T=w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(R,`sunShadowMap`,y.state.sunShadowMap,V),y.state.directionalShadowMap.length>0&&E.setValue(R,`directionalShadowMap`,y.state.directionalShadowMap,V),y.state.spotShadowMap.length>0&&E.setValue(R,`spotShadowMap`,y.state.spotShadowMap,V),y.state.pointShadowMap.length>0&&E.setValue(R,`pointShadowMap`,y.state.pointShadowMap,V)),i.isSkinnedMesh){E.setOptional(R,i,`bindMatrix`),E.setOptional(R,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(R,`boneTexture`,e.boneTexture,V))}i.isBatchedMesh&&(E.setOptional(R,i,`batchingTexture`),E.setValue(R,`batchingTexture`,i._matricesTexture,V),E.setOptional(R,i,`batchingIdTexture`),E.setValue(R,`batchingIdTexture`,i._indirectTexture,V),E.setOptional(R,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(R,`batchingColorTexture`,i._colorsTexture,V));let k=n.morphAttributes;if((k.position!==void 0||k.normal!==void 0||k.color!==void 0)&&Tt.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(R,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(O.envMapIntensity.value=t.environmentIntensity),O.dfgLUT!==void 0&&(O.dfgLUT.value=w1()),w){if(E.setValue(R,`toneMappingExposure`,F.toneMappingExposure),v.needsLights&&wn(O,T),a&&r.fog===!0&&gt.refreshFogUniforms(O,a),gt.refreshMaterialUniforms(O,r,ge,he,A.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=D,t=0;for(let n of A.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;O.probesSH.value=e.textures,O.probesMin.value=e.min,O.probesMax.value=e.max,O.probesResolution.value=e.resolution}hg.upload(R,xn(v),O,V)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(hg.upload(R,xn(v),O,V),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(R,`center`,i.center),E.setValue(R,`modelViewMatrix`,i.modelViewMatrix),E.setValue(R,`normalMatrix`,i.normalMatrix),E.setValue(R,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];rn.update(n,S),rn.bind(n,S)}}return S}function wn(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return ae},this.getActiveMipmapLevel=function(){return oe},this.getRenderTarget=function(){return L},this.setRenderTargetTextures=function(e,t,n){let r=B.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),B.get(e.texture).__webglTexture=t,B.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=B.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){L=e,ae=t,oe=n;let r=null,i=!1,a=!1;if(e){let o=B.get(e);if(o.__useDefaultFramebuffer!==void 0){z.bindFramebuffer(R.FRAMEBUFFER,o.__webglFramebuffer),le.copy(e.viewport),ue.copy(e.scissor),de=e.scissorTest,z.viewport(le),z.scissor(ue),z.setScissorTest(de),se=-1;return}if(o.__webglFramebuffer===void 0)V.setupRenderTarget(e);else if(o.__hasExternalTextures)V.rebindTextures(e,B.get(e.texture).__webglTexture,B.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&B.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);V.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=B.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&V.useMultisampledRTT(e)===!1?B.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,le.copy(e.viewport),ue.copy(e.scissor),de=e.scissorTest}else le.copy(ye).multiplyScalar(ge).floor(),ue.copy(be).multiplyScalar(ge).floor(),de=xe;if(n!==0&&(r=ne),z.bindFramebuffer(R.FRAMEBUFFER,r)&&z.drawBuffers(e,r),z.viewport(le),z.scissor(ue),z.setScissorTest(de),i){let r=B.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=B.get(e.textures[t]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=B.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,t.__webglTexture,n)}se=-1};function Tn(e){let t=B.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=st.textureFormatReadable(e.format),t.__typeReadable=st.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){U(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){z.bindFramebuffer(R.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let u=Tn(o);if(u.__formatReadable===!1){U(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){U(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&R.readPixels(t,n,r,i,tn.convert(c),tn.convert(l),a)}finally{let e=L===null?null:B.get(L).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){z.bindFramebuffer(R.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let d=Tn(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.bufferData(R.PIXEL_PACK_BUFFER,a.byteLength,R.STREAM_READ),R.readPixels(t,n,r,i,tn.convert(l),tn.convert(u),0),R.bindBuffer(R.PIXEL_PACK_BUFFER,null);let p=L===null?null:B.get(L).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,p);let m=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await wt(R,m,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,a),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),R.deleteBuffer(f),R.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;V.setTexture2D(e,0),R.copyTexSubImage2D(R.TEXTURE_2D,n,0,0,o,s,i,a),z.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=tn.convert(t.format),_=tn.convert(t.type),v;t.isData3DTexture?(V.setTexture3D(t,0),v=R.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(V.setTexture2DArray(t,0),v=R.TEXTURE_2D_ARRAY):(V.setTexture2D(t,0),v=R.TEXTURE_2D),z.activeTexture(R.TEXTURE0),z.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,t.flipY),z.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),z.pixelStorei(R.UNPACK_ALIGNMENT,t.unpackAlignment);let y=z.getParameter(R.UNPACK_ROW_LENGTH),b=z.getParameter(R.UNPACK_IMAGE_HEIGHT),x=z.getParameter(R.UNPACK_SKIP_PIXELS),S=z.getParameter(R.UNPACK_SKIP_ROWS),C=z.getParameter(R.UNPACK_SKIP_IMAGES);z.pixelStorei(R.UNPACK_ROW_LENGTH,h.width),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,h.height),z.pixelStorei(R.UNPACK_SKIP_PIXELS,l),z.pixelStorei(R.UNPACK_SKIP_ROWS,u),z.pixelStorei(R.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=B.get(e),r=B.get(t),h=B.get(n.__renderTarget),g=B.get(r.__renderTarget);z.bindFramebuffer(R.READ_FRAMEBUFFER,h.__webglFramebuffer),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(e).__webglTexture,i,d+n),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(t).__webglTexture,a,m+n)),R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.DEPTH_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||B.has(e)){let n=B.get(e),r=B.get(t);z.bindFramebuffer(R.READ_FRAMEBUFFER,re),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,ie);for(let e=0;e<c;e++)w?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,n.__webglTexture,i),T?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,r.__webglTexture,a),i===0?T?R.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):R.copyTexSubImage2D(v,a,f,p,l,u,o,s):R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.COLOR_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?R.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h);z.pixelStorei(R.UNPACK_ROW_LENGTH,y),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,b),z.pixelStorei(R.UNPACK_SKIP_PIXELS,x),z.pixelStorei(R.UNPACK_SKIP_ROWS,S),z.pixelStorei(R.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&R.generateMipmap(v),z.unbindTexture()},this.initRenderTarget=function(e){B.get(e).__webglFramebuffer===void 0&&V.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?V.setTextureCube(e,0):e.isData3DTexture?V.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?V.setTexture2DArray(e,0):V.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){ae=0,oe=0,L=null,z.reset(),nn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ht}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=J._getDrawingBufferColorSpace(e),t.unpackColorSpace=J._getUnpackColorSpace()}},E1=[.65,-.52,.78],e0=[0,0,0],t0=(e,t,n)=>Math.max(e,t,n)-Math.min(e,t,n)>2?E1:e0,n0=`
vec3 restore(vec3 c) {
    float tint=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
    return tint>2.5 ? clamp(c+vec3(${E1}),0.,255.) : c;
}`,r0={stone:[`limestone`,3.76,3.76,0xaea18b,1.04,1],vault:[`ashlar`,3.18,1.72,0xb8aa94,.86,1.04],carved:[`cutstone`,1.47,1.47,0xb9ad9a,.84,.97],rubble:[`rubble`,2.8,2.8,0x9c8b74,1.05,1],brick:[`brick`,3,3,0xa57b5e,1,1],plaster:[`plaster`,3.37,3.37,0xd6cdbb,1.39,1],wood:[`timber`,.51,1.23,9008992,1.07,1.34],oak:[`timber`,.59,1.13,7495501,1.09,1.34],willow:[`timber`,.34,.79,9991506,.35,.78],plank:[`planks`,1.5,2.17,9731429,1,1],floorboard:[`timber`,.63,1.85,9731941,.77,1.27],roof:[`tiles`,2,1.8,9987913,1,1],clay:[`patina`,.8,.8,9989200,.82,.84],slate:[`slate`,2.4,2.4,8486261,1,1],floor:[`flags`,2.2,2.2,0xac9d88,1.15,.83],paving:[`paving`,5.6,5.6,9996406,1.04,.94],iron:[`oxidation`,.7,.7,6381661,1.09,1],steel:[`oxidation`,.44,.44,0xb2b3b2,.91,1],leather:[`patina`,.37,.37,6836291,.69,1.13],brass:[`oxidation`,.5,.5,0x99815a,.58,.76],linen:[`cloth`,.38,.38,0xc7b89e,.76,1.31],wool:[`cloth`,.296,.286,0xbfb29c,1.04,1.49],hemp:[`cloth`,.07,.19,0x9f8769,.63,1],moss:[`moss`,.56,.56,5924909,1.22,1.06],bark:[`bark`,1.23,2.51,7628877,1.13,1],dark:[`timber`,1,1,2169622,.5,1],ground:[`setts`,2.36,2.36,7695452,1.02,1.02],earth:[`dirt`,2.2,2.2,6508603,1,1],silt:[`dirt`,.96,.96,8811603,.78,.97],verge:[`edge`,2.25,2.25,8484702,1,1],rock:[`rock`,2.25,2.25,9076839,1.15,1],glass:[`patina`,.6,.6,0xe4e8e8,.8,.2],water:[`patina`,1,1,3488556,.02,.04],blade:[`moss`,.085,.167,0xffffff,.27,.72],petal:[`cloth`,.071,.071,0xffffff,.17,.69],leaves:[`canopy`,1,1,6452018],folium:[`herbarium`,1,1,5728811],grass:[`grass`,1,1,8358457],fern:[`fern`,1,1,5138727],brome:[`brome`,1,1,7439666],meadow:[`brome`,1,1,8753976],nettle:[`nettle`,1,1,6059049],dock:[`dock`,1,1,6846265],gold:[`gold`,1,1,9667899],forest:[`woodland`,1,1,5530153],hillside:[`edge`,5,5,6775612,.5,1]},i0=new Set([`leaves`,`folium`,`forest`,`grass`,`fern`,`brome`,`meadow`,`nettle`,`dock`,`gold`]),a0=`#version 300 es
  precision highp float;
  precision highp int;
  precision highp sampler2D;
  uniform sampler2D uSource;
`,o0=`#version 300 es
  void main() {
    gl_Position = vec4(gl_VertexID==1 ? 3. : -1.,gl_VertexID==2 ? 3. : -1.,0.,1.);
  }`,s0=a0+`
  uniform sampler2D uRoughness;
  uniform int uPlanes;
  out vec4 color;
  void main() {
    ivec2 sheet = textureSize(uSource,0);
    ivec2 p = ivec2(gl_FragCoord.xy);
    if (uPlanes==0) {
      color = texelFetch(uSource,ivec2(p.x,sheet.y-1-p.y),0);
      ivec2 size = textureSize(uRoughness,0);
      if (size.x>1) {
        // Roughness is stored at half size under the two normal planes.
        float w = float(size.x)*.25;
        vec2 q = vec2(gl_FragCoord.x,float(sheet.y)-gl_FragCoord.y)/vec2(sheet)*w;
        color.a = textureLod(uRoughness,(clamp(q,.5,w-.5)+vec2(0.,2.*w))/vec2(size),0.).r;
      }
    } else {
      // A normal sheet is two squares wide and one and a half high.
      int w = sheet.x/uPlanes;
      vec4 field = vec4(0.,0.,0.,1.);
      for (int i=0;i<uPlanes;i++) field[i] = texelFetch(uSource,ivec2(p.x+i*w,w-1-p.y),0).r;
      color = field;
    }
  }`,c0=a0+`
  uniform int uLevel;
  out uvec4 result;
  vec4 texel(int x,int i) {
    ivec2 edge = textureSize(uSource,uLevel)-1;
    ivec2 p = ivec2(x,int(gl_FragCoord.y))*4+ivec2(i&3,i>>2);
    return floor(texelFetch(uSource,min(p,edge),uLevel)*255.+.5);
  }`,l0=e=>(e?c0.replace(`es
`,`es
#define CUTOUT
`):c0)+`
  #ifdef CUTOUT
    const vec4 weight = vec4(1.);
  #else
    // Roughness steers the line less than colour.
    const vec4 weight = vec4(1.,1.,1.,.3);
  #endif
  ${n0}
  vec4 px[16];
  float best = 1e20;
  void line() {
    vec4 mean = vec4(0.);
    for (int i=0;i<16;i++) mean += px[i]*.0625;
    mat4 spread = mat4(0.);
    for (int i=0;i<16;i++) {
      vec4 d = (px[i]-mean)*weight;
      spread += outerProduct(d,d);
    }
    vec4 size = vec4(spread[0][0],spread[1][1],spread[2][2],spread[3][3]);
    float top = max(max(size.x,size.y),max(size.z,size.w));
    vec4 axis = spread[size.x==top ? 0 : size.y==top ? 1 : size.z==top ? 2 : 3];
    for (int i=0;i<8;i++) {
      axis = spread*axis;
      axis /= max(1e-6,max(max(abs(axis.x),abs(axis.y)),max(abs(axis.z),abs(axis.w))));
    }
    axis = top>1e-3 ? normalize(axis) : vec4(0.);
    vec2 span = vec2(0.);
    for (int i=0;i<16;i++) {
      float t = dot((px[i]-mean)*weight,axis);
      span = vec2(min(span.x,t),max(span.y,t));
    }
    vec4 a = mean+axis/weight*span.x, b = mean+axis/weight*span.y;
    for (int step=0;step<4;step++) {
      vec4 lo, hi;
      float error = 1e20;
      // The lowest bit is shared by the four channels of an end.
      for (int k=0;k<4;k++) {
        float p = float(k&1), q = float(k>>1);
        vec4 u = clamp(floor((a-p)*.5+.5),0.,127.)*2.+p;
        vec4 v = clamp(floor((b-q)*.5+.5),0.,127.)*2.+q;
        vec4 d = (v-u)*weight;
        float scale = 1./max(1e-6,dot(d,d)), sum = 0.;
        for (int i=0;i<16;i++) {
          float t = floor(clamp(dot((px[i]-u)*weight,d)*scale,0.,1.)*15.+.5);
          vec4 r = (mix(u,v,t/15.)-px[i])*weight;
          sum += dot(r,r);
        }
        if (sum<error) {
          error = sum;
          lo = u;
          hi = v;
        }
      }
      vec4 d = (hi-lo)*weight, x = vec4(0.), y = vec4(0.);
      float scale = 1./max(1e-6,dot(d,d));
      vec3 s = vec3(0.);
      uvec2 bits = uvec2(0u);
      bool flip = false;
      for (int i=0;i<16;i++) {
        float t = floor(clamp(dot((px[i]-lo)*weight,d)*scale,0.,1.)*15.+.5);
        // The first index omits its high bit.
        if (i==0) flip = t>7.;
        uint index = uint(flip ? 15.-t : t);
        if (i<8) bits.x |= index<<(i==0 ? 1 : 4*i);
        else bits.y |= index<<(4*i-32);
        t /= 15.;
        s += vec3((1.-t)*(1.-t),t*(1.-t),t*t);
        x += (1.-t)*px[i];
        y += t*px[i];
      }
      if (error<best) {
        best = error;
        uvec4 u = uvec4(flip ? hi : lo), v = uvec4(flip ? lo : hi);
        uvec4 m = u>>1, n = v>>1;
        result = uvec4(64u|m.r<<7|n.r<<14|m.g<<21|n.g<<28,
          n.g>>4|m.b<<3|n.b<<10|m.a<<17|n.a<<24|u.r<<31, v.r&1u|bits.x, bits.y);
      }
      float det = s.x*s.z-s.y*s.y;
      if (det<1e-4) break;
      a = clamp((s.z*x-s.y*y)/det,0.,255.);
      b = clamp((s.x*y-s.y*x)/det,0.,255.);
    }
  }

  // BC7 mode 5: one channel takes the place of alpha with its own four steps, beside a four-step line.
  void split(int rotation) {
    vec4 q[16];
    vec4 mean = vec4(0.);
    vec2 span = vec2(0.), ends = vec2(255.,0.);
    for (int i=0;i<16;i++) {
      vec4 c = px[i];
      q[i] = rotation==1 ? c.agbr : rotation==2 ? c.rabg : rotation==3 ? c.rgab : c;
      mean += q[i]*.0625;
      ends = vec2(min(ends.x,q[i].a),max(ends.y,q[i].a));
    }
    mat3 spread = mat3(0.);
    for (int i=0;i<16;i++) spread += outerProduct(q[i].rgb-mean.rgb,q[i].rgb-mean.rgb);
    vec3 size = vec3(spread[0][0],spread[1][1],spread[2][2]);
    float top = max(size.x,max(size.y,size.z));
    vec3 axis = spread[size.x==top ? 0 : size.y==top ? 1 : 2];
    for (int i=0;i<6;i++) {
      axis = spread*axis;
      axis /= max(1e-6,max(max(abs(axis.x),abs(axis.y)),abs(axis.z)));
    }
    axis = top>1e-3 ? normalize(axis) : vec3(0.);
    for (int i=0;i<16;i++) {
      float t = dot(q[i].rgb-mean.rgb,axis);
      span = vec2(min(span.x,t),max(span.y,t));
    }
    vec4 a = vec4(mean.rgb+axis*span.x,ends.x), b = vec4(mean.rgb+axis*span.y,ends.y);
    const vec4 unit = vec4(127.,127.,127.,255.);
    for (int step=0;step<3;step++) {
      vec4 lo = floor(clamp(a/255.,0.,1.)*unit+.5), hi = floor(clamp(b/255.,0.,1.)*unit+.5);
      vec4 u = vec4(lo.rgb*2.+floor(lo.rgb/64.),lo.a), v = vec4(hi.rgb*2.+floor(hi.rgb/64.),hi.a);
      vec3 d = v.rgb-u.rgb;
      float scale = 1./max(1e-6,dot(d,d)), error = 0.;
      mat3x2 s = mat3x2(0.);
      vec4 x = vec4(0.), y = vec4(0.);
      uvec2 bits = uvec2(0u);
      bvec2 flip = bvec2(false);
      for (int i=0;i<16;i++) {
        vec2 t = vec2(dot(q[i].rgb-u.rgb,d)*scale,(q[i].a-u.a)/max(1e-6,v.a-u.a));
        t = floor(clamp(t,0.,1.)*3.+.5);
        if (i==0) flip = greaterThan(t,vec2(1.));
        bits |= uvec2(mix(t,3.-t,vec2(flip)))<<uint(i==0 ? 0 : 2*i-1);
        // Hardware weights: 0, 21, 43 and 64.
        t = floor(t*64./3.+.5)/64.;
        vec4 r = mix(u,v,t.xxxy)-q[i];
        error += dot(r,r);
        s += mat3x2((1.-t)*(1.-t),t*(1.-t),t*t);
        x += (1.-t.xxxy)*q[i];
        y += t.xxxy*q[i];
      }
      if (error<best) {
        best = error;
        uvec4 m = uvec4(flip.x ? hi.rgb : lo.rgb,flip.y ? hi.a : lo.a);
        uvec4 n = uvec4(flip.x ? lo.rgb : hi.rgb,flip.y ? lo.a : hi.a);
        result = uvec4(32u|uint(rotation)<<6|m.r<<8|n.r<<15|m.g<<22|n.g<<29,
          n.g>>3|m.b<<4|n.b<<11|m.a<<18|n.a<<26, n.a>>6|bits.x<<2, bits.x>>30|bits.y<<1);
      }
      vec2 det = s[0]*s[2]-s[1]*s[1];
      if (det.x>1e-4) {
        a.rgb = (s[2].x*x.rgb-s[1].x*y.rgb)/det.x;
        b.rgb = (s[0].x*y.rgb-s[1].x*x.rgb)/det.x;
      }
      if (det.y>1e-4) {
        a.a = (s[2].y*x.a-s[1].y*y.a)/det.y;
        b.a = (s[0].y*y.a-s[1].y*x.a)/det.y;
      }
    }
  }

  void main() {
    for (int i=0;i<16;i++) {
      px[i] = texel(int(gl_FragCoord.x),i);
      #ifndef CUTOUT
        px[i].rgb = restore(px[i].rgb);
      #endif
    }
    line();
    #ifdef CUTOUT
      for (int i=0;i<4;i++) split(i);
    #endif
  }`,u0=c0+`
  uniform bool uSingle;
  uvec2 encode(float v[16]) {
    float a = 0., b = 255., best = 1e20;
    for (int i=0;i<16;i++) {
      a = max(a,v[i]);
      b = min(b,v[i]);
    }
    uvec2 code = uvec2(0u);
    for (int step=0;step<5;step++) {
      float hi = floor(clamp(max(a,b),0.,255.)+.5), lo = floor(clamp(min(a,b),0.,255.)+.5);
      if (hi==lo) {
        if (hi<255.) hi++;
        else lo--;
      }
      float error = 0., x = 0., y = 0.;
      vec3 s = vec3(0.);
      uvec2 bits = uvec2(uint(hi)|uint(lo)<<8,0u);
      for (int i=0;i<16;i++) {
        float k = floor(clamp((hi-v[i])/(hi-lo),0.,1.)*7.+.5), t = k/7.;
        float r = mix(hi,lo,t)-v[i];
        error += r*r;
        s += vec3((1.-t)*(1.-t),t*(1.-t),t*t);
        x += (1.-t)*v[i];
        y += t*v[i];
        uint index = k==0. ? 0u : k==7. ? 1u : uint(k)+1u;
        int shift = 16+3*i;
        if (shift<32) bits.x |= index<<shift;
        if (shift>=32) bits.y |= index<<(shift-32);
        else if (shift>29) bits.y |= index>>(32-shift);
      }
      if (error<best) {
        best = error;
        code = bits;
      }
      float det = s.x*s.z-s.y*s.y;
      if (det<1e-4) break;
      a = (s.z*x-s.y*y)/det;
      b = (s.x*y-s.y*x)/det;
    }
    return code;
  }
  void main() {
    int x = int(gl_FragCoord.x);
    float v[16], w[16];
    for (int i=0;i<16;i++) {
      v[i] = texel(uSingle ? 2*x : x,i).r;
      w[i] = uSingle ? texel(2*x+1,i).r : texel(x,i).g;
    }
    result = uvec4(encode(v),encode(w));
  }`,d0={height:2,"paving-h":1,"limestone-h":1,"plaster-h":1,"timber-h":1,erosion:3,wear:3},f0=e=>Object.entries(r0).filter(([t])=>i0.has(t)===e).map(([,[e]])=>e),p0=new Set([...f0(!1),`ashlar`,`roughcast`]),m0=new Set(f0(!0));function h0(e){let t=e.getExtension(`EXT_texture_compression_bptc`),n=e.getExtension(`EXT_texture_compression_rgtc`),r=t&&n,i=e.getExtension(`EXT_texture_filter_anisotropic`),a=i&&e.getParameter(i.MAX_TEXTURE_MAX_ANISOTROPY_EXT),o=new Map;function s(t){let n=e.createProgram(),r=[[e.VERTEX_SHADER,o0],[e.FRAGMENT_SHADER,t]].map(([t,r])=>{let i=e.createShader(t);return e.shaderSource(i,r),e.compileShader(i),e.attachShader(n,i),i});e.linkProgram(n),o.set(t,{result:n,shaders:r})}for(let e of[s0,...r?[l0(!1),l0(!0),u0]:[]])s(e);function c(t){let{result:n,shaders:r}=o.get(t);if(r.length){if(!e.getProgramParameter(n,e.LINK_STATUS))throw Error(`Texture encoder: `+e.getProgramInfoLog(n)+r.map(t=>e.getShaderInfoLog(t)).join(``));for(let t of r.splice(0))e.deleteShader(t)}return n}function l(t,n,r,i){let a=e.createTexture();return e.bindTexture(e.TEXTURE_2D,a),e.texStorage2D(e.TEXTURE_2D,i,t,n,r),a}function u(t,n=e.RGBA8,r=e.RGBA){let i=l(n,t.width,t.height,1);return e.texSubImage2D(e.TEXTURE_2D,0,0,0,r,e.UNSIGNED_BYTE,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),i}function d(t,n,r,i,a,o){let s=c(t),l=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,l),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0),e.useProgram(s);for(let[t,[n,r]]of Object.entries(a).entries())e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,r),e.uniform1i(e.getUniformLocation(s,n),t);for(let[t,n]of Object.entries(o))e.uniform1i(e.getUniformLocation(s,t),n);return e.viewport(0,0,r,i),e.drawArrays(e.TRIANGLES,0,3),l}function f(t,r,i,a,o,s){let c=l(r,i,a,o),u=r===n.COMPRESSED_RED_RGTC1_EXT,f=i+3>>2>>u,p=a+3>>2,m=l(e.RGBA32UI,f,p,1),h=e.createBuffer();e.bindBuffer(e.PIXEL_PACK_BUFFER,h),e.bufferData(e.PIXEL_PACK_BUFFER,f*p*16,e.STREAM_COPY);for(let n=0;n<o;n++){let o=Math.max(1,i>>n),l=Math.max(1,a>>n),f=o+3>>2,p=l+3>>2,g=u?f+1>>1:f,_=d(s,m,g,p,{uSource:t},{uLevel:n,uSingle:u});e.bindBuffer(e.PIXEL_PACK_BUFFER,h),e.readPixels(0,0,g,p,e.RGBA_INTEGER,e.UNSIGNED_INT,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),e.deleteFramebuffer(_),e.bindBuffer(e.PIXEL_UNPACK_BUFFER,h),e.bindTexture(e.TEXTURE_2D,c),e.compressedTexSubImage2D(e.TEXTURE_2D,n,0,0,o,l,r,f*p*(u?8:16),0),e.bindBuffer(e.PIXEL_UNPACK_BUFFER,null)}return e.deleteBuffer(h),e.deleteTexture(m),c}function p({texture:t,anisotropy:n,wrap:r=e.REPEAT}){return e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),i&&e.texParameterf(e.TEXTURE_2D,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(n,a)),e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,null),new pc(t)}function m(i,a,o,s,{roughness:c=null,exact:u,...m}){let h=1+Math.floor(Math.log2(Math.max(a,o))),g=l([e.RGBA8,e.R8,e.RG8,e.RGBA8][s],a,o,h);if(e.deleteFramebuffer(d(s0,g,a,o,{uSource:i,uRoughness:c},{uPlanes:s})),e.bindTexture(e.TEXTURE_2D,g),e.generateMipmap(e.TEXTURE_2D),!r||u||s===3)return p({texture:g,...m});let _=p({texture:f(g,[t.COMPRESSED_RGBA_BPTC_UNORM_EXT,n.COMPRESSED_RED_RGTC1_EXT,n.COMPRESSED_RED_GREEN_RGTC2_EXT][s],a,o,h,s?u0:l0(!c)),...m});return e.deleteTexture(g),_}async function h(e){let t=`./materials/`+e,n=await fetch(t);if(!n.ok)throw Error(`Cannot load ${t} (${n.status})`);return n.blob()}let g=async e=>createImageBitmap(await e,{premultiplyAlpha:`none`,colorSpaceConversion:`none`});return{async load(t){let n={},r=[...Array.from(p0,e=>({stem:e,color:h(e+`.avif`),normal:h(e+`-n.avif`)})),...Array.from(m0,e=>({stem:e,color:h(e+`.webp`),cutout:!0})),...Object.entries(d0).map(([e,t])=>({stem:e,planes:t,color:h(e+`.avif`)}))];for(let{color:e,normal:t}of r)e.catch(()=>{}),t?.catch(()=>{});let i=1/r.length;await Promise.all(Array.from({length:4},async()=>{for(;r.length;){let{stem:a,color:o,normal:s,cutout:c,planes:l=0}=r.shift(),[d,f]=await Promise.all([g(o),s&&g(s)]),{height:p}=d,h=u(d,...l?[e.R8,e.RED]:[]);d.close();let _=null;if(f){_=u(f,e.R8,e.RED);let t=f.width/2;f.close(),n[a+`-n`]=m(_,t,t,2,{anisotropy:8})}n[a]=m(h,p,p,l,{roughness:_,anisotropy:c?2:8,exact:c}),e.deleteTexture(h),e.deleteTexture(_),t(i)}}));let a=e.getError();if(a)throw Error(`Material maps: WebGL error `+a);return n},fromCanvas(t,n){let r=u(t),i=m(r,t.width,t.height,0,{anisotropy:n,wrap:e.CLAMP_TO_EDGE});return e.deleteTexture(r),i},dispose(){for(let{result:t}of o.values())e.deleteProgram(t);o.clear()}}}var g0=16384;function _0(e,t){let n=e.length/3,r=new Float32Array(n),i=new Int32Array(t);for(let a=0;a<n;a++){let o=e[a]|e[a+n]<<8|e[a+2*n]<<16;i[a%t]+=o>>>1^-(o&1),r[a]=i[a%t]/g0}return r}var v0={size:[176,56,308],origin:[-32,0,-88.4],spacing:.4,sun:[-.84,.61,.125],radiance:[2.45,2.05,1.54]},y0=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp usampler2D;
`,b0=`#version 300 es
void main() { gl_Position=vec4(ivec2(gl_VertexID&1,gl_VertexID>>1)*4-1,0.,1.); }`,x0=y0+`
uniform usampler2D uMask;
uniform sampler2D uGreen, uRed, uBlue;
out vec4 color;
void main() {
    ivec2 p=ivec2(gl_FragCoord.xy);
    uint code=texelFetch(uMask,ivec2(p.x>>2,p.y),0).r>>(2*(p.x&3))&3u;
    float g=texelFetch(uGreen,p,0).r;
    vec2 d=vec2(texelFetch(uRed,p,0).r,texelFetch(uBlue,p,0).r)-128./255.;
    color=vec4(g+d.x,g,g+d.y,code==0u ? 0. : code==1u ? 240./255. : 1.);
}`,S0=y0+`
uniform sampler2D uSource;
uniform bool uTinted;
out uvec4 color;
uvec4 block=uvec4(0u);
int cursor=0;
void put(int value,int bits) {
    uint v=uint(value);
    int word=cursor>>5, shift=cursor&31;
    block[word]|=v<<shift;
    if (shift+bits>32) block[word+1]|=v>>(32-shift);
    cursor+=bits;
}
${n0}
const int weights[16]=int[16](0,4,9,13,17,21,26,30,34,38,43,47,51,55,60,64);
vec3 texel[16];
float mass[16];
vec3 lo, hi;

float along(int i) {
    vec3 d=hi-lo;
    return clamp(dot(texel[i]-lo,d)/max(1e-12,dot(d,d)),0.,1.);
}
void fitLine(float steps) {
    vec3 mean=vec3(0.);
    float total=0.;
    for (int i=0;i<16;i++) { mean+=mass[i]*texel[i]; total+=mass[i]; }
    mean/=total;
    mat3 m=mat3(0.);
    for (int i=0;i<16;i++) { vec3 d=texel[i]-mean; m+=mass[i]*outerProduct(d,d); }
    vec3 axis=m[0];
    if (dot(m[1],m[1])>dot(axis,axis)) axis=m[1];
    if (dot(m[2],m[2])>dot(axis,axis)) axis=m[2];
    for (int i=0;i<8;i++) axis=m*axis/max(1e-30,max(abs(axis.x),max(abs(axis.y),abs(axis.z))));
    axis/=max(1e-30,length(axis));
    float a=0., b=0.;
    for (int i=0;i<16;i++) { float t=dot(texel[i]-mean,axis); a=min(a,t); b=max(b,t); }
    lo=mean+a*axis;
    hi=mean+b*axis;
    for (int n=0;n<3;n++) {
        float aa=0., ab=0., bb=0.;
        vec3 u=vec3(0.), v=vec3(0.);
        for (int i=0;i<16;i++) {
            float t=round(along(i)*steps)/steps, s=1.-t;
            aa+=mass[i]*s*s; ab+=mass[i]*s*t; bb+=mass[i]*t*t;
            u+=mass[i]*s*texel[i]; v+=mass[i]*t*texel[i];
        }
        float det=aa*bb-ab*ab;
        if (det<1e-6*total*total) break;
        lo=(bb*u-ab*v)/det;
        hi=(aa*v-ab*u)/det;
        lo=clamp(lo,0.,255.);
        hi=clamp(hi,0.,255.);
    }
}

void main() {
    ivec2 p=ivec2(gl_FragCoord.xy)*4;
    float alpha[16], low=255., high=0.;
    for (int i=0;i<16;i++) {
        vec4 c=round(texelFetch(uSource,p+ivec2(i&3,i>>2),0)*255.);
        texel[i]=uTinted ? restore(c.rgb) : c.rgb;
        alpha[i]=c.a;
        low=min(low,c.a);
        high=max(high,c.a);
    }
    for (int i=0;i<16;i++) mass[i]=alpha[i]>0. || high==0. ? 1. : .02;
    int index[16];
    if (low==high) {
        fitLine(15.);
        vec3 a=lo, b=hi;
        ivec3 q0, q1;
        ivec2 parity;
        float best=1e30;
        for (int k=0;k<4;k++) {
            ivec2 bit=ivec2(k&1,k>>1);
            ivec3 u=ivec3(clamp(round((a-float(bit.x))*.5),0.,127.)), v=ivec3(clamp(round((b-float(bit.y))*.5),0.,127.));
            lo=vec3(u*2+bit.x);
            hi=vec3(v*2+bit.y);
            float error=0.;
            int picked[16];
            for (int i=0;i<16;i++) {
                picked[i]=int(round(along(i)*15.));
                vec3 d=floor(mix(lo,hi,float(weights[picked[i]])/64.)+.5)-texel[i];
                error+=dot(d,d);
            }
            if (error<best) { best=error; q0=u; q1=v; parity=bit; index=picked; }
        }
        if (index[0]>7) {
            ivec3 t=q0; q0=q1; q1=t;
            parity=parity.yx;
            for (int i=0;i<16;i++) index[i]=15-index[i];
        }
        put(64,7);
        for (int k=0;k<3;k++) { put(q0[k],7); put(q1[k],7); }
        put(int(low)>>1,7);
        put(int(low)>>1,7);
        put(parity.x,1);
        put(parity.y,1);
        for (int i=0;i<16;i++) put(index[i],i==0 ? 3 : 4);
    } else {
        fitLine(3.);
        ivec3 q0=ivec3(round(lo*127./255.)), q1=ivec3(round(hi*127./255.));
        lo=vec3(q0*2+(q0>>6));
        hi=vec3(q1*2+(q1>>6));
        for (int i=0;i<16;i++) index[i]=int(round(along(i)*3.));
        if (index[0]>1) {
            ivec3 t=q0; q0=q1; q1=t;
            for (int i=0;i<16;i++) index[i]=3-index[i];
        }
        bool swap=alpha[0]>.5*(low+high);
        put(32,6);
        put(0,2);
        for (int k=0;k<3;k++) { put(q0[k],7); put(q1[k],7); }
        put(int(swap ? high : low),8);
        put(int(swap ? low : high),8);
        for (int i=0;i<16;i++) put(index[i],i==0 ? 1 : 2);
        for (int i=0;i<16;i++) {
            int j=int(round(3.*(alpha[i]-low)/(high-low)));
            put(swap ? 3-j : j,i==0 ? 1 : 2);
        }
    }
    color=block;
}`,C0=class{constructor(){let e=this.gl=document.createElement(`canvas`).getContext(`webgl2`);if(!e)throw Error(`WebGL 2 is unavailable`);this.compressed=!!e.getExtension(`EXT_texture_compression_bptc`),this.limit=e.getParameter(e.MAX_TEXTURE_SIZE),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.bindFramebuffer(e.FRAMEBUFFER,e.createFramebuffer()),this.programs=new Map,this.unchecked=new Set;for(let e of[x0,...this.compressed?[S0]:[]])this.link(e)}texture(e,t,n){let{gl:r}=this,i=r.createTexture();return r.bindTexture(r.TEXTURE_2D,i),r.texStorage2D(r.TEXTURE_2D,1,e,t,n),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),{id:i,w:t,h:n}}async image(e,t,n,r=this.gl.RGBA8,i=this.gl.RGBA){let{gl:a}=this,o=await createImageBitmap(new Blob([e],{type:`image/avif`}),{colorSpaceConversion:`none`,premultiplyAlpha:`none`});if(o.width!==t||o.height!==n)throw Error(`Unexpected lighting image size`);let s=this.texture(r,t,n);return a.texSubImage2D(a.TEXTURE_2D,0,0,0,i,a.UNSIGNED_BYTE,o),o.close(),s}link(e){let{gl:t}=this,n=t.createProgram();for(let[r,i]of[[t.VERTEX_SHADER,b0],[t.FRAGMENT_SHADER,e]]){let e=t.createShader(r);t.shaderSource(e,i),t.compileShader(e),t.attachShader(n,e)}t.linkProgram(n),this.programs.set(e,n),this.unchecked.add(n)}program(e){let{gl:t}=this,n=this.programs.get(e);if(this.unchecked.delete(n)&&!t.getProgramParameter(n,t.LINK_STATUS))throw Error(`Light codec: `+t.getAttachedShaders(n).map(e=>t.getShaderInfoLog(e)).join(``)+t.getProgramInfoLog(n));return n}draw(e,t,n){let{gl:r}=this,i=this.program(e);r.useProgram(i),Object.entries(t).forEach(([e,{id:t}],n)=>{r.activeTexture(r.TEXTURE0+n),r.bindTexture(r.TEXTURE_2D,t),r.uniform1i(r.getUniformLocation(i,e),n)}),r.activeTexture(r.TEXTURE0),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,n.id,0),r.viewport(0,0,n.w,n.h),r.drawArrays(r.TRIANGLES,0,3)}assemble(e,t){let{gl:n}=this,[r,i,a]=e,{w:o,h:s}=r,c=this.texture(n.R8UI,o/4,s);n.texSubImage2D(n.TEXTURE_2D,0,0,0,o/4,s,n.RED_INTEGER,n.UNSIGNED_BYTE,t);let l=this.texture(n.RGBA8,o,s);this.draw(x0,{uGreen:r,uRed:i,uBlue:a,uMask:c},l);for(let{id:t}of[...e,c])n.deleteTexture(t);return l}pixels({id:e,w:t,h:n}){let{gl:r}=this,i=new Uint8Array(t*n*4);return r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,e,0),r.readPixels(0,0,t,n,r.RGBA,r.UNSIGNED_BYTE,i),i}blocks(e,t=!0){let{gl:n}=this,r=this.texture(n.RGBA32UI,e.w/4,e.h/4);n.useProgram(this.program(S0)),n.uniform1i(n.getUniformLocation(this.program(S0),`uTinted`),t),this.draw(S0,{uSource:e},r);let i=new Uint32Array(r.w*r.h*4);return n.readPixels(0,0,r.w,r.h,n.RGBA_INTEGER,n.UNSIGNED_INT,i),n.deleteTexture(r.id),new Uint8Array(i.buffer)}check(){let e=this.gl.getError();if(e)throw Error(`Light codec: WebGL error `+e)}free(e){this.gl.deleteTexture(e.id)}dispose(){this.gl.getExtension(`WEBGL_lose_context`)?.loseContext()}};function w0(e,t,n,r,i){let a=n*4,o=e.length/(a*t*Math.ceil(i/t)),s=new Uint8Array(a*o*i);for(let n=0,r=0;n<i;n++){let i=(Math.floor(n/t)*o*t+n%t)*a;for(let n=0;n<o;n++,r+=a)s.set(e.subarray(i+n*a*t,i+n*a*t+a),r)}return s}var T0=e=>(e.minFilter=e.magFilter=o,e.needsUpdate=!0,e);function E0(e,t,n,r,i,a=u){let o=T0(new ir(e,t,n,r));return o.format=i,o.type=a,o}function ev(e,...t){let n=e.getContext();for(let r of t){if(r.format!==36492)continue;let{data:t,width:i,height:a,depth:o}=r.image;r.source.dataReady=!1,r.onUpdate=()=>{n.compressedTexSubImage3D(n.TEXTURE_3D,0,0,0,0,i,a,o,r.format,t),r.source.data=null},e.initTexture(r)}}async function tv(e,[t,n],r,i){let a=t=>e.compressed?e.blocks(t):e.pixels(t),{gl:o}=e,s=r.subarray(0,t*n/4),c=new Uint32Array(r.slice(s.length,s.length+12).buffer),l=s.length+12,d=await Promise.all(Array.from(c,i=>e.image(r.subarray(l,l+=i),t,n,o.R8,o.RED))),f=e.assemble(d,s),p={data:e.pixels(f),width:t},m=e.compressed?e.blocks(f,!1):p.data,h=n;if(e.free(f),i&&e.limit>=n*1.5){let r=await e.image(i,t,n/2),o=m,s=a(r);e.free(r),(m=new Uint8Array(o.length+s.length)).set(o),m.set(s,o.length),h*=1.5}return{map:T0(e.compressed?new cc([{data:m,width:t,height:h}],t,h,we,u):new ys(m,t,h)),pixels:p,moments:h>n?n:0}}async function nv(e,t,n,r,i,a){if(t.length===4)return E0(t,1,1,1,T);let o=await e.image(t,n*a,r*Math.ceil(i/a)),s=w0(e.compressed?e.blocks(o):e.pixels(o),a,n,r,i);return e.free(o),E0(s,n,r,i,e.compressed?we:T)}var rv=e=>((13.75**(e/255)-1)/12.75)**2;async function iv(e,t){let[n,r,i]=v0.size,a=await e.image(t,n*44,4*r*i/44),o=w0(e.pixels(a),44,n,r,4*i);return e.free(a),E0(av(o),n,r,4*i,w,x)}function av(e){let t=new Uint32Array(e.length/4),n=t.length/4,r=new Float64Array(3*n),i=e=>Math.max(0,Math.min(255,e));for(let a=0;a<t.length;a++){let o=a%n*3,s=a*4,c=[e[s],e[s+1],e[s+2]],l=t0(...c);for(let e=0;e<3;e++)a<n&&(r[o+e]=2**24*rv(c[e]?i(c[e]+l[e]):0)),c[e]=r[o+e]*(a<n?1:4/255*i(c[e]+l[e]));let[u,d,f]=c;u=Math.round(u),d=Math.round(d),f=Math.round(f);let p=Math.max(u,d,f),m=Math.max(0,23-Math.clz32(p));p+(1<<m>>1)>>m===512&&m++;let h=1<<m>>1;t[a]=m<<27|f+h>>m<<18|d+h>>m<<9|u+h>>m}return t}function ov(e,t,n){let r=new Uint32Array(e.buffer,e.byteOffset,e.length/4),i=new Uint16Array(t*n*4).fill(15360),a={3:[10,10],7:[11,9],11:[12,8],15:[16,4]},o=[0,4,9,13,17,21,26,30,34,38,43,47,51,55,60,64];for(let e=0;e<r.length;e+=4){let n=0,s=t=>{let i=0;for(let a=0;a<t;a++,n++)i|=(r[e+(n>>5)]>>>(n&31)&1)<<a;return i},c=s(5),[l,u]=a[c],d=[s(10),s(10),s(10)],f=[];for(let e=0;e<3;e++){f[e]=s(u);for(let t=l-1;t>=10;t--)d[e]|=s(1)<<t;c!==3&&(f[e]=d[e]+(f[e]<<32-u>>32-u))}let p=e=>l===16?e:e===0?0:e===(1<<l)-1?65535:(e<<16)+32768>>l,m=d.map(p),h=f.map(p),g=e/4%(t/4)*4,_=Math.floor(e/t)*4;for(let e=0;e<16;e++){let n=o[s(e===0?3:4)],r=((_+(e>>2))*t+g+(e&3))*4;for(let e=0;e<3;e++)i[r+e]=(m[e]*(64-n)+h[e]*n+32>>6)*31>>6}}return i}function sv(t,n,r,i){if(t.length!==n*r)throw Error(`Unexpected HDR dome size`);let a=T0(i?new cc([{data:t,width:n,height:r}],n,r,Ee,_):new ys(ov(t,n,r),n,r,T,_));return a.wrapS=e,a}var cv=64,lv=2048;function uv(e,t,n){let r=e[t];r<48&&(e[t]=r+1);let i=r<4?3:r<16?4:r<48?5:6,a=t+1,o=cv;for(;a<=t+n;a++,o+=cv)e[a]+=o-e[a]>>i;for(o+=64512;a<t+16;a++,o+=cv)e[a]+=o-e[a]>>i}var dv=class{constructor(e,t){this.cdf=t.slice(),this.words=e,this.state=e[0]*65536+e[1],this.at=2}nibble(e){let{cdf:t}=this,n=e*16,r=this.state,i=r&65535,a=0;for(i>=t[n+8]&&(a=8);a<15&&i>=t[n+a+1];)a++;let o=a?t[n+a]:0,s=((a<15?t[n+a+1]:65536)-o)*(r>>>16)+i-o;return s<65536&&(s=s*65536+this.words[this.at++]),this.state=s>>>0,uv(t,n,a),a}bits(e){let t=this.state,n=t&(1<<e)-1,r=t>>>e;return r<65536&&(r=r*65536+this.words[this.at++]),this.state=r>>>0,n}},fv=e=>32-Math.clz32(e),pv={},mv=0,hv=(e,t)=>{pv[e]=mv,mv+=t};if(hv(`gate`,16),hv(`third`,64),hv(`wedge`,256),hv(`move`,8),hv(`pos`,352),hv(`fresh`,8),hv(`mant`,256),hv(`normalMode`,16),hv(`normal`,48),hv(`uvMode`,64),hv(`uv`,160),hv(`rgb`,64),hv(`alpha`,32),hv(`kind`,32),hv(`glow`,128),hv(`chart`,128),hv(`chartMode`,64),hv(`soil`,144),hv(`plant`,8),hv(`escape`,16),hv(`start`,48),hv(`back`,17),mv>2048)throw Error(`Too many models`);function gv(e,t,n,r){let i=r<0?-r:r,a=e.nibble(t,i?Math.min(15,fv(i)):0);if(!a)return 0;let o=a===15?20:a-1;if(o<=3){let t=e.nibble(pv.mant+16*n+a,(r<0?8:0)|i&(1<<o)-1),s=1<<o|t&7;return t&8?-s:s}let s=a===15?20:o-3,c=e.nibble(pv.mant+16*n+a,(r<0?8:0)|(a===15?0:i>>>s&7)),l=0;for(let t=s;t>0;t-=10){let n=Math.min(10,t);l|=e.bits(n,i>>>t-n&(1<<n)-1)<<t-n}return a<15&&(l|=(8|c&7)<<s),c&8?-l:l}function _v(e,t,n,r){let i=r<0?-2*r-1:2*r,a=e.nibble(t,i<15?i:15);return a<15?a&1?-(a+1)/2:a/2:gv(e,pv.escape+n,n,r)}var vv=(e,t)=>t===1?e:Math.round(e/t);function yv(e){let t=Math.min(1,Math.abs(e)),n=Math.sqrt(1-t)*(1.5707288+t*(-.2121144+t*(.074261-.0187293*t)));return e<0?3.1415927-n:n}function bv(e,t,n,r){let i=Math.abs(e)+Math.abs(t)+Math.abs(n)||1,a=e/i,o=t/i;if(n<0){let e=(1-Math.abs(o))*(a<0?-1:1);o=(1-Math.abs(a))*(o<0?-1:1),a=e}r[0]=Math.round(127*a),r[1]=Math.round(127*o)}function xv(e,t,n){let{positions:r,index:i,code:a,pointOf:o}=t,s=Array.from({length:6},()=>new Int32Array(15)),[c,l,u,d,f]=s,p=0,m=0,h=0,g=0,_=0,v=new Int32Array(t.points).fill(-1),y=t.older,b=new Int32Array(3),x=new Int32Array(3),S=new Uint8Array(3),C=new Int32Array(3),w=new Int32Array(12),T=new Int32Array(18),E=new Int32Array(9),D=0,O=0,k=-1,A=0,j=15,M=(e,t)=>{let n=r[3*e]-r[3*t],i=r[3*e+1]-r[3*t+1],a=r[3*e+2]-r[3*t+2];return Math.sqrt(n*n+i*i+a*a)};function N(e,t,n){let i=e===0?-1:9*(e&1?0:1)+3*t;for(let t=0;t<3;t++)C[t]=(n<0?0:r[3*n+t])+(i<0?0:e>2?-T[i+t]:T[i+t])}function P(t,i){let a=i?b[i-1]:k<0?t-1:k,o=0,s=e=>e===0&&!i?t-1:a;if(n){let e=1/0;for(let n=0;n<5;n++){N(n,i,s(n));let a=0;for(let e=0;e<3;e++)a+=fv(Math.abs(r[3*t+e]-C[e]));a<e&&(e=a,o=n)}}O=o=e.nibble(pv.start+5*i+O,o),N(o,i,s(o));for(let s=0;s<3;s++)r[3*t+s]=C[s]+gv(e,pv.start+15+9*!!o+3*i+s,1,n?r[3*t+s]-C[s]:0),E[3*i+s]=a<0?0:r[3*t+s]-r[3*a+s];i===2&&(T.copyWithin(9,0,9),T.set(E),k=b[0])}function ee(t){let r=n?t-A:0,i=r>=-7&&r<8?r+7:15;return j=i=e.nibble(pv.back+j,i),A=i<15?A+i-7:m-1-gv(e,pv.fresh+5,1,n?m-1-t:0)}function F(t,i,a,o){let s=r[3*a]-r[3*i],c=r[3*a+1]-r[3*i+1],l=r[3*a+2]-r[3*i+2],u=r[3*o]-r[3*i],d=r[3*o+1]-r[3*i+1],f=r[3*o+2]-r[3*i+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u,g=p*p+m*m+h*h||1,_=Math.max(M(i,a),M(a,o)),v=0;if(n){let e=1/0;for(let n=0;n<5;n++){te(n,i,a,o);let s=n===D?0:1.5;for(let e=0;e<3;e++)s+=Math.log2(1+2*Math.abs(r[3*t+e]-C[e]));s<e&&(e=s,v=n)}}D=v=e.nibble(pv.move+D,v),te(v,i,a,o);let y=0;for(let i=0;i<3;i++){let a=i===0?p:i===1?m:h,o=a*a/g,s=_*(o>.9?.13:o>.5?.55:1),c=0;for(let e=1;e<s&&c<23;e*=1.6)c++;let l=gv(e,v?pv.pos+288+12*Math.min(4,c>>2)+3*i+y:pv.pos+12*c+3*i+y,0,n?r[3*t+i]-C[i]:0);r[3*t+i]=C[i]+l,y=l===0?0:l<3&&l>-3?1:2}w.copyWithin(6,0,6);for(let e=0;e<3;e++)w[e]=r[3*t+e]-r[3*i+e],w[3+e]=r[3*t+e]-r[3*a+e]}function te(e,t,n,i){let a=e===3?t:n,o=e===1?0:e===2?3:e===3?6:9;for(let s=0;s<3;s++)C[s]=e?r[3*a+s]+w[o+s]:r[3*t+s]+r[3*n+s]-r[3*i+s]}function I(e){p--;for(let t of s)for(let n=e;n<p;n++)t[n]=t[n+1]}function ne(e,t,n){let r=b[e],i=b[t];for(let e=p-1;e>=0;e--)if(c[e]===i&&l[e]===r)return I(e);p===15&&I(0),c[p]=r,l[p]=i,u[p]=b[n],d[p]=x[e],f[p++]=x[t]}function re(t,r,i){let a=r>=0?r:v[b[t]],o=0;if(n){if(x[t]>=h)o=1;else if(x[t]!==a){o=2;for(let e=v[b[t]];e!==x[t];e=y[e])e!==a&&o++}}let s=e.nibble(pv.wedge+4*i+_,Math.min(15,o));for(let t=s;t===15;s+=t)t=e.nibble(pv.wedge+255,Math.min(15,o-s));if(_=Math.min(s,3),S[t]=+(s===1),s<2){x[t]=s?-1-t:a;return}let c=v[b[t]];for(let e=s-2;c===a||e--!==0;c=y[c]);x[t]=c}for(let r=0;r<t.triangles;r++){if(n)for(let e=0;e<3;e++)x[e]=i[3*r+e],b[e]=o[x[e]];let t=e.nibble(pv.gate+p,n?a[r]:0);if(t===15){for(let t=0;t<3;t++)e.nibble(pv.third+60+t,n&&b[t]<m?1:0)?b[t]=m-1-gv(e,pv.fresh+4,1,n?m-1-b[t]:0):(b[t]=m++,P(b[t],t));for(let e=0;e<3;e++)v[b[e]]<0?(S[e]=1,x[e]=-1-e):re(e,-1,32)}else{let r=p-1-t,i=c[r],a=l[r],o=u[r],s=d[r],h=f[r],_=-1,v=-1;for(let e=p-1;e>=0;e--)e!==r&&(_<0&&c[e]===a&&(_=e),v<0&&l[e]===i&&(v=e));let y=0;n&&(y=b[2]>=m?0:_>=0&&l[_]===b[2]?1:v>=0&&c[v]===b[2]?2:3),y=e.nibble(pv.third+16*Math.min(2,t)+4*g+ +(_>=0)+(v>=0?2:0),y),g=y,b[0]=a,b[1]=i;let C=-1,w=-1;y===0?F(b[2]=m++,i,a,o):y===1?(b[2]=l[_],C=f[_],w=d[_]):y===2?(b[2]=c[v],C=d[v],w=f[v]):b[2]=ee(b[2]),I(r),re(0,h,0),re(1,s,1+(x[0]===h?0:S[0]?1:2)),y===0?(S[2]=1,x[2]=-3):re(2,C,4+(y===3?2:+(w===x[y-1]))+3*(x[0]===h?0:1)+6*(x[1]===s?0:1))}for(let e=0;e<3;e++)if(S[e]){let t=h++;y[t]=v[b[e]],v[b[e]]=t,o[t]=b[e],x[e]=t,S[e]=0}for(let e=0;e<3;e++)i[3*r+e]=x[e];t===15&&ne(0,1,2),ne(1,2,0),ne(2,0,1)}if(m!==t.points||h!==t.wedges)throw Error(`Geometry counts differ`)}function Sv(e,t,n){let{positions:r,normals:i,uv:a,colors:o,light:s,index:c,pointOf:l,older:u,origin:d,steps:f}=t,p=new Float64Array(3*t.wedges),m=new Uint8Array(t.wedges),h=new Float64Array(3),g=new Int32Array(2),_=new Float64Array(2),v=new Int32Array(3),y=new Int32Array(3),b=new Float64Array(3*t.points),x=Array.from({length:3},()=>({area:0,map:new Float64Array(6),p:0,w:0})),S=0,C=0,w=.05,T=0,E=-1,D=-1,O=0,k=-1,A=-1;function j(e){for(let t=0;t<3;t++)v[t]=c[3*e+t],y[t]=3*l[v[t]];let t=y[0],n=y[1],i=y[2],a=r[n]-r[t],o=r[n+1]-r[t+1],s=r[n+2]-r[t+2],u=r[i]-r[t],d=r[i+1]-r[t+1],f=r[i+2]-r[t+2];h[0]=o*f-s*d,h[1]=s*u-a*f,h[2]=a*d-o*u}let M=(e,t)=>{let n=r[e]-r[t],i=r[e+1]-r[t+1],a=r[e+2]-r[t+2];return n*n+i*i+a*a};for(let e=0;e<t.triangles;e++){j(e);let t=Math.sqrt(h[0]*h[0]+h[1]*h[1]+h[2]*h[2]);if(!t)continue;let n=y[0],r=y[1],i=y[2],a=M(r,i),o=M(i,n),s=M(n,r);for(let e=0;e<3;e++){let n=e===0?o:e===1?s:a,r=e===0?s:e===1?a:o,i=e===0?a:e===1?o:s,c=yv((n+r-i)/(2*Math.sqrt(n*r)))/t;for(let t=0;t<3;t++)p[3*v[e]+t]+=h[t]*c,b[y[e]+t]+=h[t]*c}}function N(e,t,n,i,a){let o=y[t],s=y[n],c=y[i],l=r[s]-r[o],u=r[s+1]-r[o+1],d=r[s+2]-r[o+2],f=r[c]-r[o],p=r[c+1]-r[o+1],m=r[c+2]-r[o+2],h=l*l+u*u+d*d,g=(l*f+u*p+d*m)/h,b=f-g*l,x=p-g*u,S=m-g*d,C=(a===((n-t+3)%3==1)?-1:1)*Math.sqrt((b*b+x*x+S*S)/h),w=e[2*v[n]]-e[2*v[t]],T=e[2*v[n]+1]-e[2*v[t]+1];_[0]=Math.round(e[2*v[t]]+g*w-C*T),_[1]=Math.round(e[2*v[t]+1]+g*T+C*w)}function P(e,t,n,r,i){let a=Math.round(i*Math.sqrt(M(y[t],y[n])));_[0]=e[2*v[t]],_[1]=e[2*v[t]+1],_[r&1]+=r<6?a:-a}function ee(e,t,n,r,a,o){if(e===0)return bv(p[3*t],p[3*t+1],p[3*t+2],g);if(e===1)return bv(b[y[a]],b[y[a]+1],b[y[a]+2],g);let s=e===2?v[n]:e===3?v[r]:o;g[0]=i[2*s],g[1]=i[2*s+1]}function F(t,r,a,o,s){let c=f.normal,l=0;if(n){let e=1/0;for(let n=0;n<5;n++){if(n>1&&(n===2?r:n===3?a:s)<0)continue;ee(n,t,r,a,o,s);let u=fv(Math.abs(vv(i[2*t]-g[0],c)))+fv(Math.abs(vv(i[2*t+1]-g[1],c)))+(n===T?0:.7);u<e&&(e=u,l=n)}}T=l=e.nibble(pv.normalMode+T*2+ +(r<0),l),ee(l,t,r,a,o,s);let u=0;for(let r=0;r<2;r++){let a=_v(e,pv.normal+6*l+3*r+u,2,n?vv(i[2*t+r]-g[r],c):0);u=a===0?0:a<3&&a>-3?1:2,i[2*t+r]=Math.min(127,Math.max(-127,g[r]+a*c))}}function te(){let e=y[0],t=y[1],n=y[2],i=r[t]-r[e],o=r[t+1]-r[e+1],s=r[t+2]-r[e+2],c=r[n]-r[e],l=r[n+1]-r[e+1],u=r[n+2]-r[e+2],d=a[2*v[1]]-a[2*v[0]],f=a[2*v[1]+1]-a[2*v[0]+1],p=a[2*v[2]]-a[2*v[0]],m=a[2*v[2]+1]-a[2*v[0]+1],h=i*i+o*o+s*s,g=c*c+l*l+u*u,_=i*c+o*l+s*u,b=h*g-_*_;if(b<4e4)return;let S=d*d+f*f-h,C=p*p+m*m-g,w=d*p+f*m-_,T=.03*Math.sqrt(h*g);if(Math.abs(S)>T||Math.abs(C)>T||Math.abs(w)>T)return;let E=I;for(let e=0;e<2;e++){let t=e?f:d,n=e?m:p,r=(t*g-n*_)/b,a=(n*h-t*_)/b;E[3*e]=r*i+a*c,E[3*e+1]=r*o+a*l,E[3*e+2]=r*s+a*u}let D=0;for(;D<2;D++){let e=x[D].map,t=0;for(let n=0;n<6;n++)t+=Math.abs(e[n]-E[n]);if(t<.1)break}let O=x[D],k=0;for(let e=0;e<6;e++)k+=Math.abs(O.map[e]-E[e]);for((k>=.1||b>O.area)&&(O.map.set(E),O.area=b),O.p=e,O.w=v[0];D>0;D--)x[D]=x[D-1];x[0]=O}let I=new Float64Array(6);function ne(e,t,n,i,o,s){if(e>=2&&e<5){let t=e===2?2:0,i=e===3?2:1,s=e===3?-1:1;n<0?(_[0]=r[y[o]+t]+d[t]-d[3],_[1]=s*(r[y[o]+i]+d[i])-d[4]):(_[0]=a[2*v[n]]+r[y[o]+t]-r[y[n]+t],_[1]=a[2*v[n]+1]+s*(r[y[o]+i]-r[y[n]+i]))}else if(e>=5&&e<8){let t=x[e-5],i=n<0?t.p:y[n],s=2*(n<0?t.w:v[n]),c=t.map,l=r[y[o]]-r[i],u=r[y[o]+1]-r[i+1],d=r[y[o]+2]-r[i+2];_[0]=a[s]+Math.round(c[0]*l+c[1]*u+c[2]*d),_[1]=a[s+1]+Math.round(c[3]*l+c[4]*u+c[5]*d)}else if(t===0&&M(y[n],y[i])>0)N(a,n,i,o,e===1);else if(t===1&&e>=8)P(a,n,o,e-4,1);else{let t=n>=0?v[n]:e===1&&s>=0?s:E;_[0]=t<0?0:a[2*t],_[1]=t<0?0:a[2*t+1]}}function re(t,r,i,o,s){let c=r<0?2:+(i<0),l=f.uv,u=0;if(n){let e=1/0;for(let n=0;n<(c===1?12:8);n++){if(n>=5&&n<8&&!x[n-5].area)continue;ne(n,c,r,i,o,s);let d=fv(Math.abs(vv(a[2*t]-_[0],l)))+fv(Math.abs(vv(a[2*t+1]-_[1],l)))+(n===S?0:.8);d<e&&(e=d,u=n)}}S=u=e.nibble(pv.uvMode+3*S+c,u),ne(u,c,r,i,o,s);let d=pv.uv+2*(3*u+c),p=gv(e,d,3,n?vv(a[2*t]-_[0],l):0);a[2*t]=_[0]+p*l,a[2*t+1]=_[1]+l*gv(e,d+1+(p?72:0),3,n?vv(a[2*t+1]-_[1],l):0),E=t}function ie(t,r,i,a){let s=r>=0?v[r]:a>=0?a:k,c=r>=0?0:a>=0?1:2,l=s<0?0:o[4*s],u=s<0?0:o[4*s+1],d=s<0?0:o[4*s+2],f=_v(e,pv.rgb+c,4,n?o[4*t+1]-u:0),p=+!!f,m=_v(e,pv.rgb+4+2*c+p,4,n?o[4*t]-l-f:0),h=_v(e,pv.rgb+12+4*c+2*p+ +!!m,4,n?o[4*t+2]-d-f:0);o[4*t]=l+m+f,o[4*t+1]=u+f,o[4*t+2]=d+h+f,k=t}function ae(t,r,i,a){let s=r>=0?v[r]:a>=0?a:t-1,c=s<0?0:i>=0?o[4*v[r]+3]+o[4*v[i]+3]>>1:o[4*s+3],l=f.occlusion[m[t]],u=_v(e,pv.alpha+(r>=0?i>=0?3:0:a>=0?1:2)+4*(c>=252)+8*m[t],5,n?vv(o[4*t+3]-c,l):0);o[4*t+3]=Math.min(255,Math.max(0,c+l*u))}let oe=new Int32Array(3),L=(e,t)=>t===0?s[2*e]&255:t===1?s[2*e]>>8:s[2*e+1]&255;function se(t,r,i,a){let o=r>=0&&m[v[r]]===2?v[r]:-1,c=i>=0&&m[v[i]]===2?v[i]:-1,l=a>=0&&m[a]===2?a:-1,u=o>=0?o:l>=0?l:c>=0?c:A,d=c>=0?c:u,p=pv.glow+(o>=0?c>=0?0:16:l>=0?32:48),h=f.glow,g=0;for(let r=0;r<3;r++){let i=r===0?1:r===1?0:2,a=u<0?0:L(u,i),o=u<0?0:L(d,i),s=a+o>>1,c=Math.min(255,Math.max(0,s+g)),l=_v(e,p+4*Math.min(3,fv(Math.abs(a-o)>>1))+i,6,n?vv(L(t,i)-c,h):0);oe[i]=Math.min(255,Math.max(0,c+h*l)),i===1&&(g=oe[1]-s)}s[2*t]=oe[0]|oe[1]<<8,s[2*t+1]=65280+oe[2],A=t}function ce(e,t,n,r,i){if(t===0&&M(y[n],y[r])>0)N(s,n,r,i,e===1);else if(t===1&&e>=4)P(s,n,i,e,w);else{let e=n>=0?v[n]:D;_[0]=e<0?0:s[2*e],_[1]=e<0?0:s[2*e+1]}}function le(t,r,i,a){let o=r>=0&&m[v[r]]===1?r:-1,c=i>=0&&m[v[i]]===1?i:-1,l=o<0?2:+(c<0),u=0;if(n){let e=1/0;for(let n of l===1?[0,4,5,6,7]:l===0?[0,1]:[0]){ce(n,l,o,c,a);let r=Math.abs(s[2*t]-_[0])+Math.abs(s[2*t+1]-_[1]);r<e&&(e=r,u=n)}}C=u=e.nibble(pv.chartMode+8*l+C,u),ce(u,l,o,c,a);let d=gv(e,pv.chart+16*l+u,7,n?s[2*t]-_[0]:0);if(s[2*t]=_[0]+d,s[2*t+1]=_[1]+gv(e,pv.chart+48+16*l+u+(d?8:0),7,n?s[2*t+1]-_[1]:0),o>=0){let e=M(y[o],y[a]),n=s[2*t]-s[2*v[o]],r=s[2*t+1]-s[2*v[o]+1];e>0&&(w=Math.sqrt((n*n+r*r)/e))}D=t}let ue=0;for(let r=0;ue<t.wedges;r++)if(!(c[3*r]<ue&&c[3*r+1]<ue&&c[3*r+2]<ue)){j(r);for(let t=0;t<3;t++){let r=v[t];if(r!==ue)continue;let i=(t+1)%3,a=(t+2)%3,o=v[i]<r?i:v[a]<r?a:-1,c=o===i&&v[a]<r?a:-1,l=u[r];F(r,o,c,t,l),re(r,o,c,t,l),ie(r,o,c,l);let d=o>=0?m[v[o]]:O,f=e.nibble(pv.kind+d+(o>=0?0:4),n?s[2*r+1]>=65280?2:+!!s[2*r]:0);m[r]=O=f,ae(r,o,c,l),f===2?se(r,o,c,l):f===1&&le(r,o,c,t),ue++}te()}}var Cv=({normal:e,uvStep:t,occlusion:n,glow:r})=>({normal:e,uv:t,occlusion:n,glow:r});function wv(e,t,n,r,i){let a=2*n;for(let n=0,o=0;n<r;n++)for(let r=0;r<a;r++,o++){let s=r>1?t[o-2]:0,c=n?t[o-a]:0,l=r>1&&n?t[o-a-2]:0,u=n&&r<a-2?t[o-a+2]:c,d=r&1?t[o-1]:0,f=Math.min(s,c),p=Math.max(s,c),m=l>=p?f:l<=f?p:s+c-l,h=Math.abs(s-l)+Math.abs(c-l)+Math.abs(c-u),g=!(s|c|l|u),_=pv.soil+72*(r&1)+(g?+!!d:2+Math.min(22,h<8?h:4+2*fv(h)));t[o]=m+_v(e,_,8,i?t[o]-m:0)}}function Tv(e,t,n){for(let r=0;r<t.length;r++){let i=r%6,a=r<6?0:i<4?t[r-6]:0;t[r]=a+gv(e,pv.plant+i,9+i,n?t[r]-a:0)}}function Ev(e,t=65535){let n=e.length/2,r=new Uint8Array(n).fill(255),i=[];for(let a=n;a;){let o=1/0,s=1/0;for(let t=0;t<n;t++)r[t]===255&&(o=Math.min(o,e[2*t]));for(let i=0;i<n;i++)r[i]===255&&e[2*i]<=o+t&&(s=Math.min(s,e[2*i+1]));for(let c=0;c<n;c++)r[c]===255&&e[2*c]<=o+t&&e[2*c+1]<=s+t&&(r[c]=i.length,a--);i.push([o,s])}return{page:r,origins:i}}function ey(e,t,n,r){let{triangles:i,points:a,wedges:o,origin:s}=e,c={triangles:i,points:a,wedges:o,origin:s,steps:Cv(t),index:new Uint16Array(3*i),pointOf:new Uint16Array(o),positions:new Int32Array(3*a),normals:new Int8Array(2*o),uv:new Int32Array(2*o),colors:new Uint8Array(4*o),light:new Uint16Array(2*o)};{let e=new dv(n,r),t=c;t.older=new Int32Array(t.wedges),xv(e,t,!1),Sv(e,t,!1)}let l=new Float32Array(3*o),u=new Float32Array(2*o),d=new Uint16Array(6*o),{page:f,origins:p}=t.paged?Ev(c.uv):{origins:[[0,0]]},m=Float32Array.from({length:16},(e,n)=>{let r=p[n>>2]??p[0];return(n&3)<2?(r[n&3]+s[3+(n&3)])*t.uv:(n&3)==2?65535*t.uv:0}),h=!1;for(let e=0;e<o;e++){let n=3*c.pointOf[e],r=f?p[f[e]]:p[0];for(let r=0;r<3;r++)d[6*e+r]=c.positions[n+r],l[3*e+r]=(c.positions[n+r]+s[r])*t.position;d[6*e+3]=c.normals[2*e]+127|c.normals[2*e+1]+127<<8;for(let n=0;n<2;n++)d[6*e+4+n]=c.uv[2*e+n]-r[n],u[2*e+n]=(c.uv[2*e+n]+s[3+n])*t.uv;f&&(c.colors[4*e+3]=c.colors[4*e+3]&252|f[e]),(c.light[2*e]||c.light[2*e+1])&&(h=!0)}return{positions:l,uv:u,vertices:d,frame:m,colors:c.colors,light:h?c.light:null,index:c.index}}function ty({kind:e,item:t,grid:n,width:r,height:i,count:a,words:o},s){if(e===`mesh`)return ey(t,n,o,s);let c=new dv(o,s);if(e===`soil`){let e=new Uint8Array(r*i*2);return wv(c,e,r,i,!1),e}let l=new Int32Array(6*a);Tv(c,l,!1);let u=new Float32Array(6*a);for(let e=0;e<l.length;e+=6)u[e]=l[e]/2048,u[e+1]=l[e+2]/2048,u[e+2]=l[e+1]/2048,u[e+3]=l[e+3]/2048,u[e+4]=l[e+4]*Math.PI/2048,u[e+5]=l[e+5]/512;return u}var ny=4096,ry=[];for(let e=0;e<7;e++)for(let t=0;t<7-e;t++)ry.push((t+1/3)/7,(e+1/3)/7),t+e<6&&ry.push((t+2/3)/7,(e+2/3)/7);var iy=e=>new Uint32Array(e,0,5)[4];function ay(e){let t=new ys(e,ny,e.length/ny/4,M,h);return t.internalFormat=`RGBA32UI`,t.needsUpdate=!0,t}var oy=[[-7.8,14.1,86,7.1,6.5,4,!0],[-9.4,5.3,79,7.5,6.4,1,!0],[-9.11,-4.21,25,7.7,5.8,3,!1],[-.4,-5.1,-7,6.05,6.2,0,!0],[12.7,-3.7,-28,7.2,6.1,2,!0],[13.7,5.6,-86,7.65,6.9,5,!0],[10.6,14.2,-100,6.35,7.2,0,!1],[12.96,22.71,-114,6.3,6.6,3,!0],[3.9,26.2,177,7.36,6.1,1,!1],[-4.72,25.4,196,6.46,6.2,2,!0],[-14.6,22.1,171,7.15,6.1,5,!1],[-20.2,12.5,98,7.6,5.7,2,!0],[-21.7,2.3,94,7.7,6.1,3,!1],[-21.2,-7.3,75,7.6,6.6,4,!0],[-20.9,-17.2,94,7.7,6.7,1,!0],[-20.2,-26.6,72,7.55,6.6,0,!1],[-12.3,-22.4,-16,6.5,6.4,1,!0],[-11.3,-34.4,18,7.8,6.72,4,!0],[-16.5,-45.3,58,7.6,6.12,3,!1],[-10.7,-52.7,59,6.26,6.7,0,!0],[27.3,12.2,-96,8.1,6,3,!1],[25.8,3.4,-96,6.42,7.2,2,!0],[26,-6.4,-74,7.76,6.64,5,!0],[28.6,-17.52,-82,7.4,6.47,0,!1],[29.2,-26.27,-96,6.64,6.9,1,!0],[28.8,-42.1,-112,7.75,6.93,4,!1],[24.8,-52.7,-60,6.05,6.14,2,!0],[-16.4,-60.5,147,7.6,6.4,3,!0],[-21.65,-68.9,83,6.8,5.7,4,!1],[-19.1,-78.4,41,7.23,6.35,0,!0],[-8.72,-76.14,-21,7.16,6.93,1,!0],[1.03,-78.24,6,6.65,6.1,3,!1],[7.9,-72.64,-36,6.64,5.72,2,!0],[17.32,-75.27,14,7.38,6.35,5,!0],[26.08,-69.93,-54,6.25,6.2,0,!0],[27.63,-61.27,-95,6.12,6,4,!1]].map(([e,t,n,r,i,a,o],s)=>{let c=7175+s*23;return{x:e,z:t,yaw:n*Math.PI/180,width:r,depth:i,seed:c,style:a,open:o,stoneGround:function(e,t){let n=gy(e^0x795db527);return{stoneGround:t===3||t===4||n()<.15,rand:n}}(c,a).stoneGround}}),sy=[1.94,6.58],cy=[[.93,1.58,17.33,.053,.138],[-15,1.58,-69.61,-2.35,.224],[10.7,1.64,-18.56,.43,.163],[16.25,1.64,-21.79,.751,.313],[-.55,18.28,-15.73,3.32,-.32],[-16.09,1.64,-61.4,.37,-.07],[-15.37,1.58,-6.7,-.66,.288],[-7.65845,1.63,6.24568,.47781,-.107],[8.1,1.64,-42.43,-2.939,.257],[10.94,1.63,5.983,-1.502,.113],[1.83,1.58,9.83,-.034,-.158],[-5.453,1.58,-41.027,1.3885,-.1102],[22.737,1.58,-37.786,-1.303,-.234],[-17.55694,1.63,-61.53869,3.79763,.014],[16.217,4.54,3.759,-3.962,-.408]],ly=[[1.25,12.64,.88,1.38],[4.2,8.73,.74,1.85],[5.81,0,.72,.85],[-2.7,4.6,1.22,.7],[-3.5,4.9,.45,.49],[-1.19,10.74,.35,.22],[5.28,-7.16,1.55,.48],[-8.2,-12.6,1.6,.64],[-14.8,3.64,.62,1.1],[-14.4,-14.68,.76,1.32],[-7.9,-29.7,1.72,1.08],[22,-18.6,.72,1.35],[19.71,5.9,1.01,1.57],[5.74,19.21,1.66,.77],[6.97,-13.44,1.26,.88],[-11.36,-67.63,1.26,.74],[-6.19,-64.22,.77,1.42],[3.18,-62.55,.68,.72],[13.4,-68.73,1.48,.49],[21.58,-61,1.52,1.17],[-18.37,-54.21,.84,1.28],[8.5,-22.9,3.34,1.78,.059],[6.6,-31,2.5,1.45,.059],[.56,-33.5,1.46,2.21,.059],[12.22,-25,1.34,.88,.059],[7.7,-20.8,.48,.54,.059],[8.6,-32.5,.74,.52,.059]],uy=[];function dy(e,...t){for(let n=1;n<t.length;n++){let[r,i]=t[n-1],a=t[n][0]-r,o=t[n][1]-i;uy.push([r,i,a,o,1/(a*a+o*o),e])}}dy(1.28,[1,23],[.35,16],[1,12.6],[4.45,8.2],[5.6,3.5],[5.55,-5],[7.94,-12],[8,-17]),dy(1.24,[2,11.4],[-1.4,8.55],[-1.9,4.22],[0,1],[5.67,-2]),dy(1.06,[-6.4,5.51],[-2.9,5.26],[.2,1],[.1,-2.3]),dy(1.2,[-10.8,-1.2],[-5.3,1.7],[0,1],[5.3,3],[10.4,5.9]),dy(1.3,[-14.4,0],[-14.9,7.6],[-14.4,16],[-9.1,20.2],[-4.48,20],[1,19.8],[6.34,19.63],[7,12.5],[4.2,7.6]),dy(1.27,[-14.4,0],[-14.68,-10.1],[-14,-16.8],[-8.25,-18.35],[-6.94,-24.58],[-7.88,-29],[-5.17,-35.6],[-7.1,-43.4],[-4.85,-49.8],[1.25,-56.6],[8.17,-59]),dy(1.36,[-14.47,-13.5],[-7.9,-12.33],[.5,-11.4],[8,-10.95],[16.8,-10.51],[21.35,-11.58]),dy(1.2,[-12.62,-30.85],[-8.04,-29],[-1.25,-30.3]),dy(1.1,[17.71,-10.27],[19.19,-4.4],[20.06,5.2],[19.6,14.5],[15.6,18.4],[7.6,18.55]),dy(1.21,[19.53,-11.5],[22.3,-18.29],[22.53,-28.4],[23.13,-36],[22.04,-43],[18.15,-51.6],[13.94,-57.2],[8,-59]),dy(1.24,[-14.72,-39.1],[-12.47,-45.52],[-17.82,-53.02],[-21.44,-58.1],[-21,-63.9],[-15.4,-68.48],[-10.36,-67.34],[-6.57,-65.92],[-4.78,-60.24],[1.25,-56.6]),dy(1.17,[-7.37,-66.42],[-3.91,-69.35],[.5,-69.48],[6.4,-67.84],[11.9,-68.43],[20.75,-68.65],[22.14,-63.48],[20.5,-58.1],[18.15,-51.6]),dy(.84,[-3.91,-69.35],[1.38,-65.28],[3.17,-62.12],[1.25,-56.6]),dy(.86,[11.9,-68.43],[11.8,-63.41],[11.71,-58.1]);for(let e of oy){let t=Math.sin(e.yaw),n=Math.cos(e.yaw);dy(.71,[e.x+t*e.depth/2,e.z+n*e.depth/2],[e.x+t*(e.depth/2+2.84),e.z+n*(e.depth/2+2.84)])}function fy(e,t){let n=Math.min(3,Math.hypot(e-sy[0],t-sy[1])-2.43);for(let[r,i,a,o,s,c]of uy){let l=e-r,u=t-i,d=Math.max(0,Math.min(1,(l*a+u*o)*s)),f=l-d*a,p=u-d*o;f*f+p*p<(n+c)**2&&(n=Math.min(n,Math.sqrt(f*f+p*p)-c))}return n}function py(e,t,n=0){return e>=-2-n&&e<=18+n&&t>=-51.7-n&&t<=-15+n||Math.hypot(e-8,t+51.4)<5.32+n}function my(e,t,n=0){return py(e,t,n)||hy(e,t,n)!==null}function hy(e,t,n=0){for(let r of oy){let i=e-r.x,a=t-r.z;if(Math.abs(i)>7||Math.abs(a)>7)continue;let o=Math.cos(r.yaw),s=Math.sin(r.yaw);if(Math.abs(i*o-a*s)<r.width/2+n&&Math.abs(i*s+a*o)<r.depth/2+n)return r}return null}function gy(e){let t=e>>>0;return(e=0,n=1)=>(t=Math.imul(1664525,t)+0x3c6ef35f>>>0,e+t/4294967296*(n-e))}function _y(e,t){let n=Math.floor(e),r=Math.floor(t),i=(e,t)=>{let n=Math.imul(e,0x5f356495)^Math.imul(t,0xe336beb9);return n=Math.imul(n^n>>>16,0x7feb352d),(((n=Math.imul(n^n>>>15,0x846ca68b))^n>>>16)>>>0)/4294967296},a=e-n,o=t-r,s=a*a*(3-2*a),c=o*o*(3-2*o);return(1-c)*((1-s)*i(n,r)+s*i(n+1,r))+c*((1-s)*i(n,r+1)+s*i(n+1,r+1))}var vy=[[4,410],[421,826],[837,1247]],yy=[[5,381],[385,797],[801,1250]];function by(e,t){let n=gy(51571+e*313+t*617),r=[3,4,5,7,9][e],i=[2,3,4,5,6][e],a=.85/Math.sqrt(r*2*i),o=[],s=[],c=[],l=[],u=[];function d(e,t,n,r,i,a){o.push(...e),s.push(...t),c.push(n,r),l.push(...i,a)}function f(e,t,n,r,i){let a=t.clone().sub(e).normalize(),s=new K(a.y,-a.x,0).normalize(),c=o.length/3;for(let o=0;o<3;o++){let l=s.clone().applyAxisAngle(a,o*Math.PI*2/3),f=[.58,.32,.24];d(e.clone().addScaledVector(l,n),l,.49,.53,f,r),d(t.clone().addScaledVector(l,n*.46),l,.49,.53,f,i);let p=c+o*2,m=c+(o+1)%3*2;u.push(p,m,m+1,p,m+1,p+1)}}function p(e,r,i){let s=a*n(.76,1.27),c=new K(r.y,-r.x,0).normalize().applyAxisAngle(r,n(-1.46,1.46)),l=c.clone().cross(r),f=n(.13,.33),p=n(-.24,.24),m=n()<.075?2:t,[h,g]=vy[m],[_,v]=yy[1],y=n(.83,1.06)*(m===0?.87:1),b=[y*n(.9,1.06),y,y*n(.84,1.05)],x=o.length/3;for(let t=0;t<=1;t++)for(let n=-1;n<=1;n++){let a=e.clone().addScaledVector(r,t*s).addScaledVector(c,n*.5*s).addScaledVector(l,s*(Math.abs(n)*f*.5+t*(n*p*.5-.08))),o=l.clone().addScaledVector(c,-n*f-t*p).addScaledVector(r,.28*t-.5*n*p).normalize(),u=m===0?420+t*(v-420):v-16+t*(_-v+16);d(a,o,(h+(n+1)*.5*(g-h))/1254,1-u/1254,b,i+t*.16)}for(let e=x;e<x+2;e++)u.push(e,e+1,e+4,e,e+4,e+3)}let m=new K;for(let e=1;e<=r;e++){let t=e/r,a=new K(.032*Math.sin(t*6),t*.84,.066*Math.sin(t*4));f(m,a,.008*(1.1-.65*t),(e-1)*.55/r,t*.55),m=a;let o=e*2.4+n(-.42,.42),s=(.25+.14*Math.sin(4*t))*n(.76,1.17),c=new K(s*Math.cos(o),Math.min(.9,a.y+n(.13,.32)),s*Math.sin(o)),l=c.clone().sub(a).normalize(),u=new K(l.z,0,-l.x).normalize();f(a,c,.004,t*.55,t*.55+.28);let d=i*2+Math.ceil(i*.5);for(let e=1;e<=d;e++){let r=e/d,i=u.clone().applyAxisAngle(l,n(-.97,.97)),o=l.clone().multiplyScalar(n(.23,.88)).addScaledVector(i,e%2?1:-1).normalize();p(a.clone().lerp(c,r),o,t*.55+r*.28)}}let h=new ho;return h.setAttribute(`position`,new no(o,3)),h.setAttribute(`normal`,new no(s,3)),h.setAttribute(`uv`,new no(c,2)),h.setAttribute(`aTint`,new no(l,4)),h.setIndex(u),h}function xy(e){let t=new Map,n=(e,t)=>Math.floor(e*20)+Math.floor(t*20)*8192;for(let{name:r,geometry:i}of e){if(r!==`bark`)continue;let e=i.attributes.position;for(let r=0;r+4<e.count;r++){if(e.getX(r)!==e.getX(r+4)||e.getZ(r)!==e.getZ(r+4))continue;let i=new K().fromBufferAttribute(e,r),a=new K().fromBufferAttribute(e,r+2);if(Math.abs(i.distanceTo(a)-.004)>8e-4)continue;let o=i.lerp(a,.5),s=n(o.x,o.z);t.has(s)||t.set(s,[]),t.get(s).push(o)}}let r=[];for(let{geometry:i,i:a,x:o,y:s,z:c,size:l}of Sy(e)){let e=n(o,c),u;for(let n of[0,-1,1,-8192,8192])u??=t.get(e+n)?.find(e=>Math.abs(e.x-o)<.001&&Math.abs(e.z-c)<.001);let d=l<.43?0:l<.66?1:l<.94?2:l<1.39?3:4,f=i.attributes.uv.getX(a)<.5?0:1;r.push(u?u.y:s+l*.245,2*d+f)}return r}function*Sy(e,t){for(let{name:n,geometry:r}of e){if(n!==`leaves`)continue;let{position:e}=r.attributes;for(let n=0;n<e.count;n+=4){let i=new K().fromBufferAttribute(e,n),a=new K().fromBufferAttribute(e,n+1).sub(i),o=i.clone().addScaledVector(a,.5),s=o.x-.123*a.z,c=o.z+.123*a.x;s<-23||s>30||c<-82||c>26?t?.(r,n):yield{geometry:r,i:n,a:i,across:a,root:o,x:s,y:o.y,z:c,size:Math.hypot(a.x,a.z)}}}}function Cy(e,t,n=xy(e)){let r=new Map,i=new Map;for(let{name:t,geometry:n}of e)t===`leaves`&&i.set(n,[]);let a=(e,t)=>i.get(e).push(t,t+1,t+2,t,t+2,t+3),o=0;for(let{geometry:t,i,a:s,across:c,root:l,x:u,z:d,size:f}of Sy(e,a)){let{position:e,aTint:a}=t.attributes,p=new K(u,n[o++],d),m=new K().fromBufferAttribute(e,i+3).sub(s).add(l).sub(p);m.setLength(Math.max(.58*f,m.length()));let h=c.clone().cross(m).setLength(.88*f),g=new Y().makeBasis(c,m,h).setPosition(p),_=10*(d<-43?2:+(d<-12))+n[o++];r.has(_)||r.set(_,[]),r.get(_).push({matrix:g,tone:a.getX(i)*1.07})}if(o!==n.length)throw Error(`Spray and tip counts differ`);for(let[e,t]of i)e.setIndex(t);let s=[];return Array.from(r,([e,n])=>{let r=e%10;s[r]??=by(r>>1,r%2);let i=new tc(s[r],t,n.length);return i.name=`folium`,i.renderOrder=3,i.matrixAutoUpdate=!1,n.forEach(({matrix:e,tone:t},n)=>{i.setMatrixAt(n,e),i.setColorAt(n,new fi().setScalar(t))}),i})}var wy={village:[`village-0-46cec39a777d79b1.dat`,`village-1-5fe337c84f3d128e.dat`,`village-2-c0120c17a5744fbb.dat`,`village-3-088993e4284aa8c5.dat`],tree:[`tree-0-8d52cc97234a7ab5.dat`],surface:[`surface-0-2690f466c9b27a0c.dat`],direction:[`direction-0-620bbd4548c80114.dat`],light:[`light-0-3a86eb327a5b52a2.dat`],air:[`air-0-493507ab1f6f2bae.dat`],gloss:[`gloss-0-7f63af3bb153aaa1.dat`]};async function Ty(...e){let t=await Promise.all(e.map(async e=>{let t=await fetch(e);if(!t.ok||!t.body)throw Error(`Cannot load ${e} (${t.status})`);return t.body})),n=new DecompressionStream(`gzip`),[r]=await Promise.all([new Response(n.readable).arrayBuffer(),(async()=>{for(let e of t)await e.pipeTo(n.writable,{preventClose:!0});await n.writable.close()})()]);return r}async function Ey(...e){return i2(await Ty(...e))}function e2({positions:e,uv:t,vertices:n,frame:r,colors:i,light:a,index:o},s,c){let l=new ho;return l.setAttribute(`position`,new wa(e,3)),l.setAttribute(`uv`,new wa(t,2)),l.setAttribute(`aTint`,new wa(i,4,!0)),a&&l.setAttribute(`aLight`,new wa(a,2)),l.setIndex(new wa(o,1)),l.userData={vertices:n,frame:r,step:s.position,origin:c},l}function t2({corner:e,u:t,v:n,w:r,h:i},a){let o=r*i,s=new Uint8Array(4*o),c=new Int32Array((r+1)*(i+1)).fill(-1);for(let e=0;e<4;e++)for(let t=0;t<o;t++)s[4*t+e]=a[e*o+t]+(t?s[4*t-4+e]:0);let l=[],u=[],d=[],f=(a,o)=>{let d=o*(r+1)+a;if(c[d]<0){c[d]=l.length/3;for(let r=0;r<3;r++)l.push(e[r]+a*t[r]+o*n[r]);u.push(...a<r&&o<i?s.subarray(4*(o*r+a),4*(o*r+a)+3):[0,0,0],255)}return c[d]};for(let e=0;e<i;e++)for(let t=0;t<r;t++)s[4*(e*r+t)+3]&&d.push(f(t,e),f(t+1,e),f(t+1,e+1),f(t,e),f(t+1,e+1),f(t,e+1));let p=new ho;return p.setAttribute(`position`,new wa(Float32Array.from(l),3)),p.setAttribute(`uv`,new wa(new Float32Array(l.length/3*2),2)),p.setAttribute(`aTint`,new wa(Uint8Array.from(u),4,!0)),p.setIndex(new wa(Uint32Array.from(d),1)),p}function n2(e){let t=new DataView(e).getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(e,4,t))),r=t+7&-4;function i(t,n){let i=new t(e,r,n);return r+=i.byteLength+3&-4,i}let a=i(Uint16Array,lv*16),o=n.list.map(([e,t,r,a,o,s,...c])=>{let l={...n.grids[e]};return l.position*=2**s,{kind:`mesh`,item:{triangles:t,points:r,wedges:a,origin:c},grid:l,words:i(Uint16Array,o)}}),{width:s,height:c,words:l}=n.soil,u=n.sprouts.reduce((e,[,t])=>e+t,0);o.push({kind:`soil`,width:s,height:c,words:i(Uint16Array,l)},{kind:`plants`,count:u,words:i(Uint16Array,n.plantWords)});let d=n.panes.map(e=>({name:`glass`,rayOnly:!0,geometry:t2(e,i(Uint8Array,e.w*e.h*4))})),f=Array.from(i(Float32Array,n.tips));if(r!==e.byteLength)throw Error(`Geometry archive length mismatch`);return{prior:a,jobs:o,assemble:function(e){let t=e.pop(),r=e.pop(),i=n.list.map(([t],n)=>({name:t,geometry:e2(e[n],o[n].grid,o[n].item.origin)})),a=0,s=new Map(n.sprouts.map(([e,n])=>[e,t.subarray(a,a+=n*6)])),{lit:c,details:l,blocks:u,soil:p}=n;return{batches:[...i,...d],blocks:u,plants:s,lit:c,details:l,tips:f,soil:{...p,pixels:r}}}}}async function r2(...e){let{prior:t,jobs:n,assemble:r}=n2(await Ty(...e)),i=n.map((e,t)=>t).sort((e,t)=>n[t].words.length-n[e].words.length),a=Array(n.length),o=Math.min(12,Math.max(1,(navigator.hardwareConcurrency||4)-1));return await Promise.all(Array.from({length:o},()=>new Promise((e,r)=>{let o=new Worker(new URL(`./mesh-worker-CoCOXiGY.js`,import.meta.url),{type:`module`}),s=()=>{let t=i.shift();if(t===void 0)return o.terminate(),e();let r=n[t].words.slice();o.postMessage({i:t,job:{...n[t],words:r}},[r.buffer])};o.onmessage=({data:{i:e,result:t}})=>{a[e]=t,s()},o.onerror=e=>{o.terminate(),r(Error(e.message||`Geometry worker failed`))},o.postMessage({prior:t}),s()}))),r(a)}function i2(e){let t=new DataView(e).getUint32(0,!0),{coded:n,list:r,blocks:i,sprouts:a=[],soil:o,packed:s,lit:c,details:l}=JSON.parse(new TextDecoder().decode(new Uint8Array(e,4,t)));if(n){let{prior:t,jobs:n,assemble:r}=n2(e);return r(n.map(e=>ty(e,t)))}let u=t+7&-4;function d(t,n,r,i=!1){let a=new t(e,u,n*r);return u+=a.byteLength+3&-4,new wa(a,r,i)}function f(e,t){return s?new wa(_0(d(Uint8Array,e,3*t).array,t),t):d(Float32Array,e,t)}let p=r.map(([e,t,n,r])=>{let i=new ho;i.setAttribute(`position`,f(t,3)),i.setAttribute(`normal`,d(Int8Array,t,4,!0)),i.setAttribute(`uv`,f(t,2)),i.setAttribute(`aTint`,d(Uint8Array,t,4,!0));let a=d(t<65536?Uint16Array:Uint32Array,n,1);if(s)for(let e=1;e<n;e++)a.array[e]+=a.array[e-1];return i.setIndex(a),i.computeBoundingSphere(),{name:e,geometry:i,rayOnly:r}}),m=new Map(a.map(([e,t])=>[e,d(Float32Array,t,6).array.slice()]));if(o&&(o.pixels=d(Uint8Array,o.width*o.height,2).array.slice()),u!==e.byteLength)throw Error(`Geometry archive length mismatch`);return{batches:p,blocks:i,plants:m,lit:c,soil:o,details:l}}function a2(e,t){let n=Uint32Array.from({length:t.length/2},(e,t)=>t);function r(e){for(;n[e]!==e;)e=n[e]=n[n[e]];return e}for(let t=0;t<e.length;t+=3){let i=r(e[t]);n[r(e[t+1])]=i,n[r(e[t+2])]=i}let i=new Uint16Array(n.length*4);for(let e=0;e<n.length;e++){let n=r(e)*4,a=t[e*2],o=t[e*2+1];!a||o>=65280||(i[n]=Math.min(i[n]||a,a),i[n+1]=Math.min(i[n+1]||o,o),i[n+2]=Math.max(i[n+2],a),i[n+3]=Math.max(i[n+3],o))}for(let e=0;e<n.length;e++){let t=r(e)*4;i.copyWithin(e*4,t,t+4)}return i}async function o2(e){let[t,n]=await Promise.all([Ty(...wy.surface),innerWidth>=820?Ty(...wy.direction):null]),[r,i,,a,o,s,c,l]=new Uint32Array(t,0,8);return{...await tv(e,[r,i],new Uint8Array(t,32),n),ground:[s,s,a+.5+c*s,o+.5+l*s]}}function s2({batches:e,shoots:t=[],lighting:{map:n,pixels:r}},i){let a=new Map,o=e=>(a.has(e)||a.set(e,{index:{array:e.index.array},attributes:Object.fromEntries([`position`,`uv`,`aTint`,`aLight`].filter(t=>e.attributes[t]).map(t=>[t,{array:e.attributes[t].array,itemSize:e.attributes[t].itemSize}]))}),a.get(e));return{depth:iy(i),buffers:new Promise((a,s)=>{let c=new Worker(new URL(`./ray-worker-DDORljA-.js`,import.meta.url),{type:`module`});c.onmessage=({data:{data:e,root:t}})=>{c.terminate(),a({texture:ay(e),root:t})},c.onerror=e=>{c.terminate(),s(Error(e.message||`Ray worker failed`))},c.postMessage({archive:i,light:r,batches:e.filter(({name:e})=>e!==`water`&&e!==`grass`).map(({name:e,geometry:t})=>({name:e,geometry:o(t)})),shoots:t.map(e=>({count:e.count,geometry:o(e.geometry),matrices:e.instanceMatrix.array,tones:e.instanceColor.array}))},[i,...r&&r.data!==n.image.data?[r.data.buffer]:[]])})}}var c2=async e=>new Uint8Array(await Ty(...e));async function l2(e,t){let n=e.getContext(`webgl2`,{powerPreference:`high-performance`,antialias:!1,alpha:!1,depth:!1,stencil:!1});if(!n)throw Error(`WebGL 2 is unavailable`);let r=h0(n),i={},a=0,s=new C0,c=e=>{a+=e,t(a/125)},l=innerWidth>=820?Ty(...wy.tree):null,u=o2(s),d=Promise.all([r2(...wy.village).then(async e=>{if(c(32),e.lit)e.lighting=await u;else{let t=new ys(new Uint8Array(4),1,1);t.needsUpdate=!0,e.lighting={map:t,moments:0,ground:[0,0,0,0]}}for(let{name:t,geometry:n}of e.batches)if(e.lit&&t===`wool`){let{aLight:e}=n.attributes;n.setAttribute(`aChart`,new wa(a2(n.index.array,e.array),4))}return c(10),e.details&&(e.shoots=Cy(e.batches,null,e.tips)),l&&(e.rays=s2(e,await l)),delete e.lighting.pixels,e.batches=e.batches.filter(e=>!e.rayOnly),c(10),e}),c2(wy.light).then(e=>iv(s,e)).then(e=>(c(18),e)),Ey(`./botany.dat`),c2(wy.air).then(e=>nv(s,e,128,96,512,32)),c2(wy.gloss).then(e=>nv(s,e,480,96,150,10)),Ty(`./response.dat`).then(e=>{if(e.byteLength!==131072)throw Error(`Invalid GGX response`);let t=new ys(new Uint16Array(e),128,128,T,_);t.minFilter=t.magFilter=o,t.needsUpdate=!0,i.response=t}),c2([`./sky.dat`]).then(e=>{i.evening=sv(e,2048,512,s.compressed),c(1)}),r.load(e=>c(54*e)).then(e=>Object.assign(i,e)),u,l]);try{let[e,t,a,o,c]=await d;return s.check(),{...e,botany:a.batches,irradiance:t,scattering:o,gloss:c,textures:i,store:r,gl:n}}finally{s.dispose()}}var u2=class{constructor(e){this.rings=Array.from({length:6},()=>new er(0,0,-10,0)),this.next=0,this.puddles=[];for(let{name:t,geometry:n}of e){if(t!==`water`)continue;let e=n.attributes.position,r=n.index.array;for(let t=0;t<r.length;t+=3){let n=r[t],i=r[t+1],a=r[t+2],o=e.getX(n),s=e.getZ(n),c=e.getY(n);if(c>.1)continue;let l=this.puddles.find(e=>e.x===o&&e.z===s);l||(l={x:o,z:s,y:c,radius:0,fan:[],drop:Math.random()*9},this.puddles.push(l));let u=e.getX(i)-o,d=e.getZ(i)-s,f=e.getX(a)-o,p=e.getZ(a)-s,m=u*p-d*f;m&&(l.radius=Math.max(l.radius,Math.hypot(u,d),Math.hypot(f,p)),l.fan.push([p/m,-f/m,-d/m,u/m]))}}this.fountainDrop=1.4}contains(e,t,n){return this.puddles.some(r=>{let i=e-r.x,a=t-r.z;if(Math.abs(n-r.y)>.06||Math.max(Math.abs(i),Math.abs(a))>r.radius)return!1;for(let[e,t,n,o]of r.fan){let r=e*i+t*a,s=n*i+o*a;if(r>=-1e-6&&s>=-1e-6&&r+s<.85)return!0}return!1})}splash(e,t,n,r){this.rings[this.next].set(e,t,n,r),this.next=(this.next+1)%this.rings.length}update(e){let{x:t,z:n,time:r,footfall:i,floor:a,yaw:o,stride:s}=e;if(r>=this.fountainDrop){let e=Math.random()*Math.PI*2,t=.66+Math.random()*.57;this.splash(sy[0]+t*Math.sin(e),sy[1]+t*Math.cos(e),r,.24+Math.random()*.53),this.fountainDrop=r+3+Math.random()*6}for(let e of this.puddles){if(r<e.drop||(e.drop=r+6+Math.random()*13,Math.hypot(e.x-t,e.z-n)>12))continue;let i=Math.random()*Math.PI*2,a=Math.min(.36,e.radius*.22);this.splash(e.x+a*Math.cos(i),e.z+a*Math.sin(i),r,.14+Math.random()*.41)}if(!i)return;let c=e.impact?0:Math.floor(s)%2?-.105:.105,l=t+c*Math.cos(o),u=n-c*Math.sin(o);if(this.contains(l,u,a))return this.splash(l,u,r,.66+.27*i),!0}},d2=8,f2=40,p2=d2/f2;function m2(e,t,n,r){let i=t.filter(({name:e})=>e===`ground`).map(({geometry:e})=>e.attributes),a=1/0,s=-1/0,c=1/0,l=-1/0;for(let{position:e}of i)for(let t=0;t<e.count;t++)a=Math.min(a,e.getX(t)),s=Math.max(s,e.getX(t)),c=Math.min(c,e.getZ(t)),l=Math.max(l,e.getZ(t));let u=1+Math.round((s-a)/p2),d=1+Math.round((l-c)/p2),f=u*d*4,p=new Float32Array(f*2),m=new Map;for(let{position:e,uv:t,aTint:n}of i)for(let i=0;i<e.count;i++){let o=Math.round((e.getX(i)-a)/p2),s=Math.round((e.getZ(i)-c)/p2),l=(s*u+o)*4;if(p[l]=t.getX(i),p[l+1]=t.getY(i),p[l+2]=e.getY(i),r){let e=Math.round(o*p2*r.density),t=Math.round(s*p2*r.density);p[l+3]=r.pixels[(t*r.width+e)*2]*r.range/255}for(let e=0;e<4;e++)p[f+l+e]=n.array[4*i+e]/255;if(o%f2===1&&s%f2===1){let e=a+(o-1)*p2,t=c+(s-1)*p2,n=new oo(new K(e+d2*.5,0,t+d2*.5),d2*.709);m.set(l,{sphere:n,matrix:new Y().makeTranslation(e,0,t)})}}let h=new ys(p,u,d*2,T,g);h.needsUpdate=!0;let _=n.uniforms;_.uGridUV={value:h},_.uGridCorner={value:[a,c]};let v=new ys(r?.pixels??new Uint8Array(2),r?.width??1,r?.height??1,A);v.minFilter=v.magFilter=o,v.needsUpdate=!0,_.uSoil={value:v},_.uSoilScale={value:[r?.density??1,r?.range??0]};let y=t=>{let r=new yu(d2,d2,t,t);r.rotateX(-Math.PI/2).translate(d2*.5,0,d2*.5);let i=new tc(r,n,m.size);return i.instanceMatrix.setUsage(mt),i.frustumCulled=!1,i.renderOrder=1,e.add(i),i},b=y(f2),x=y(320);return(e,t)=>{b.count=x.count=0;for(let{sphere:n,matrix:r}of m.values()){if(!t.intersectsSphere(n))continue;let i=n.distanceToPoint(e.position)<8.8?x:b;i.setMatrixAt(i.count++,r)}b.instanceMatrix.needsUpdate=x.instanceMatrix.needsUpdate=!0}}var h2=Math.PI,g2=2*h2;function _2(e,t,n,r,i=11){let a=e/2,o=r-n,s=(o*o+a*a)/e,c=Math.atan2(o,s-a),l=[];t<n&&l.push([-a,t,-1,0]);for(let e=-i;e<=i;e++){let t=c*(1-Math.abs(e)/i),o=Math.sign(e)*Math.cos(t),u=Math.sin(t),d=o*s-Math.sign(e)*(s-a),f=d/a;e===0?l.push([0,r,0,1/u,0,1]):l.push([d,n+u*s,f,u?(1-o*f)/u:0,o,u])}return t<n&&l.push([a,t,1,0]),l}ly.filter(e=>e[4]>.05);var v2=6.1,y2=-15-6*v2;function b2(e){let t=new Set;for(let n of[`glass`,`iron`])for(let{name:r,geometry:i,bin:a}of e){if(r!==n)continue;let e=i.attributes.position,o=i.index.array,s=t=>e.getX(t)+`,`+e.getY(t)+`,`+e.getZ(t),c=[],l=new Map;for(let[e,t]of a?.charts??[])l.set(e,0),l.set(t.end,0);for(let n=0;n<o.length;n+=3){l.size&&l.has(n)&&l.set(n,c.length);let i=o[n],a=o[n+1],u=o[n+2];if(e.getX(i)>=-2.01&&e.getX(i)<=18.01&&e.getZ(i)<=-14.98&&e.getZ(i)>=-56.599999999999994&&e.getY(i)>1.5){if(r===`glass`){t.add(s(i)).add(s(a)).add(s(u));continue}if(t.has(s(i))||t.has(s(a))||t.has(s(u)))continue}c.push(i,a,u)}if(c.length!==o.length&&(i.setIndex(c),l.size)){l.set(o.length,c.length);let e=new Map;for(let[t,n]of a.charts){let r=l.get(t),i=l.get(n.end);i>r&&e.set(r,{...n,end:i})}a.charts=e}}}function x2(){let e=[];function t(t,r,i,a,o,s,c,l){let u=Math.min(1,a/3.45),d=s+.265*(c-s),f=a/2-.133*u,p=d-a*.405;for(let n of[-1,1]){let a=n*f/2;e.push({x:t+a*Math.cos(i),z:r-a*Math.sin(i),yaw:i,width:f,sill:o,height:d-o,start:p-o,loss:l})}let m=((c-s)**2+a*a/4)/a,h=s+.585*(c-s);n(t,h,r,i,m-Math.hypot(m-a/2,h-s)-.13*u,l*.6)}function n(t,n,r,i,a,o){e.push({x:t,z:r,yaw:i,sill:n-a,width:a*2,height:a*2,loss:o,round:!0})}for(let e of[-1,1]){for(let n of[!1,!0]){let r=e<0&&!n;t(8+e*7.5,n?y2:-15,n?h2:0,r?2.261:2.932,r?2.581:1.826,6.512,9.064,.71)}for(let n=0;n<6;n++){let r=-15-(n+.5)*v2,i=e*h2/2;e<0&&n===2?t(-2,r,i,1.996,6.291,7.873,9.326,.67):t(8+10*e,r,i,3.711,1.912,6.464,9.295,.78),(e>0||n)&&t(8+5*e,r,i,3.84,12.113,14.145,16.628,.62)}}for(let e=0;e<5;e++){let n=(e+.5)*h2/5,r=5*Math.cos(h2/10);t(8+r*Math.cos(n),y2-r*Math.sin(n),h2/2+n,2.188,3.621,13.466,15.647,[.44,.65,.13,.21,.56][e])}n(8,11.81,-15,0,.74,0);for(let e=0;e<12;e++){let t=e*g2/12;n(8-2.304*Math.sin(t),11.81+2.304*Math.cos(t),-15,0,.588,.17),e!==5&&e!==7&&n(8-1.346*Math.sin(t),11.81+1.346*Math.cos(t),-15,0,.322,.32)}return e}var S2=`#110f18`,C2=`#2846ab`,w2=`#aa1831`,T2=`#a8d2da`,E2=`#ecab49`;function e4(e,t,n){let r=(t,n,r=.012)=>{e.fillStyle=n,e.fill(t),e.lineWidth=r,e.stroke(t)};function i(e,t,n,i,a){let o=new Path2D;o.arc(e,t,n,0,g2),r(o,i,a)}let a=new Path2D(`M0 0 Q-.078 -.09 -.042 -.184 Q-.012 -.211 0 -.267 Q.012 -.211 .042 -.184 Q.078 -.09 0 0`),o=new Path2D(`M0 0 Q-.077 -.021 -.056 -.078 Q-.027 -.074 0 0`),s=t%3==0;i(0,0,.365,s?C2:w2,.021),i(0,0,.335,E2),i(0,0,.315,s?w2:C2);let c=t%3==1?4:t%2?8:6;for(let t=0;t<c;t++){e.rotate(g2/c),c===4&&(i(0,-.182,.147,E2),i(0,-.182,.124,w2)),i(0,-.266,.086,t%2?w2:C2),i(0,-.272,.055,t%2?T2:E2);for(let t of[-1,1])e.save(),e.scale(t,1),e.translate(-.012,-.116),r(o,n()<.45?`#48978a`:T2,.009),e.restore();r(a,t%2?T2:`#7bafe4`),e.save(),e.scale(.58,.79),r(a,t%2?C2:w2,.008),e.restore(),i(0,-.144,.019,E2,.007)}i(0,0,.093,E2),i(0,0,.065,s?C2:w2),i(0,0,.032,T2,.008)}function t4(e,t,n){let r=function(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0)/4294967296}(324894+n*7753),i=t.height/t.width,a=new Path2D;if(t.round)a.arc(0,.5,.5,0,g2);else for(let[e,n]of _2(t.width,0,t.start,t.height,16))a.lineTo(e/t.width,n/t.width);a.closePath(),e.clip(a),e.strokeStyle=S2,e.lineJoin=`round`,e.fillStyle=n%4==1?`#782039`:`#203d83`,e.fill(a);for(let t=0;t<i+.2;t+=.164)for(let n=-3;n<=3;n++)e.save(),e.translate(n*.131,t),e.rotate(h2/4),e.fillStyle=[`#386aab`,`#661835`,`#478585`,`#9caec3`][Math.floor(r()*4)],e.fillRect(-.046,-.046,.092,.092),e.lineWidth=.01,e.strokeRect(-.046,-.046,.092,.092),e.restore();let o=Math.max(1,Math.round(i/.84));for(let a=0;a<o;a++){e.save(),e.translate(0,(a+.5)*i/o);let s=t.round?1.29:Math.min(1,i/o*1.15);e.scale(s,s),e4(e,n+a,r),e.restore()}for(let[t,n]of[[.272,S2],[.243,E2],[.223,S2],[.204,w2],[.15,C2],[.073,S2]])e.lineWidth=t,e.strokeStyle=n,e.stroke(a);if(!t.round)for(let n=.14;n<t.start/t.width;n+=.132)for(let t of[-1,1])e.beginPath(),e.arc(t*.421,n,.029,0,g2),e.fillStyle=r()<.5?T2:E2,e.fill(),e.lineWidth=.011,e.stroke();if(!t.loss)return;let s=new Path2D,c=Math.ceil(i*t.loss*2.3);for(let n=0;n<c;n++){let a=(r()-.5)*.86,o=(n+r())*i/c,l=(.08+.55*t.loss)*(.48+.73*r()),u=new Path2D,d=11+Math.floor(r()*12),f=r()-.5;for(let t=0;t<d;t++){let n=t*g2/d,i=l*(.66+r()*.58),s=i*Math.cos(n),c=i*Math.sin(n)*1.16+s*f;u.lineTo(a+s,o+c),r()<.12&&(e.beginPath(),e.moveTo(a+s,o+c),e.lineTo(a+s*1.24,o+c*1.24),e.lineTo(a+s*1.55+.03,o+c*1.55),e.lineWidth=.004,e.stroke())}u.closePath(),s.addPath(u)}e.strokeStyle=`#a6bec1`,e.lineWidth=.006,e.stroke(s),e.save(),e.clip(s),e.clearRect(-1,-1,2,i+2),e.restore(),e.globalCompositeOperation=`source-atop`,e.strokeStyle=`#000`,e.lineWidth=.038,e.stroke(a)}function n4(e,t){let n=new Uint32Array(e.length/4),r=0,i=new Uint8Array(e.length/4);for(let t=0;t<e.length;t+=4)e[t]+e[t+1]+e[t+2]<9&&e[t+3]>120&&(e[t]=17,e[t+1]=15,e[t+2]=24,i[t/4]=1,n[r++]=t);function a(t){e[t+3]>120&&!i[t/4]&&(i[t/4]=1,n[r++]=t)}for(;r;){let e=n[--r];a(e-4),a(e+4),a(e-t*4),a(e+t*4)}for(let n=0;n<i.length;n++){let r=4*n+3;e[r]&&!i[n]&&(e[r]<=120&&(i[n-1]||i[n+1]||i[n-t]||i[n+t])||(e[r]=0))}}function r4(e){let t=x2().sort((e,t)=>t.height-e.height),n=4096,r=document.createElement(`canvas`);r.width=r.height=n;let i=r.getContext(`2d`,{willReadFrequently:!0}),a=[],o=[],s=[],c=[],l=0,u=0,d=0;for(let[e,r]of t.entries()){let t=Math.ceil(r.width*140),f=Math.ceil(r.height*140);if(l+t+8>n&&(u+=d,l=d=0),u+f+8>n)throw Error(`Glazing atlas overflow`);if(i.save(),i.translate(l+4+t/2,u+4),i.scale(t,f*r.width/r.height),t4(i,r,e),i.restore(),r.loss){let e=i.getImageData(l,u,t+8,f+8);n4(e.data,e.width),i.putImageData(e,l,u)}let p=Math.cos(r.yaw),m=Math.sin(r.yaw),h=a.length/3;for(let[e,i]of[[0,0],[1,0],[1,1],[0,1]]){let c=(e-.5)*r.width;a.push(r.x+c*p,r.sill+r.height*i,r.z-c*m),o.push(m,0,p),s.push((l+4+t*e)/n,1-(u+4+f*i)/n)}c.push(h,h+1,h+2,h,h+2,h+3),l+=t+8,d=Math.max(d,f+8)}let f=new ho;f.setAttribute(`position`,new no(a,3)),f.setAttribute(`normal`,new no(o,3)),f.setAttribute(`uv`,new no(s,2)),f.setAttribute(`aTint`,new no(new Float32Array(a.length/3*4),4)),f.setIndex(c);let p=new uc(r);return p.anisotropy=4,b2(e),{texture:p,geometry:f,name:`glass`}}var Q={west:-.6,east:.72,width:1.16,start:-19.65,end:-16.45,back:-20.6,front:-15.5,bottom:.055,top:16.7,flights:8,steps:12,room:{left:-1.524,right:2.568,back:-20.626,front:-15.474}},i4=new Set([`oak`,`wood`,`plank`,`floorboard`]),a4=new Set([`carved`,`stone`,`rubble`,`brick`,`floor`]),o4=[-1,1],{abs:s4,min:c4,max:l4,sin:u4,cos:d4,PI:f4}=Math,p4=(e,t)=>new K().setComponent(e,t),m4=(e,t,n)=>4*e+(t>0?2:0)+ +(n>0),h4=(e,t,n)=>(e>0?4:0)+m4(0,t,n);function g4(e,t){let n=n=>c4(255,Math.round((e>>n&255)*t));return n(16)<<16|n(8)<<8|n(0)}function _4(e,t,n,r,i){let a=[];if(t<n*5||t<(i?.13:.075))return a;let o=i?c4(11,Math.floor(t/.64*r*.46+e())):c4(12,Math.floor(t/.135*r*.53+e())),s=t/l4(1,o);for(let t=0;t<o;t++){let r=s*t+s*e(.32,.68);if(!(e()<(i?.24:.43))||s<n*3.4){a.push([r,e(.64,1.28),e(.63,1.19),0]);continue}let o=c4(.276*s,n*(i?e(4,13):e(1.31,3.57))),c=e(.53,1.85),l=e(.16,.84);a.push([r-o,e(.61,1.12),e(.66,1.1),0],[r-o*e(.04,.57),.92+c*l*1.5,1+c*(1-l),e(.23,.69)],[r+o*e(.11,.43),.78+c*l,.88+c*(1-l)*1.64,e(.45,.96)],[r+o,e(.77,1.24),e(.64,1.15),0])}return a}function v4(e,t,n,r,i,a){let o=i4.has(t);if(a===!1||!(o||a4.has(t)))return!1;let[s,c,l]=[...r].sort((e,t)=>e-t);if(s<.017||c<.043||l<.132||c>3&&(t!==`floor`||s>.09))return!1;let u=n.elements,[d,f,p]=u.slice(12,15),m=r.reduce((e,t,n)=>e+.5*t*s4(u[4*n+1]),0),{left:h,right:g,back:_,front:v}=Q.room,y=d>h-1.1&&d<g+1.1&&p>_-1.1&&p<v+1.1;if(f+m<.012||f-m>(y?Q.top+3.8:2.74))return!1;let b=my(d,p,.15),x=e.batch(t,new K(d,f,p)),S=gy(Math.imul(Math.round(d*1e3),7144919)^Math.imul(Math.round(f*1e3),733)^Math.imul(Math.round(p*1e3),0x5f356495)^Math.round(l*1e4)),C=r.map(e=>e*.5),w=r.indexOf(l),T=o?s>.119&&l>1.08?2:+(s>.043&&l>.46):c>.36&&s>.07?3:t===`brick`||c>.12?2:1,E=o?c4(.014,s*.098,.004+.009*c):c4(.034,s*.131,.009+c*.021),D=c4(.198*s,l4(a,E)*S(.81,1.18)),O=(d*13.72+p*4.13+f*5.7)%2,k=(p*7.31-f*2.51+d*1.72)%2,A=(e,t)=>{if(o){let n=t===w?(w+1)%3:w;return[e[3-t-n]+O,e[n]+k]}let r=p4(t,1).transformDirection(n),i=new K(...e).applyMatrix4(n);return s4(r.y)>l4(s4(r.x),s4(r.z))?[i.x,-i.z]:[s4(r.x)>s4(r.z)?i.z:i.x,i.y]},j=(e,t,r,a=i)=>{x.vertex(new K(...e).applyMatrix4(n),t.transformDirection(n),...r,a)},M=(e,t,n,r)=>r>0?x.indices.push(e,t,n):x.indices.push(n,t,e),N=Array.from({length:8},()=>{let e=S()<.14?S(1.21,1.82):S(.73,1.24);return C.map(t=>c4(t*.64,D*e*S(.71,1.29)))}),P=[];for(let e=0;e<3;e++)for(let t of o4)for(let n of o4){let r=(e+1)%3,a=(e+2)%3,c=i=>{let o=[];return o[e]=i,o[r]=t,o[a]=n,N[h4(...o)]},l=c(-1),u=c(1),d=l[e]-C[e],p=C[e]-u[e]-d,m=o&&e===w,h=o&&!m?0:T,g=h>1?h:1,_=y&&!o&&f>16.7&&f<20.5&&s>.065,v=[[0,l[r]/D,l[a]/D,0],..._4(S,p,D,h,m),[p,u[r]/D,u[a]/D,0]];if(_&&p>.15&&S()<.58){let e=S(.23,.77)*p,t=c4(p*.18,S(.026,.078)),n=S(.45,1.55);for(let n=v.length-2;n>0;n--)s4(v[n][0]-e)<t*1.08&&v.splice(n,1);for(let[r,i]of[[-1,.1],[-.68,.57],[-.39,.48],[.06,1],[.32,.81],[.74,.32],[1,.09]])v.push([e+r*t,.73+i*n*2.9,.69+i*(2-n)*2.4,i]);v.sort((e,t)=>e[0]-t[0])}let b=v.map(([i,s,c,f],m)=>{let h=(e,t)=>{if(m===0)return l[e];if(m+1===v.length)return u[e];let n=c4(C[e]*.68,i+l[e]*.84,p-i+u[e]*.84),r=t*D/n;return r<.7?t*D:n*(1-.09/(r-.4))},_=h(r,s),y=h(a,c),b=o?1-.88*f:S(.71,1.06)*(1-.93*f);return Array.from({length:g+1},(s,c)=>{let l=(c+(!o&&c&&c<g?S(-.22,.22):0))/g,u=f4*.5*l,p=[];p[e]=d+i,p[r]=t*(C[r]-_*((1-d4(u))*b+l*(1-b))),p[a]=n*(C[a]-y*((1-u4(u))*b+(1-l)*(1-b)));let m=f4*.5*(.5+(l-.5)*(1-f*.58)*(g===1?.68:.94));return{p,nb:t*d4(m)*y,nc:n*u4(m)*_,scar:f}})});P[m4(e,t,n)]=b;let E=x.positions.length/3,O=g+1;for(let s=0;s<b.length;s++)for(let c=0;c<=g;c++){let{p:l,nb:u,nc:d,scar:f}=b[s][c],p=b[l4(0,s-1)][c].p,m=b[c4(s+1,b.length-1)][c].p,h=p4(r,u).setComponent(a,d);h.setComponent(e,-(u*(m[r]-p[r])+d*(m[a]-p[a]))/(m[e]-p[e]));let g=l.slice();if(g[r]=t*C[r],g[a]+=n*(C[r]-t*l[r])*.88,j(l,h,A(g,r),g4(i,1+f*(o?.151:.104))),!s||!c)continue;let _=E+s*O+c;M(_-O-1,_-O,_-1,t*n),M(_-1,_-O,_,t*n)}}for(let e=0;e<3;e++)for(let t of o4){let n=(e+1)%3,i=(e+2)%3,a=[];for(let e of o4){let r=P[m4(n,e,t)],o=P[m4(i,t,-e)];for(let t=0;t<r.length-1;t++)a.push(r[e<0?t:r.length-t-1].at(-1).p);for(let t=0;t<o.length-1;t++)a.push(o[e<0?t:o.length-t-1][0].p)}let s=x.indices.length,c=x.positions.length/3;for(let n of a)j(n,p4(e,t),A(n,e));if(a.length===4)M(c,c+1,c+2,t),M(c,c+2,c+3,t);else{let e=a.map(e=>new G(e[n],e[i]));for(let[n,r,i]of gu.triangulateShape(e,[]))M(c+n,c+r,c+i,t)}let l=r[n]*r[i],d=b&&l>.009&&l<.25&&c4(r[n],r[i])>(o?.02:.034);(d||l>.098&&c4(r[n],r[i])>.078)&&!(f<.1&&u[4*e+1]*t<-.9)&&x.chart(s,a.map(e=>[e[n],e[i]]),y&&!o?34:d?18:f-m>4?6:11)}for(let e of o4)for(let t of o4)for(let n of o4){let r=[e,t,n],i=[],a=N[h4(e,t,n)];for(let e=0;e<3;e++){let t=P[m4(e,r[(e+1)%3],r[(e+2)%3])];for(let n of t.at(r[e]>0?-1:0).slice(0,-1))i.push(n.p)}let s=x.positions.length/3,c=r=>[r[0]-.5*e*n*r[2]+d,r[1]-.5*t*n*r[2]+f];for(let e of i)j(e,new K(...e.map((e,t)=>r[t]*((s4(e)-C[t])/a[t]+1.16)/a[t])),c(e));if(i.length===3)M(s,s+1,s+2,e*t*n);else{let l=!o&&S()<.26?S(.57,.81):.442,u=C.map((e,t)=>r[t]*(e-a[t]*l));j(u,new K(e/a[0],t/a[1],n/a[2]).normalize(),c(u));for(let r=0;r<i.length;r++)M(s+i.length,s+r,s+(r+1)%i.length,e*t*n)}}return!0}var y4=[0,0,0],b4=[1,1,1],x4=[`x`,`y`,`z`],S4=new K(0,1,0),C4=new Set([`wood`,`oak`,`willow`,`bark`,`plank`,`floorboard`]),w4=e=>new K().fromArray(e),T4=(e,t)=>new Y().makeRotationFromEuler(new mr(...t)).setPosition(...e),E4=class{constructor(e){this.material=e,this.positions=[],this.normals=[],this.uv=[],this.colors=[],this.indices=[],this.charts=new Map}vertex(e,t,n,r,i,a=255){this.positions.push(e.x,e.y,e.z),this.normals.push(Math.round(t.x*127),Math.round(t.y*127),Math.round(t.z*127),0),this.uv.push(n,r),this.colors.push(i>>16&255,i>>8&255,i&255,a)}chart(e,t,n){let r=this.positions.length/3-t.length;this.charts.set(e,{base:r,coordinates:t,density:n,end:this.indices.length})}};function e3(e,t,n=0){let r=w4(e).add(w4(t)).multiplyScalar(.5),i=w4(t).sub(w4(e)),a=i.length();if(!a)return null;i.normalize();let o=new K().crossVectors(i,Math.abs(i.y)>.9999?new K(0,0,1):S4);o.normalize().applyAxisAngle(i,n);let s=new K().crossVectors(o,i);return[new Y().makeBasis(o,i,s).setPosition(r),a]}function t3(e){let t=Math.abs(e.x),n=Math.abs(e.y),r=Math.abs(e.z);return t>n&&t>r?0:n>r?1:2}function n3(e,t){return t===1?[e.x,-e.z]:[t===0?e.z:e.x,e.y]}var r3=[-1,1],i3=[[-1,-1],[1,-1],[1,1],[-1,1]];function a3(e){let t=[];for(let n=0;n<3;n++){let r=(n+1)%3,i=(n+2)%3;for(let e of r3){let a=i3.map(([t,a])=>{let o=[];return o[n]=e*2,o[r]=e*t,o[i]=a,o});t.push(a)}if(e)for(let[e,a]of i3){let o=[];for(let[t,s]of i3){let c=[];c[n]=t*e*a,c[r]=s===1?2*e:e,c[i]=s===1?a:2*a,o.push(c)}t.push(o)}}if(e)for(let[e,n]of i3)for(let r of r3){let i=[[2*e,n,r],[e,2*n,r],[e,n,2*r]];t.push(e*n*r>0?i:i.reverse())}return t}var o3=a3(!1),s3=a3(!0),c3=class{constructor(){this.world=new Y,this.batches=new Map,this.blocks=[],this.vines=[],this.growth=[],this.sprigs=new Map}group(e,t,n){let r=this.world;this.world=r.clone().multiply(T4(e,t));try{n()}finally{this.world=r}}floorChart(e){let t=new Map;for(let e of this.batches.values())t.set(e,[e.indices.length,e.positions.length/3]);let n=this.world.clone(),r=e();for(let e of this.batches.values()){let[r,i]=t.get(e)??[0,0];e.indices.length!==r&&e.charts.set(r,{floor:n,base:i,limit:e.positions.length/3,end:e.indices.length})}return r}batch(e,t){let n=e===`grass`||e===`leaves`?10:18,r=e+`/`+Math.floor(t.x/n)+`/`+Math.floor(t.z/n),i=this.batches.get(r);return i||(i=new E4(e),this.batches.set(r,i)),i}face(e,t,n=0xffffff,r=null,i=null,a=null){let[o,s,c]=t,l=i||s.clone().sub(o).cross(c.clone().sub(o)).normalize();if(l.lengthSq()<1e-8)return;let u=this.batch(e,o),d=u.positions.length/3,f=t3(l);for(let e=0;e<t.length;e++){let i=t[e],[o,s]=r?r[e]:n3(i,f);u.vertex(i,l,o,s,n,a?.[e])}u.indices.push(d,d+1,d+2),t.length===4&&u.indices.push(d,d+2,d+3)}tri(e,t,n,r,i,a){this.face(e,[t,n,r].map(e=>w4(e).applyMatrix4(this.world)),i,a)}quad(e,t,n,r,i,a,o){this.face(e,[t,n,r,i].map(e=>w4(e).applyMatrix4(this.world)),a,o)}shell(e,t,n){if(!t.length)return;let r=this.batch(e,w4(t[0].points[0]).applyMatrix4(this.world)),i=r.indices.length,a=r.positions.length/3,o=[],s=new Map,c=new K,l=new K,u=new K;function d(e,t,n){let i=[e,t,n].map(e=>o[e]);if(ta.getNormal(...i.map(e=>e.p),c),!(c.lengthSq()<.5)){for(let e=0;e<3;e++){let t=i[e];l.subVectors(i[(e+1)%3].p,t.p),u.subVectors(i[(e+2)%3].p,t.p),t.n.addScaledVector(c,l.angleTo(u))}r.indices.push(a+e,a+t,a+n)}}for(let{points:e,uv:n,tint:r}of t){let[t,i,a,c]=e.map((e,t)=>{let i=e.concat(n[t]).map(e=>Math.round(e*1e6)).join(`/`);return s.has(i)||(s.set(i,o.length),o.push({p:w4(e).applyMatrix4(this.world),n:new K,uv:n[t],tint:r})),s.get(i)});d(t,i,a),c!==void 0&&d(t,a,c)}for(let e of o)r.vertex(e.p,e.n.normalize(),...e.uv,e.tint);r.chart(i,o.map(e=>e.uv),n)}box(e,t,n,r=y4,i=0xffffff,a=0){this.solid(e,this.world.clone().multiply(T4(t,r)),n,i,a)}beam(e,t,n,r,i=r,a=0xffffff,o=0,s=0){let c=e3(t,n,o);if(!c)return;let[l,u]=c;this.solid(e,l.premultiply(this.world),[r,u,i],a,s)}solid(e,t,n,r,i){if(v4(this,e,t,n,r,i))return;let a=n.map(e=>e*.5),o=Math.min(i,Math.min(...a)*.84),s=C4.has(e),c=n.indexOf(Math.max(...n)),[l,u,d]=t.elements.slice(12,15),f=(l*13.72+d*4.13+u*5.7)%2,p=(d*7.31-u*2.51+l*1.72)%2;for(let n of o>0?s3:o3){let i=n.map(e=>new K(...e.map((e,t)=>Math.sign(e)*(a[t]-(Math.abs(e)===2?0:o))))),l=null;if(s||e===`clay`){let e=t3(i[1].clone().sub(i[0]).cross(i[2].clone().sub(i[0]))),t=e===c?(c+1)%3:c,n=3-e-t;l=i.map(e=>[e[x4[n]]+f,e[x4[t]]+p])}this.face(e,i.map(e=>e.applyMatrix4(t)),r,l)}}cyl(e,t,n,r,i=r,a=12,o=0xffffff,s=!1){let c=e3(t,n);if(!c)return;let[l,u]=c,d=new hc(i,r,u,a,1,s),f=d.attributes.uv,p=Math.PI*(i+r);for(let e=0;e<f.count;e++){let t=e<2*(a+1);f.setXY(e,f.getX(e)*(t?p:r*2),f.getY(e)*(t?u:r*2))}this.geometry(e,d,l.premultiply(this.world),o,!0)}mesh(e,t,n=y4,r=y4,i=b4,a=0xffffff,o=!1){let s=T4(n,r).scale(w4(i)).premultiply(this.world);return this.geometry(e,t,s,a,o)}geometry(e,t,n,r,i){t.attributes.normal||t.computeVertexNormals();let{position:a,normal:o,uv:s}=t.attributes,c=new q().getNormalMatrix(n),l=this.batch(e,new K().fromBufferAttribute(a,0).applyMatrix4(n)),u=l.positions.length/3,d=new K,f=new K,p=t.index?.array,m=p?.length??a.count;if(i&&s){for(let e=0;e<a.count;e++)d.fromBufferAttribute(a,e).applyMatrix4(n),f.fromBufferAttribute(o,e).applyNormalMatrix(c),l.vertex(d,f,s.getX(e),s.getY(e),r);for(let e=0;e<m;e++)l.indices.push(u+(p?p[e]:e))}else for(let e=0;e<m;e+=3){let t=[0,1,2].map(t=>p?p[e+t]:e+t),[i,s,m]=t.map(e=>new K().fromBufferAttribute(a,e).applyMatrix4(n)),h=t3(s.clone().sub(i).cross(m.clone().sub(i)));for(let e of t){d.fromBufferAttribute(a,e).applyMatrix4(n),f.fromBufferAttribute(o,e).applyNormalMatrix(c);let[t,i]=n3(d,h);l.vertex(d,f,t,i,r)}l.indices.push(u+e,u+e+1,u+e+2)}return l}block(e,t,n=0){let r=w4(e).applyMatrix4(this.world),i=this.world.clone().multiply(new Y().makeRotationY(n)).elements,a=Math.atan2(-i[2],i[0]),o=Math.cos(a),s=Math.sin(a),c=0,l=0,u=0;for(let e=0;e<3;e++){let n=4*e;c+=Math.abs(o*i[n]-s*i[n+2])*t[e]/2,l+=Math.abs(s*i[n]+o*i[n+2])*t[e]/2,u+=Math.abs(i[n+1])*t[e]/2}r.y+u>.22&&r.y-u<1.83&&this.blocks.push([r.x,r.z,c,l,o,s,r.y+u])}ivy(e,t,n,r,i){let a=w4(e).applyMatrix4(this.world),o=new K(Math.sin(t),0,Math.cos(t)).transformDirection(this.world);this.vines.push([a.toArray(),Math.atan2(o.x,o.z),n,r,i])}plants(e,t,n){this.growth.push([w4(e).applyMatrix4(this.world).toArray(),t,n])}},l3=2*Math.PI;function u3(e){let t=e^0x67bc1d9f;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,t|1);return(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function d3(e,t,n,r,i,a=n.length*2,o=5,s=!1){let c=new Tc(n.map(e=>new K(...e)),s),l=c.getLength();t===`hemp`&&(a=Math.max(a,Math.ceil(l/.046)),o=Math.max(o,6));let u=new bu(c,a,r,o,s),d=u.attributes.uv;if(t===`hemp`){let n=u3(Math.floor(l*78937)),{position:i,normal:a}=u.attributes,s=Math.round(l/(l3*r*1.8));for(let l=0;l<d.count;l++){let u=new K().fromBufferAttribute(i,l),f=new K().fromBufferAttribute(a,l),p=Math.sin((d.getY(l)*3+d.getX(l)*s)*l3);if(u.addScaledVector(f,r*.094*p),i.setXYZ(l,u.x,u.y,u.z),n()>.173||l%(o+1)===o)continue;let m=c.getTangentAt(d.getX(l)),h=new K().crossVectors(m,f),g=u.clone().addScaledVector(f,.002+.006*n()).addScaledVector(h,.011*(n()-.5)).addScaledVector(m,.036*(n()-.5));e.tri(t,u.toArray(),u.addScaledVector(h,.0014).toArray(),g.toArray(),0xeadcc4)}}for(let e=0;e<d.count;e++)d.setXY(e,d.getY(e)*l3*r,d.getX(e)*l);e.mesh(t,u,void 0,void 0,void 0,i,!0)}var f3=[-1,1],p3=[0xa58974,0xb29a83,9534825,0x9f846d,0xa98c75,0xb69a80],m3=[6375222,4601906,7362374,5324598];function h3(e,t,n,r,i){for(let a=t;a<n;){let o=a+e(.195,.255)*(r&&a===t?.54:1);n-o<.096&&(o=n),i((a+o)/2,o-a-e(.003,.006)),a=o}}function g3(e,t){let n=(n,r,i=p3)=>{let a=i[Math.floor(t(0,i.length))];e.box(`brick`,n,r,[t(-.024,.024),t(-.028,.028),t(-.022,.022)],a,t(.009,.018))};for(let e of f3)for(let r=0;r<11;r++){let i=.814+(r+.5)*.906/11,a=t(.077,.081),o=r%2?.112:.212,s=t(.378,.388);n([e*.685,i,s-o/2],[.277,a,o]);for(let c of f3)h3(t,-.328,s-o,r%2,(r,o)=>{n([e*.685+c*t(.107,.117),i,r],[.058,a,o],e===c?p3:m3)})}let r=e.batch(`brick`,new K().setFromMatrixPosition(e.world)),i=e.world.clone().invert(),a=new K,o=new K;for(let s=0;s<26;s++){let c=r.positions.length/3,l=s<10,u=l?.0801:.08025,d=l?1.901+(s+.5)*u:2.702+(s-9.5)*u,f=l?.389+(2.702-d)*.45/.851:.3905,p=l?.277+(2.702-d)*.2/.851:.28,m=s%2?.081:.151,h=f+t(.006,.014);h3(t,-h,h,s%2,(e,r)=>{n([e,d,p+t(.002,.011)-m/2],[r,u-t(.001,.003),m])});for(let e of f3)h3(t,-.39,p+.006-m,s%2,(r,i)=>{n([e*(f-t(.023,.033)),d,r],[.073,u-t(.001,.003),i])});if(l)for(let t=c;t<r.positions.length/3;t++){a.fromArray(r.positions,t*3).applyMatrix4(i),o.fromArray(r.normals,t*4).transformDirection(i);let n=-.45/(.851*f),s=-.2/(.851*(p+.39)),c=1+n*(a.y-d),l=1+s*(a.y-d);o.x/=c,o.z/=l,o.y-=o.x*a.x*n+o.z*(a.z+.39)*s,a.x*=c,a.z=(a.z+.39)*l-.39;let u=Math.max(0,Math.min(1,(f*c-Math.abs(a.x)-.022)/.22));a.z-=.012*u,a.applyMatrix4(e.world).toArray(r.positions,t*3),o.transformDirection(e.world).multiplyScalar(127).round().toArray(r.normals,t*4)}}}function _3(e){for(let t of f3){e.box(`iron`,[t*.925,1.77,.291],[.016,.079,.421],void 0,9205868,.004);for(let n of[.123,.362,.467])e.cyl(`iron`,[t*.93,1.77,n],[t*.944,1.77,n],.015,.009,11,0xb2997c);e.cyl(`iron`,[t*.922,1.731,.499],[t*.922,1.809,.499],.012,.012,14,9007965)}}function v3(e,t,n,r=0){e.group(t,[r,n,0,`YXZ`],()=>{let t=[];for(let e=0;e<=180;e++){let n=e*Math.PI/6,r=.221+e*56e-5,i=(r+.042)/.392,a=.016+.004*Math.cos(6*i+.65)+.004*Math.sin(14*i)**2;t.push([Math.sin(n)*a,.0019*Math.sin(3*i)+.831*a*Math.cos(n),r])}d3(e,`leather`,t,.0036,0xb08a69,210,6)})}function y3(){let e=new c3,{x:t,z:n,yaw:r}=oy[1];return e.group([t,0,n],[0,r,0],()=>{e.group([3.032,0,-.733],[0,-Math.PI/2,0],()=>{g3(e,gy(76014)),_3(e)}),e.group([1.522,.045,.491],[0,-.286,0],()=>v3(e,[-.031,.878,.011],-.45,.106)),e.group([-2.798,.045,-1.364],[0,Math.PI/2+.067,0],()=>v3(e,[.719,.859,-.134],.211)),e.group([2.389,.045,.051],[0,.019,0],()=>v3(e,[.511,.868,-.108],-.661))}),Array.from(e.batches.values(),e=>{let t=new ho;return t.setAttribute(`position`,new no(e.positions,3)),t.setAttribute(`normal`,new Ta(e.normals,4,!0)),t.setAttribute(`uv`,new no(e.uv,2)),t.setAttribute(`aTint`,new Ea(e.colors,4,!0)),t.setIndex(e.indices),{name:e.material,geometry:t}})}var b3=(e,t,n,r,i,a)=>new Y().makeRotationFromEuler(new mr(r,i,a)).setPosition(e,t,n),x3=b3(16.373,-.041,-62.402,0,.115,0);function S3(e,t,n){if(e.getX(n)<15.2||e.getX(n)>17.6||e.getZ(n)<-63.24||e.getZ(n)>-61.7)return!1;let r=t.array[4*n]<<16|t.array[4*n+1]<<8|t.array[4*n+2];return r===0xd1c5aa||r===0xb8b29d}function C3(e,t){let n=e+.38*t,r=.031*Math.tanh((t+.013*Math.sin(24*e)-.018)*171)-.016*Math.tanh((t+.007*Math.sin(33*e)+.027)*218);return .391+.16*n+.096*Math.cos(n*9+.32)+.033*Math.sin(26*n)+.046*(_y(31*n,13*t)-.5)+.018*(_y(93*n,84*t)-.5)+r}function w3(){let e=[],t=[],n=[],r=[];for(let i of[!1,!0]){let a=x3.clone().multiply(i?b3(.62,.246,-.173,.378,.211,-.226):b3(-.432,.421,0,0,.049,-.085));function o(e,t,n){let r=e/44,o=t/22,s=n/112,c=i?1-r:r,l=Math.min(s,1-s)*.86,u=(1-c)*.94,d=Math.min(o,1-o)*.131,f=(s-.5)*.86,p=_y(f*22,o*3),m=Math.max(0,.016-d)*(.6+.72*p),h=Math.max(0,.053-u)*.72,g=f+(1-2*s)*(h+m+.008*_y(16*r,6*o)+.01*_y(5*r,s*4)),_=.131*o-.048,v=Math.max(0,_y(19*g,8*_)-.46),y=Math.max(0,1-d/.036),b=.005+.052*v+y*(.008+.034*p),x=C3(g,_)+(i?b:-b),S=(i?1.39:-.55)+(i?-1:1)*(m+.74*Math.max(0,.056-l)+.008*p),C=S+(x-S)*c,w=_+(1-2*o)*(.62*Math.max(0,.021-Math.min(u,l))+Math.exp(-25*(1-c))*(.009+.042*v+.008*_y(g*70,r*46)));return new K(i?C-.87:C,w,g).applyMatrix4(a)}function s(i,a,o,s,c=!1){let l=e.length/3;for(let u=0;u<=a;u++)for(let a=0;a<=i;a++){let d=o(a,u);e.push(...d),t.push(d.x+.53*d.z,d.z*.72-d.y);let f=c?.68+.35*_y(d.z*37,d.y*96):.98;if(n.push(.82*f,.77*f,.67*f,1),!a||!u)continue;let p=l+u*(i+1)+a,m=p-1,h=m-i-1,g=h+1;s?r.push(p,g,h,p,h,m):r.push(p,m,h,p,h,g)}}for(let e of[!1,!0])s(112,44,(t,n)=>o(n,e?22:0,t),!e),s(44,22,(t,n)=>o(t,n,e?112:0),!e),s(22,112,(t,n)=>o(e?44:0,t,n),!e,e!==i)}let i=new ho;return i.setAttribute(`position`,new no(e,3)),i.setAttribute(`uv`,new no(t,2)),i.setAttribute(`aTint`,new no(n,4)),i.setIndex(r),i.computeVertexNormals(),{name:`carved`,geometry:i}}var T3=new na(new K(5.37,-.26,-66.61),new K(18.76,2.94,-60.68));function E3(e,t,n){let r=Math.max(Math.abs(e-16.36)-.17,Math.abs(n+62.45)-.42,Math.abs(t-.365)-.105),i=Math.max(Math.abs(e-9.65)-.185,Math.abs(n+62.55)-.32,Math.abs(t-.045)-.073);return Math.max(0,Math.min(1,1-Math.min(r,i)/.103))}function e6(e,t){let n=.092-.076*E3((e.x+t.x)*.5,(e.y+t.y)*.5,(e.z+t.z)*.5);return e.distanceToSquared(t)/(n*n)}function t6(e){let t=e.attributes,n=t.position.array,r=Object.entries(t).map(([e,t])=>{let{array:n,itemSize:r,count:i}=t,a=[];return{name:e,attr:t,d:r,out:a,read:(e,t)=>e<i?n[e*r+t]:a[(e-i)*r+t],integer:!(n instanceof Float32Array)}}),i=new Map,a=[],o=new Map,s=t.position.count;function c(e,t){let n=Math.min(e,t)*4294967296+Math.max(e,t);if(o.has(n))return o.get(n);let a=s++;o.set(n,a),i.set(a,i.get(e).clone().lerp(i.get(t),.5));for(let{name:n,d:i,out:a,read:o,integer:s}of r)if(n===`aLight`&&(o(e,1)>=65280||o(t,1)>=65280)){if(o(e,1)<65280||o(t,1)<65280){a.push(0,0);continue}let n=o(e,0),r=o(t,0);a.push(Math.round(((n&255)+(r&255))*.5)+256*Math.round(((n>>8)+(r>>8))*.5),Math.round((o(e,1)+o(t,1))*.5))}else for(let n=0;n<i;n++){let r=(o(e,n)+o(t,n))*.5;a.push(s?Math.round(r):r)}return a}function l(e,t,n){let r=i.get(e),o=i.get(t),s=i.get(n),u=e6(r,o),d=e6(o,s),f=e6(s,r);if(Math.max(u,d,f)<1){a.push(e,t,n);return}d>u&&d>=f?[e,t,n]=[t,n,e]:f>u&&f>d&&([e,t,n]=[n,e,t]);let p=c(e,t);l(e,p,n),l(p,t,n)}let u=e.index.array,d=new K;for(let e=0;e<u.length;e+=3){let r=u[e],o=u[e+1],s=u[e+2];if(!S3(t.position,t.aTint,r)){if(!T3.containsPoint(d.fromArray(n,3*r))||!T3.containsPoint(d.fromArray(n,3*o))||!T3.containsPoint(d.fromArray(n,3*s)))a.push(r,o,s);else{for(let e of[r,o,s])i.has(e)||i.set(e,new K().fromArray(n,e*3));l(r,o,s)}}}if(s!==t.position.count){for(let{name:t,attr:n,out:i}of r){let r=new n.array.constructor(s*n.itemSize);r.set(n.array),r.set(i,n.array.length),e.setAttribute(t,new wa(r,n.itemSize,n.normalized))}e.setIndex(a)}return i}function n6(e){let t=new Map,n=[],r=new K;for(let{name:i,geometry:a}of e){if(i!==`carved`||(a.boundingSphere||a.computeBoundingSphere(),!T3.intersectsSphere(a.boundingSphere)))continue;let e=t6(a);if(e.size){n.push({geometry:a,points:e});for(let[n,i]of e){let o=i.x+`,`+i.y+`,`+i.z,s=t.get(o);s||(s={p:i,sum:new K,count:0},t.set(o,s)),s.sum.add(r.fromBufferAttribute(a.attributes.normal,n).normalize()),s.count++,e.set(n,s)}}}for(let e of t.values()){let{p:t,sum:n,count:r}=e,i=Math.max(0,Math.min(1,3.7*(1-n.length()/r)));n.normalize();let a=t.x+.61*t.y,o=t.z-.71*t.y,s=_y(46*a,46*o),c=_y(11*t.x-8*t.z,35*t.y+2*t.x),l=Math.max(0,_y(8*a,8*o)-.46)**2,u=E3(t.x,t.y,t.z),d=1-Math.abs(n.y),f=4*d*(1-d),p=Math.max(0,_y(15*a,15*o)*.76+s*.24-.49),m=u*(.18+.82*d)*(.012*s+.017*c+.057*p);if(u>0){let e=_y(16*t.z+2*t.x,6*t.y+3*t.x),n=_y(37*t.z+11*t.y,13*t.x-4*t.y),r=u*(.056*(e-.5)+.021*(n-.5));t.x+=r,t.z+=.43*r,t.y-=u*(.009+.019*f)*Math.max(0,e-.34)}let h=(.004+.008*s+.048*l)*i+m+(.002+.009*c+.025*l)*f+.004*d*s;t.addScaledVector(n,-h),e.round=Math.sqrt(i)*.78,e.tint=Math.max(.54,1-h*9-.12*u*s)}for(let{geometry:e,points:t}of n){let{position:n,normal:i,aTint:a}=e.attributes,o=new Float32Array(n.count*3),s=new K,c=new K,l=e.index.array;for(let e=0;e<l.length;e+=3){let n=t.get(l[e]),r=t.get(l[e+1]),i=t.get(l[e+2]);if(n&&r&&i){s.subVectors(r.p,n.p).cross(c.subVectors(i.p,n.p)).normalize();for(let t=e;t<e+3;t++){let e=l[t]*3;o[e]+=s.x,o[e+1]+=s.y,o[e+2]+=s.z}}}let u=new K;for(let[e,{p:s,sum:c,round:l,tint:d}]of t)n.setXYZ(e,s.x,s.y,s.z),r.fromBufferAttribute(i,e),u.fromArray(o,e*3).normalize(),u.dot(r)>.42&&r.lerp(u,.73),r.lerp(c,l).normalize(),i.setXYZ(e,r.x,r.y,r.z),a.setXYZ(e,a.getX(e)*d,a.getY(e)*d,a.getZ(e)*d);e.computeBoundingSphere()}}function r6({attributes:{position:e,normal:t,uv:n}}){let r=e.count,i=new Uint16Array(6*r),a=[0,0,0],o=[0,1,2],s=1/2048,c=o.map(t=>{let n=1/0,i=-1/0;for(let a=0;a<r;a++)n=Math.min(n,e.getComponent(a,t)),i=Math.max(i,e.getComponent(a,t));return[n,i]});for(;c.some(([e,t])=>(t-e)/s>65534);)s*=2;c.forEach(([e],t)=>{a[t]=Math.floor(e/s)});for(let c=0;c<r;c++){for(let t of o)i[6*c+t]=Math.round(e.getComponent(c,t)/s)-a[t];let[r,l,u]=o.map(e=>t.getComponent(c,e)),d=Math.abs(r)+Math.abs(l)+Math.abs(u),f=r/d,p=l/d;u<0&&([f,p]=[(1-Math.abs(p))*(f<0?-1:1),(1-Math.abs(f))*(p<0?-1:1)]),i[6*c+3]=Math.round(127*f)+127|Math.round(127*p)+127<<8,i[6*c+4]=Math.round(65535*n.getX(c)),i[6*c+5]=Math.round(65535*n.getY(c))}return{vertices:i,step:s,origin:a,frame:Float32Array.from({length:16},(e,t)=>+(t%4==2))}}function i6(e){let{vertices:t,step:n,origin:r,frame:i}=e.userData.vertices?e.userData:r6(e);r.forEach((e,t)=>{i[4*t+3]=e*n}),i[15]=n;let a=new ho,o=new go(t,6);a.setAttribute(`position`,new yo(o,4,0)),a.setAttribute(`normal`,new yo(o,1,3)),a.setAttribute(`uv`,new yo(o,2,4,!0)),a.setAttribute(`aFrame`,new bs(i,16));for(let t of[`aTint`,`aLight`,`aChart`])e.attributes[t]&&a.setAttribute(t,e.attributes[t]);a.setIndex(e.index);let s=new Y().makeTranslation(r[0]*n,r[1]*n,r[2]*n);for(let e of[0,5,10])s.elements[e]=n;return{geometry:a,matrix:s}}var a6=new na,o6=new Y;function s6([e,t,n,r,i]){return new na(new K(e-1.4*n,i,t-1.4*r),new K(e+1.4*n,i,t+1.4*r))}function c6(e,t,n){t.projectionMatrix.copy(e.projectionMatrix),t.position.copy(e.position),t.position.y=2*n-e.position.y,t.rotation.set(-e.rotation.x,e.rotation.y,-e.rotation.z,`YXZ`),t.updateMatrixWorld()}function l6(e,t,n,r){if(e.scissorTest=!1,n.planes[5].intersectsBox(r))return;let{min:i,max:a}=a6.copy(r).applyMatrix4(t),{width:o,height:s}=e,c=2+Math.ceil(.002*Math.max(o,s)),l=Math.max(0,Math.floor((i.x+1)*o*.5)-c),u=Math.max(0,Math.floor((i.y+1)*s*.5)-c),d=Math.min(o,Math.ceil((a.x+1)*o*.5)+c)-l,f=Math.min(s,Math.ceil((a.y+1)*s*.5)+c)-u;d<=0||f<=0||(e.scissor.set(l,u,d,f),e.scissorTest=!0,o6.makeScale(o/d,s/f,1),o6.setPosition((o-2*l)/d-1,(s-2*u)/f-1,0),n.setFromProjectionMatrix(o6.multiply(t)))}var u6=17,d6=64;function f6(e,t){let n=e/16,r=Math.ceil(n/u6),i=new Float32Array(e*u6*4),a=[],s=[];for(let r=0;r<n;r++){let o=Math.min(u6,e-r*16);t(r*16,o,i),o<u6&&i.copyWithin(e*o*4,e*(o-1)*4,e*o*4);for(let t=0;t<n;t++){let n=new Float32Array(1156),o=!0;for(let r=0;r<u6;r++)for(let a=0;a<u6;a++){let s=(r*e+Math.min(e-1,t*16+a))*4,c=(r*u6+a)*4;for(let e=0;e<4;e++)n[c+e]=i[s+e];n[c+3]<1&&(o=!1)}o||(a.push([t,r]),s.push(n))}}let c=1088,l=(r+Math.ceil(a.length/d6))*u6,u=new Uint16Array(c*l*4);for(let[e,[t,n]]of a.entries()){let i=e%d6,a=r+Math.floor(e/d6),o=(n*c+t)*4;u[o]=ba.toHalfFloat(i),u[o+1]=ba.toHalfFloat(a);for(let t=0;t<u6;t++)for(let n=0;n<68;n++)u[((a*u6+t)*c+i*u6)*4+n]=ba.toHalfFloat(s[e][t*u6*4+n])}let d=new ys(u,c,l,T,_);return d.minFilter=d.magFilter=o,d.needsUpdate=!0,d}var p6=`attribute vec4 aTint;
attribute vec2 aLight;
#ifndef USE_INSTANCING
    attribute mat4 aFrame;
    vec3 octahedral(float packed) {
        vec2 e = vec2(mod(packed,256.),floor(packed/256.))/127.-1.;
        vec3 n = vec3(e,1.-abs(e.x)-abs(e.y));
        float fold = max(-n.z,0.);
        n.xy -= fold*vec2(n.x>=0. ? 1. : -1.,n.y>=0. ? 1. : -1.);
        return normalize(n);
    }
#endif
#ifdef WOOL
attribute vec4 aChart;
flat out vec4 clothChart;
#endif
varying vec2 vLight;
varying vec4 vLocalLight;
uniform float uTime;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUv;
varying vec4 vTint;
#if defined(TERRAIN) && defined(USE_INSTANCING)
    uniform vec2 uRepeat;
    uniform vec2 uGridCorner;
    uniform sampler2D uGridUV;
    uniform sampler2D uHeight;
    uniform sampler2D uSoil;
    uniform vec2 uSoilScale;
    varying float vRise;
    varying vec3 vSoil;
    vec4 groundSample(sampler2D grid, vec2 pos, int channel) {
        ivec2 span = textureSize(grid,0)/ivec2(1,2);
        ivec2 p = clamp(ivec2(pos),ivec2(0),span-ivec2(2));
        vec2 f = clamp(pos-vec2(p),0.,1.);
        p.y+=span.y*channel;
        vec4 a = texelFetch(grid,p,0);
        vec4 b = texelFetch(grid,p+ivec2(1),0);
        vec4 c = texelFetch(grid,p+(f.x>f.y ? ivec2(1,0) : ivec2(0,1)),0);
        return a*(1.-max(f.x,f.y))+b*min(f.x,f.y)+c*abs(f.x-f.y);
    }
#endif

void main() {
    #ifdef USE_INSTANCING
        vWorld = position;
        vNormal = normal;
        vUv = uv;
    #else
        // The fourth row holds the model transform, which saves a uniform update per mesh.
        vWorld = position*aFrame[3].w+vec3(aFrame[0].w,aFrame[1].w,aFrame[2].w);
        vNormal = octahedral(normal.x);
        vec4 frame = aFrame[int(mod(floor(aTint.w*255.+.5),4.))];
        vUv = uv*frame.z+frame.xy;
    #endif
    vTint = aTint;
    vLight = aLight;
    #ifdef WOOL
        clothChart = aChart;
    #endif
    vLocalLight = vec4(0.);
    if (aLight.y>=65280.) {
        vec3 rgb = vec3(mod(aLight.x,256.),floor(aLight.x/256.),aLight.y-65280.);
        vLocalLight = vec4((exp2(rgb*(8./255.))-1.)/255.,1.);
        vLight = vec2(0.);
    }
    #if defined(TERRAIN) && defined(USE_INSTANCING)
        vWorld = position + instanceMatrix[3].xyz;
        vec2 cell = (vWorld.xz-uGridCorner)*5.;
        vec4 terrain = groundSample(uGridUV,cell,0);
        vUv = terrain.xy;
        vTint = groundSample(uGridUV,cell,1);
        vWorld.y = terrain.z;
        float close = 1.-smoothstep(5.2,8.5,distance(cameraPosition,vWorld));
        vec2 texel = 1./vec2(textureSize(uSoil,0));
        vec2 st = ((vWorld.xz-uGridCorner)*uSoilScale.x+.5)*texel;
        vec2 ridge = textureLod(uSoil,st,0.).rg;
        vWorld.y += close*(ridge.x*uSoilScale.y-terrain.w);
        float cover = smoothstep(.012,.36,ridge.x);
        if (close>0. && ridge.x>.003) {
            vec2 a = vec2(texel.x,0.), b = vec2(0.,texel.y);
            float dx = textureLod(uSoil,st-a,0.).r-textureLod(uSoil,st+a,0.).r;
            float dz = textureLod(uSoil,st-b,0.).r-textureLod(uSoil,st+b,0.).r;
            vNormal = normalize(vec3(dx,0.,dz)*(.5*uSoilScale.x*uSoilScale.y*close)+vec3(0.,1.,0.));
        }
        float detail = 1.-smoothstep(2.,5.2,distance(cameraPosition,vWorld));
        float sett = textureLod(uHeight,vUv/uRepeat,4.05-.55*detail).r;
        float verge = textureLod(uHeight,vUv/3.63,3.75-.45*detail).g;
        vRise = close * (1.-.74*vTint.g);
        vWorld.y += vRise*(1.-.95*cover)*mix(.031*(verge-.53),.057*(sett-.52),vTint.r);
        vSoil = vec3(cover,ridge.y,max(.0,terrain.z-vWorld.y));
    #endif
    #if defined(FOLIAGE) || defined(HERB)
        float sway = .03;
        #ifdef HERB
            sway = .018;
        #endif
        #ifdef FOLIUM
            sway = .008;
        #endif
        #if defined(USE_INSTANCING) && defined(FOLIUM)
            vWorld = (instanceMatrix*vec4(position,1.)).xyz;
            vNormal = normalize(transpose(inverse(mat3(instanceMatrix)))*normal);
            vTint.rgb *= instanceColor;
            sway = .029;
        #elif defined(USE_INSTANCING)
            vec3 origin = instanceMatrix[3].xyz;
            float height = length(instanceMatrix[0].xyz);
            float extent = min(18.,8.5+height*19.5);
            float scale = 1.-smoothstep(.715*extent,extent,length(cameraPosition-origin));
            vWorld = origin + mat3(instanceMatrix)*position*vec3(1.,scale,1.);
            vNormal = normalize(mat3(instanceMatrix)*normal);
            vTint.rgb *= instanceColor;
            sway = min(.041,height*.065)*scale;
        #endif
        float gust = sin(0.71*uTime + vWorld.x*0.71 + vWorld.z*0.45);
        float wind = 0.57*gust + 0.29*sin(uTime*1.77 + vWorld.z*3.43) +
            0.14*sin(uTime*3.19 + dot(vWorld,vec3(5.3,1.4,1.2)));
        vWorld.xz += vec2(1.,.43) * wind * sway * aTint.w;
    #endif
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld,1.);
}
`,m6=`precision highp sampler3D;
layout(location=1) out vec4 outNormal;
layout(location=2) out vec4 outDiffuse;
layout(location=3) out vec4 outBase;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUv;
varying vec4 vTint;
uniform sampler2D uMap;
uniform sampler2D uNormal;
uniform sampler2D uMoss;
uniform sampler2D uWeather;
uniform sampler2D uErosion;
uniform sampler2D uWear;
uniform sampler2D uProfile;
uniform sampler2D uSecondary;
uniform sampler2D uSecondaryN;
uniform float uReliefDepth;
uniform highp sampler2D uDiffuseAtlas;
// First row of the directional moments, or 0 without them.
uniform float uMomentRow;
uniform vec4 uGroundRect;
varying vec2 vLight;
varying vec4 vLocalLight;
uniform vec3 uAlbedo;
uniform vec2 uRepeat;
uniform vec2 uPbr;
uniform vec3 uMaterial;
uniform float uClip;
#ifdef GLASS
uniform sampler2D uVitreous;
uniform sampler2D uBehindGlass;
uniform sampler2D uDepth;
uniform vec2 uPixel;
#ifdef GLASS
uniform float uFocal;
// Four bilinear taps reconstruct a cubic B-spline contour at magnification.
float paneContour(vec2 uv,vec2 texel) {
    vec2 p=uv/texel-.5;
    vec2 f=fract(p), g=1.-f;
    vec2 a=g*g*g/6., d=f*f*f/6.;
    vec2 b=(4.-6.*f*f+3.*f*f*f)/6.;
    vec2 c=1.-a-b-d;
    vec2 lo=(floor(p)-.5+b/(a+b))*texel;
    vec2 hi=(floor(p)+1.5+d/(c+d))*texel;
    vec2 w=c+d;
    return mix(mix(textureLod(uVitreous,lo,0.).a,textureLod(uVitreous,vec2(hi.x,lo.y),0.).a,w.x),
               mix(textureLod(uVitreous,vec2(lo.x,hi.y),0.).a,textureLod(uVitreous,hi,0.).a,w.x),w.y);
}

float glassCoverage(vec4 pane) {
    return pane.a*smoothstep(.09,.29,max(pane.r,max(pane.g,pane.b)));
}
#endif
#endif
uniform sampler2D uDirt;
uniform sampler2D uDirtN;
uniform sampler2D uEdge;
uniform sampler2D uEdgeN;
uniform sampler2D uHeight;
uniform sampler2D uReflection;
uniform mat4 uMirrorVP;
uniform sampler2D uNave;
uniform mat4 uNaveVP;
uniform float uNaveHeight;
uniform sampler2D uBasin;
uniform mat4 uBasinVP;
uniform vec3 uBasinCenter;
#if defined(TERRAIN) && defined(USE_INSTANCING)
    varying float vRise;
    varying vec3 vSoil;
#endif
#ifdef PAVING
uniform vec4 uPools[POOL_COUNT];
#endif

#if defined(TERRAIN) || defined(PAVING)
float relief(vec2 uv, float lod) {
    return textureLod(uHeight,uv,lod).r;
}

// Traverse the height field in texture space and refine the first crossing.
vec2 displace(vec2 uv,vec3 eye,float dist,float amount) {
    float lod = max(0.,log2(max(length(dFdx(uv)),length(dFdy(uv)))*1570.));
    float extent = (1.-smoothstep(7.,16.,dist))*amount;
    if (extent < .0004 || eye.y <= .0) return uv;
    #ifdef PAVING
        vec2 dir = eye.xz * vec2(1.,-1.);
    #else
        vec2 dir = mat2(.986,.164,.164,-.986)*eye.xz;
    #endif
    vec2 ray = dir*extent/(uRepeat*max(.18,eye.y));
    vec2 stepUV = ray*(1./24.);
    vec2 t = uv+ray*.44;
    float diff = 1.-relief(t,lod);
    for(int i=1;i<=24;i++) {
        float last = diff;
        t -= stepUV;
        diff = 1.-float(i)*(1./24.)-relief(t,lod);
        if(diff<=0.){
            t += stepUV * (-diff/max(.0001,last-diff));
            break;
        }
    }
    return t;
}
#endif

vec3 irradiance(vec3 p, vec3 n) {
    vec3 q = (p-uGridOrigin) / uGridSpan;
    vec3 tc = clamp(q,vec3(.003,.009,.002),vec3(.997,.991,.998));
    vec3 gi = probeIrradiance(uVolume,tc,n);
    float outer = smoothstep(.448,.515,max(max(abs(q.x-.5),abs(q.z-.5)),q.y-.5));
    return mix(gi,vec3(.19,.218,.24)*(.9+.24*n.y),outer);
}
#ifdef WOOL
flat in vec4 clothChart;
vec4 clothLight(vec2 pixel,vec4 bounds) {
    vec2 size=vec2(textureSize(uDiffuseAtlas,0));
    vec2 p=pixel-.5, f=fract(p), g=1.-f;
    vec2 a=g*g*g/6., d=f*f*f/6.;
    vec2 b=(4.-6.*f*f+3.*f*f*f)/6., w=1.-a-b;
    vec2 lo=max(bounds.xy,floor(p)-.5+b/(a+b))/size;
    vec2 hi=min(bounds.zw,floor(p)+1.5+d/w)/size;
    return mix(mix(textureLod(uDiffuseAtlas,lo,0.),
                   textureLod(uDiffuseAtlas,vec2(hi.x,lo.y),0.),w.x),
               mix(textureLod(uDiffuseAtlas,vec2(lo.x,hi.y),0.),
                   textureLod(uDiffuseAtlas,hi,0.),w.x),w.y);
}
#endif
vec4 surfaceIrradiance(vec3 p,vec3 gn,out vec3 moment) {
    moment = vec3(0.);
    vec2 size = vec2(textureSize(uDiffuseAtlas,0));
    vec2 pixel = vLight*(size.x/65536.);
    #ifdef TERRAIN
        pixel = (p.xz+gn.xz*.036)*uGroundRect.xy+uGroundRect.zw;
        // Terrain owns a continuous chart at the origin of the atlas. Outside
        // the village, keep the lighting of its perimeter, never an adjacent wall.
        pixel = clamp(pixel,vec2(.5),uGroundRect.xy*vec2(64.,120.)+.5);
    #endif
    if (pixel.x>0. && gl_FrontFacing) {
        #ifdef WOOL
            vec4 bounds = clothChart*(size.x/65536.);
            vec4 encoded = clothLight(pixel,bounds);
        #else
            vec4 encoded = textureLod(uDiffuseAtlas,pixel/size,0.);
        #endif
        // Floor charts belong to the upper face, never the underside of a gallery.
        if (encoded.a>.97 || (encoded.a>.9 && gn.y>.48)) {
            if (uMomentRow>0.) {
                // Moments have half the vertical resolution. Do not filter across their first row.
                pixel.y = uMomentRow+max(.5,.5*pixel.y);
                #ifdef WOOL
                bounds.yw = uMomentRow+max(vec2(.5),.5*bounds.yw);
                moment = clothLight(pixel,bounds).rgb*2.125-1.;
                #else
                moment = textureLod(uDiffuseAtlas,pixel/size,0.).rgb*2.125-1.;
                #endif
            }
            return vec4((exp2(encoded.rgb*8.)-1.)/255.,1.);
        }
    }
    if (gl_FrontFacing && vLocalLight.w>.999) return vec4(vLocalLight.rgb,.88);
    vec3 ambient = irradiance(p+gn*.267,gn);
    if (!gl_FrontFacing) return vec4(ambient,0.);
    return vec4(vLocalLight.rgb+(1.-vLocalLight.w)*ambient,.88*vLocalLight.w);
}
mat3 basis(vec3 n, vec3 p, vec2 uv) {
    vec3 x = dFdx(p), y = dFdy(p);
    vec2 a = dFdx(uv), b = dFdy(uv);
    vec3 nx = cross(n,x), yn = cross(y,n);
    vec3 t = yn*a.x + nx*b.x, s = yn*a.y + nx*b.y;
    float scale = inversesqrt(max(1.e-18,max(dot(t,t),dot(s,s))));
    return mat3(t*scale,s*scale,n);
}

#if defined(CLAY) || defined(FERROUS) || defined(MASONRY) || defined(TIMBER)
// Relative area change of a normal offset gives signed curvature in m^-1,
// independent of pixel footprint and foreshortening.
float curvature(vec3 p, vec3 n) {
    vec3 x = dFdx(p), y = dFdy(p), area = cross(x,y);
    vec3 change = cross(dFdx(n),y)+cross(x,dFdy(n));
    return dot(change,area)/max(1.e-18,dot(area,area));
}
#endif

#if defined(PLASTER) || defined(BLOCKS) || defined(TIMBER)
float surfaceHeight(vec2 t, float lod) {
    return textureLod(uProfile,t,lod).r;
}

vec2 carvedSurface(vec2 uv, mat3 tbn, vec3 eye, float distanceToEye, float lod) {
    vec3 direction = transpose(tbn)*eye;
    float scale = uReliefDepth*(1.-smoothstep(4.,10.,distanceToEye));
    if (scale<.0001) return uv;
    vec2 travel = direction.xy * scale / (uRepeat * max(.24,direction.z));
    vec2 q = uv + .45*travel;
    float dz = 1.-surfaceHeight(q,lod);
    for (int i=1;i<=13;i++) {
        float prev = dz;
        q -= travel/13.;
        dz = 1.-float(i)/13.-surfaceHeight(q,lod);
        if (dz < 0.) {
            q -= travel/13.*(dz/max(.0001,prev-dz));
            break;
        }
    }
    return q;
}
#endif

vec3 lighting(vec3 albedo, float rough, vec2 finish, vec3 n, vec3 gn, vec3 eye, vec3 gi,
              vec3 visibility) {
    vec3 h = normalize(eye+uSun);
    float ndv = max(.001,dot(n,eye)), ndl = max(.0001,dot(n,uSun));
    float ndh = sat(dot(n,h)), vdh = sat(dot(eye,h));
    float a = rough*rough, a2 = a*a;
    float d = ndh*ndh*(a2-1.) + 1.;
    float D = a2 / max(.000001,d*d);
    float G = .5 / max(.0001,ndl*sqrt(ndv*ndv*(1.-a2)+a2) + ndv*sqrt(ndl*ndl*(1.-a2)+a2));
    Response r = materialResponse(albedo,rough,finish,ndv);
    vec3 F = r.f0 + (1.-r.f0)*fifth(1.-vdh);
    vec4 incident = textureLod(uResponse,vec2(ndl,rough),0.);
    vec3 spec = D*G*F+r.multiple*((1.-incident.x)/max(.0001,1.-r.mean));
    vec3 diffuse = r.diffuse*(1.-mix(incident.y,incident.x,finish.y))/(1.-mix(incident.w,incident.z,finish.y));
    float horizon = smoothstep(-.03,.13,dot(gn,uSun));
    vec3 direct = (diffuse+spec) * sunColor * ndl * visibility * horizon;
    return direct+gi*indirectResponse(r);
}

#if defined(DISTANT) || defined(HILLSIDE)
float woodlandSun(vec3 p) {
    vec3 q=projectValley(p);
    float pixel=1./float(textureSize(uWoodsShadow,0).x);
    vec2 h=vec2(.81,.31)*pixel;
    return .25*(textureLod(uWoodsShadow,q+vec3(h,0.),0.)+
                textureLod(uWoodsShadow,q-vec3(h,0.),0.)+
                textureLod(uWoodsShadow,q+vec3(-h.y,h.x,0.),0.)+
                textureLod(uWoodsShadow,q-vec3(-h.y,h.x,0.),0.));
}
#endif

#if defined(WATER) || defined(CARVED)
uniform vec2 uFountain;
#endif
#ifdef WATER
uniform vec4 uRings[6];

vec2 rippleSlope(vec2 p,float footprint) {
    vec2 slope=vec2(0.);
    for(int i=0;i<6;i++) {
        vec4 ring=uRings[i];
        float age=uTime-ring.z;
        if(age<0. || age>3.6) continue;
        float size = smoothstep(.13,.95,ring.w);
        float life = mix(2.3,3.6,size);
        if(age>=life) continue;
        vec2 offset=p-ring.xy;
        float r=length(offset);
        float front=r-mix(.29,.46,size)*age;
        float width=mix(.055,.12,size)+.062*age;
        float envelope=exp(-front*front/(width*width)-.78*age)*(1.-smoothstep(.62,1.,age/life));
        float phase=front*mix(105.,59.,size)/(1.+.14*age);
        slope+=offset/max(.018,r)*sin(phase)*envelope*ring.w;
    }
    return slope*.066*(1.-smoothstep(.012,.046,footprint));
}

// Integrate only visible reflections, sharing the primary scattering model.
vec3 reflectedLight(vec4 mirrorSample, vec3 p, vec3 dir) {
    float distanceInAir = mirrorSample.a;
    int count = min(16,1+int(distanceInAir*1.5));
    float span = distanceInAir/float(count);
    vec4 column = vec4(0.);
    for (int i=0;i<count;i++) {
        float start = float(i)*span;
        vec3 centre = p+dir*(start+.5*span);
        column += (1.-column.a)*airCell(gl_FragCoord.xy,centre,dir,start,span,5);
    }
    return column.rgb+(1.-column.a)*mirrorSample.rgb;
}
#endif

void main() {
    outNormal = vec4(0.);
    outDiffuse = vec4(0.);
    outBase = vec4(0.);
    vec3 p = vWorld;
    vec3 eye = normalize(cameraPosition-p);
    vec3 gn = normalize(vNormal);
    if (!gl_FrontFacing) gn = -gn;
    float dist = length(cameraPosition - p);
    vec3 result;
    float opacity = 1.;
    #ifdef FOLIAGE
        vec4 cutout = texture(uMap,vUv);
        float seed = fract(interleave(gl_FragCoord.xy)+uFrame*.618034);
        float threshold = mix(.46,.235,smoothstep(6.,42.,dist))+.46*(seed-.5);
        #ifdef GRASS
            threshold += (vUv.y > .5 ? .43 : .03)*(1.-smoothstep(7.,19.,dist));
        #endif
        #ifdef CANOPY
            vec2 edge = abs(fract(vUv*2.)-.5);
            threshold += smoothstep(.451,.499,max(edge.x,edge.y));
            vec3 plane = normalize(cross(dFdx(p),dFdy(p)));
            float facing = abs(dot(eye,plane));
            #ifdef DISTANT
                threshold += 1.-smoothstep(.025,.27,vTint.a);
                // Keep contiguous crown panels from disappearing one facet at a time.
                threshold += 1.-smoothstep(.25,.63,facing);
            #else
                threshold += (1.-smoothstep(.12,.44,facing))*smoothstep(7.,19.,dist);
            #endif
        #endif
        if (cutout.a < threshold || p.y < uClip) discard;
        vec3 n = normalize(vNormal);
        vec3 albedo = mix(cutout.rgb,vec3(lum(cutout.rgb)),.16)*vTint.rgb;
        #ifdef DISTANT
            // Remove broad photographic shading while keeping the local
            // contrast of twigs and individual leaves at the crown surface.
            vec4 local = textureLod(uMap,vUv,5.);
            float broad = mix(.375,lum(local.rgb),smoothstep(.09,.72,local.a));
            albedo *= pow(.375/clamp(broad,.215,.64),.72);
            albedo = pow(max(vec3(0.),albedo),vec3(2.2));
            float opening = smoothstep(.11,.94,vTint.a);
            float light = woodlandSun(p);
            float sun = max(0.,dot(n,uSun));
            float back = sat(-dot(eye,uSun));
            float leaf = .17+.68*sun+.27*back*back;
            vec3 sky = vec3(.258,.295,.327)*(.54+.46*opening)*(.88+.27*n.y);
            result = albedo*(sky+sunColor*light*leaf);
        #else
        #ifdef CANOPY
            albedo *= vec3(.93,.926,.95);
        #endif
        albedo = pow(max(vec3(0.),albedo),vec3(2.2));
        vec3 gi = irradiance(p+n*.14,n*.77+vec3(0.,.21,0.));
        vec3 light = sunVisibility(p, n*sign(dot(n,uSun)));
        float transmission = max(.0,dot(-n,uSun)) * .64;
        float leafLight = max(.0,dot(n,uSun))+.12+transmission;
        float base = mix(.51,1.,sqrt(vTint.a));
        #ifdef FOLIUM
            if (vUv.y<.362) base = .96;
        #endif
        result = albedo*(gi+sunColor*light*leafLight)*base;
        result += vec3(.02,.023,.008) * pow(max(0.,-dot(eye,uSun)),6.) * light;
        #endif
    #elif defined(HERB)
        if (p.y < uClip) discard;
        vec2 st = vUv/uRepeat;
        vec3 pores = texture(uMap,st).rgb;
        float detail = lum(pores)-.5;
        vec3 n = gn;
        vec2 small = (texture(uNormal,st).rg*2.-1.)*uPbr.x;
        n = normalize(basis(gn,p,st)*vec3(small,1.));
        vec3 gi = irradiance(p+gn*.078,normalize(n+vec3(0.,.18,0.)));
        vec3 sun = sunVisibility(p,gn*sign(dot(gn,uSun)));
        vec3 leaf = pow(vTint.rgb,vec3(2.2))*(1.+detail*.43);
        #ifdef PETAL
            float wrap = .66;
        #else
            float wrap = .46;
        #endif
        float nl = dot(n,uSun);
        float through = wrap*sat(-nl)+.27*pow(sat(-dot(eye,uSun)),9.);
        result = leaf * ((.64+.36*vTint.a)*gi + sun*sunColor*(sat(nl)+through));
        result += sun*sunColor*.027*pow(sat(dot(n,normalize(uSun+eye))),48.);
    #elif defined(WATER)
        outNormal = vec4(.5,.5,.5,1.);
        vec3 detritus = texture(uErosion,p.xz*.56).rgb;
        float rim = texture(uWeather,.63*p.xz).b;
        bool basin = p.y>.45;
        bool nave = abs(p.y-uNaveHeight)<.001;
        float level = basin ? 1. : vTint.w - .135 + (rim-.5)*.36 + (detritus.g-.47)*.31;
        vec2 dx=dFdx(p.xz), dz=dFdy(p.xz);
        float footprint=max(length(dx),length(dz));
        float shore=level-.012;
        if(basin) {
            vec2 local=p.xz-uFountain;
            float radius=length(local);
            vec2 axis=local/max(radius,.001);
            float foot=.491*pow(max(.5,dot(axis*axis,axis*axis)),-.139);
            shore=p.y>1.5 ? .494-radius : min(1.495-radius,radius-foot);
            shore+=(rim-.5)*.014;
        }
        // Convert the irregular shoreline gradient to a slope in world metres.
        vec2 grad=dFdx(shore)*vec2(dz.y,-dz.x)+dFdy(shore)*vec2(-dx.y,dx.x);
        float det=dx.x*dz.y-dx.y*dz.x;
        grad*=sign(det)/max(abs(det),1e-10);
        float distanceToEdge=abs(shore)/max(.35,length(grad));
        float band=basin ? .009 : .005;
        float lip=exp(-distanceToEdge/(band+.32*footprint))*band/(band+.55*footprint);
        float coverage=smoothstep(.012,.012+clamp(fwidth(level),.025,.10),level);
        if(level<.012) discard;
        vec2 wave = texture(uWeather,p.xz*vec2(.17,.62)+uTime*.0014).rg-.5;
        wave += .16*(texture(uWeather,p.zx*.9 - uTime*.002).rg-.5);
        vec2 slope=wave*vec2(.024,.021)+.21*lip*grad/max(.35,length(grad));
        if (!basin || abs(p.y-.525)<.001)
            slope+=rippleSlope(p.xz,footprint)*(1.-lip);
        vec3 n = normalize(vec3(slope.x,1.,slope.y));
        vec4 clip = (basin ? uBasinVP : nave ? uNaveVP : uMirrorVP)*vec4(p,1.);
        vec2 st = clip.xy/clip.w*.5+.5;
        st = clamp(st+slope*(basin ? .51 : .12),vec2(.003),vec2(.997));
        vec4 mirrorSample = basin ? textureLod(uBasin,st,0.) :
                            nave ? textureLod(uNave,st,0.) : textureLod(uReflection,st,0.);
        vec3 reflected;
        if (basin && (distance(uBasinCenter,p)>2. || abs(p.y-uBasinCenter.y)>.01))
            reflected = skyLight(reflect(-eye,n));
        else
            reflected = reflectedLight(mirrorSample,p,vec3(-eye.x,eye.y,-eye.z));
        float facing = sat(dot(n,eye));
        float F = .024 + .976*pow(1.-facing,5.);
        vec3 gi = irradiance(p+vec3(0.,.25,0.),n);
        vec3 lit = sunVisibility(p,vec3(0.,1.,0.));
        vec3 sediment = (gi+sunColor*lit*uSun.y)*vec3(.038,.031,.018)*vTint.rgb*(.55+.82*detritus.g);
        vec3 H = normalize(uSun+eye);
        result = mix(sediment,reflected,.071+.91*F) + lit*sunColor*pow(sat(dot(n,H)),3600.)*1.85;
        opacity = basin ? .95 : coverage*min(1.,.56+F*.67+.09*wave.g+.18*lip);
    #elif defined(GLASS)
        if (p.y < uClip) discard;
        // The composited air target has no depth attachment.
        if (uClip<0. && gl_FragCoord.z>texelFetch(uDepth,ivec2(gl_FragCoord.xy),0).r) discard;
        vec3 stained = pow(vTint.rgb,vec3(2.16));
        vec3 reflection = skyLight(reflect(-eye,gn));
        float f = .045+.7*pow(1.-sat(dot(eye,gn)),5.);
        float outside = sat(lum(irradiance(p+gn*.5,gn))*4.);
        if(vTint.r==0.) {
            vec4 pane = texture(uVitreous,vUv);
            vec2 texel=1./vec2(textureSize(uVitreous,0));
            vec2 du=vec2(texel.x,0.), dv=vec2(0.,texel.y);
            vec2 rim=vec2(glassCoverage(texture(uVitreous,vUv-du))-glassCoverage(texture(uVitreous,vUv+du)),
                          glassCoverage(texture(uVitreous,vUv-dv))-glassCoverage(texture(uVitreous,vUv+dv)));
            mat3 frame=basis(gn,p,vUv);
            vec2 warp = texture(uNormal,vUv*5.3).rg-.5;
            vec2 fine = texture(uNormal,vUv*26.).rg-.5;
            float ripple = texture(uMap,vUv*8.).g;
            float closeUp=1.-smoothstep(.65,1.4,max(fwidth(vUv).x,fwidth(vUv).y)/texel.x);
            float contour=pane.a;
            if (closeUp>0.) contour=mix(contour,paneContour(vUv,texel),closeUp);
            float aa=clamp(.62*fwidth(contour),.008,.5);
            float coverage=smoothstep(.5-aa,.5+aa,contour);
            if (coverage<=0.) discard;
            float lead = 1.-smoothstep(.09,.29,max(pane.r,max(pane.g,pane.b)));
            float clarity = smoothstep(.25,.86,lum(pane.rgb));
            float edge = sat(length(rim));
            vec3 paneNormal = normalize(frame*vec3(.54*warp+.16*fine+.27*rim,1.));
            vec3 backNormal = normalize(frame*vec3(.47*warp+.13*fine+.21*rim,1.));
            // Trace a thin, uneven sheet. A parallel pair of faces only offsets the ray.
            vec3 inside = refract(-eye,paneNormal,1./1.51);
            float pathScale = 1./max(.55,-dot(inside,gn));
            float thickness = (1.16-.51*clarity)*(.74+.54*ripple)*pathScale*(1.+.24*edge);
            vec3 outgoing = refract(inside,backNormal,1.51);
            bool trapped = dot(outgoing,outgoing)<.5;
            if (trapped) outgoing=-eye;
            vec3 behind = skyLight(outgoing);
            if (uClip<0.) {
                vec2 screen = gl_FragCoord.xy*uPixel;
                vec3 axis = mat3(viewMatrix)*(-eye);
                vec3 deviation = mat3(viewMatrix)*(outgoing+eye+inside*(.006*thickness/dist));
                vec2 shift = (deviation.xy-axis.xy*deviation.z/axis.z)/max(.3,-axis.z);
                vec2 refracted = screen + uPixel*uFocal*shift*min(1.,.014/max(.0001,length(shift)));
                if (any(greaterThan(abs(refracted-.5),vec2(.499))) || textureLod(uDepth,refracted,0.).r<gl_FragCoord.z)
                    refracted=screen;
                behind = textureLod(uBehindGlass,refracted,0.).rgb;
            }
            vec3 filterColor = pow(max(pane.rgb,vec3(.018)),vec3(1.44*thickness));
            vec3 solar = projectSun(p+uSun*.013);
            float facing = sat(dot(-gn,uSun))*textureGrad(uShadow,solar,vec2(0.),vec2(0.));
            float forward = pow(sat(dot(-eye,uSun)),12.);
            float backlight = smoothstep(.025,.58,lum(behind));
            vec3 scatter = skyLight(-eye)*(.09+backlight*(.32+.38*facing));
            // Light scattered by sunlit inclusions survives against dark trees.
            float inclusions = .64+.75*ripple+min(.52,2.*length(warp));
            scatter += sunColor*facing*inclusions*(.21+.16*backlight+1.08*forward);
            float fresnel = trapped ? 1. : .042+.86*fifth(1.-sat(dot(paneNormal,eye)));
            fresnel = mix(fresnel,1.,.13*edge);
            vec3 reflected = skyLight(reflect(-eye,paneNormal))*(.19+.81*outside);
            result = mix(filterColor*(behind+scatter),reflected,fresnel);
            result = mix(result,vec3(.012,.011,.015)*(.4+outside+ripple),lead);
            opacity = coverage*mix(.956-.26*clarity,1.,lead);
        } else {
            result = mix(stained*.032,reflection,f*outside);
            opacity = .26+.3*f;
        }
    #else
        if (p.y < uClip) discard;
        vec2 uv = vUv/uRepeat;
        mat3 frame = basis(gn,p,uv);
        vec3 micro;
        vec3 base;
        float wet = 0.;
        float age = 1.;
        float selfShadow = 1.;
        float porosity = uMaterial.y;
        float metal = uMaterial.x;
        float dielectric = .04;
        vec3 moment;
        vec4 field = surfaceIrradiance(p,gn,moment);
        float mapped = field.a;
        vec3 gi = field.rgb;
        gi *= mix(.34+.66*pow(vTint.a,1.23),1.,mapped);
        vec2 weatherUv = (p.xz+vec2(0.6,1.)*p.y)*.085;
        #ifdef TERRAIN
            // Reuse the erosion field at a larger scale to stay within 16 texture units.
            vec3 macro = textureLod(uErosion,weatherUv*.71+.237,3.5).rgb;
        #else
            vec3 macro = texture(uWeather,weatherUv).rgb;
        #endif
        float damp = 0.;
        #ifdef TERRAIN
            vec2 dx = dFdx(uv), dy = dFdy(uv);
            float high = 0.;
            #ifdef USE_INSTANCING
                high = vRise;
            #endif
            uv = displace(uv,eye,dist,(.053-.037*high)*vTint.r);
            float rise = textureGrad(uHeight,uv,dx,dy).r;
            if (dist < 10. && vTint.r>.04) {
                vec2 stepSun = mat2(.986,.164,.164,-.986)*uSun.xz*.012/uRepeat;
                float horizon = 0.;
                for(int i=1;i<=5;i++){
                    vec2 q = uv + stepSun * float(i);
                    float blocker = textureGrad(uHeight,q,dx,dy).r - rise;
                    horizon = max(horizon,blocker-.132*float(i));
                }
                selfShadow -= smoothstep(.035,.195,horizon)*.83*vTint.r*(1.-smoothstep(6.,10.,dist));
            }
            vec2 borderUV = vUv/3.63;
            vec2 dirtUV = vUv/2.68;
            float height2 = texture(uHeight,borderUV).g;
            vec3 flecks = texture(uErosion,vUv*.382).rgb;
            float drift = texture(uErosion,vUv*.153+.731).g;
            float road = vTint.r + (macro.x-.5)*.91 + (rise-.51)*1.16 + (drift-.5)*.57;
            float stone = smoothstep(.39,.745,road)*smoothstep(0.,.26,vTint.r);
            float edge = smoothstep(.15,.81,vTint.b+macro.r*.62-height2*.76);
            vec4 settMap = textureGrad(uMap,uv,dx,dy);
            vec4 edgeMap = texture(uEdge,borderUV);
            vec4 dirtMap = texture(uDirt,dirtUV);
            vec3 setts = settMap.rgb * vec3(.895,.851,.758);
            vec3 stones = edgeMap.rgb * vec3(.754,.698,.569);
            vec3 mud = dirtMap.rgb * vec3(.543,.51,.33);
            vec3 edgeNorm = vec3(texture(uEdgeN,borderUV).rg,edgeMap.a);
            vec3 dirtNorm = vec3(texture(uDirtN,dirtUV).rg,dirtMap.a);
            vec3 settNorm = vec3(textureGrad(uNormal,uv,dx,dy).rg,settMap.a);
            float collapse = .791-rise+(drift-.45)*.75+flecks.b*.21;
            float earth = smoothstep(.09,.9,edge*.74+(macro.g-.4)*.57+collapse*.43);
            float silt = smoothstep(.493,.746,collapse+.4*(macro.z-.5));
            float crevice = (1.-smoothstep(.236,.475,rise+.23*(flecks.r-.51)))*vTint.r;
            stone *= 1.-max(silt*.91,crevice*.85);
            micro = mix(mix(edgeNorm,dirtNorm,earth),settNorm,stone);
            base = mix(mix(stones,mud,earth),setts,stone);
            float undergrowth = smoothstep(.56,.806,macro.y*.59+edge*.49+
                (flecks.b-.43)*.46 + silt*.33 + (1.-stone)*.133);
            vec3 moss = texture(uMoss,p.xz*.85).rgb*vec3(.442,.506,.19);
            float colony = sat(undergrowth*.78+crevice*.52);
            base = mix(base,moss,colony);
            micro.b = mix(micro.b,.91,colony);
            age = .745+.38*macro.b+.285*(flecks.g-.5)+.32*(rise-.56)*stone-.134*crevice;
            wet = smoothstep(.0,.72,vTint.g*1.32-.23 + (macro.r-.48)*.81+(.66-rise)*.59);
            wet = max(wet,smoothstep(.535,.79,macro.r*.76+drift*.24+.13*crevice)*.79);
            // Moisture wicks farther through mortar than across the crowns of setts.
            float wick = vTint.g+.16*crevice+.23*(flecks.g-.5)+.27*(drift-.5);
            float fringe = smoothstep(.17,.55,wick)*(1.-smoothstep(.68,.96,vTint.g));
            wet = mix(wet,1.,.38*fringe);
            age *= 1.-.052*fringe;
            dielectric = mix(.026,.038,stone);
            #ifdef USE_INSTANCING
                float bank = smoothstep(.08,.94,vSoil.x+.47*(flecks.b-.5)+.33*(drift-.5));
                float mossy = smoothstep(.24,.84,vSoil.y+.65*(flecks.g-.5)+.44*(height2-.5));
                vec3 deposit = mix(mud*vec3(1.32,1.19,1.3),moss*1.14,mossy);
                base = mix(base,deposit,bank);
                micro = mix(micro,dirtNorm,bank*.79);
                wet = mix(wet,.21+.24*mossy,bank);
                age = mix(age,.94+.41*(flecks.r-.42),bank);
            #endif
        #elif defined(PAVING)
            vec2 dx = dFdx(uv), dy = dFdy(uv);
            uv = displace(uv,eye,dist,.023);
            float ridge = textureGrad(uHeight,uv,dx,dy).r;
            vec4 raw = textureGrad(uMap,uv,dx,dy);
            micro = vec3(textureGrad(uNormal,uv,dx,dy).rg,raw.a);
            base = raw.rgb*(2.*uAlbedo)*vTint.rgb;
            vec3 crust = texture(uErosion,p.xz*.403).rgb;
            float pool = 0.;
            for (int i=0;i<POOL_COUNT;i++) {
                vec4 q = uPools[i];
                pool = max(pool,1.61-length((p.xz-q.xy)*q.zw));
            }
            damp = .59-ridge+.52*macro.r+.6*(crust.r-.5)+pool;
            float joint = 1.-smoothstep(.238,.452,ridge+.16*(crust.b-.5));
            float broken = smoothstep(.36,.75,damp+.77*(macro.g-.5));
            vec3 soil = texture(uDirt,p.xz*.44).rgb*vec3(.569,.428,.294);
            float growth = smoothstep(.49,.8,.38*crust.g+.28*macro.g+.29*joint+.14*broken);
            vec3 moss = texture(uMoss,p.xz*.91).rgb*vec3(.464,.523,.201);
            base = mix(base,soil,.54*broken+.28*joint);
            base = mix(base,moss,.84*growth);
            micro.b = mix(micro.b,.94,growth);
            age = .73+.3*macro.g+.21*crust.g+.34*(ridge-.54)-.06*joint;
            wet = smoothstep(.342,.94,damp+.26*(crust.b-.5))*(1.-.37*growth);
            float fringe = smoothstep(.2,.59,pool+.19*joint+.38*(crust.g-.5))*(1.-smoothstep(.72,1.,pool));
            wet = mix(wet,1.,.33*fringe);
            age *= 1.-.045*fringe;
            dielectric = mix(.036,.026,growth);
        #elif defined(VAULT)
            // Follow the springing of each course. Wall runoff collapses into
            // diagonal bands when projected onto a nearly horizontal ceiling.
            vec2 bed = uv + .012*(texture(uWeather,vUv*.073).rg-.5);
            vec4 ashlar = texture(uMap,bed);
            micro = vec3(texture(uNormal,bed).rg,ashlar.a);
            vec3 lime = texture(uSecondary,vUv*.27).rgb;
            vec3 salt = texture(uWear,vUv*vec2(.162,.117)).rgb;
            float worn = smoothstep(.46,.77,.67*macro.g+.33*salt.g);
            base = mix(ashlar.rgb,lime,.092+.22*worn)*(2.*uAlbedo)*vTint.rgb;
            age = .986+.105*(macro.r-.5)+.136*(salt.r-.5);
        #elif defined(TEXTILE)
            // The scan already contains both yarn directions. Distort its metre
            // grid gently to follow slack fibres and let mipmaps filter the weave.
            vec3 dye = texture(uWeather,vUv*vec2(.53,.67)+weatherUv).rgb;
            vec3 fleck = texture(uErosion,vUv*2.17).rgb;
            float linen = uMaterial.z;
            vec2 weave = uv + (dye.gb-.5)*mix(.041,.017,linen);
            #ifdef WOOL
                weave *= 1.55;
            #endif
            vec4 thread = texture(uMap,weave);
            vec3 raw = thread.rgb;
            micro = vec3(texture(uNormal,weave).rg,thread.a);
            #ifdef WOOL
                raw = mix(vec3(.49),raw,.68);
                micro.rg = mix(vec2(.5),micro.rg,.74);
            #endif
            float dust = smoothstep(.46,.74,.65*dye.r+.35*fleck.g+.08*(1.-gn.y));
            base = (.5+(raw-.49)*mix(1.73,1.33,linen))*(2.*uAlbedo)*vTint.rgb;
            base *= mix(vec3(1.),vec3(.71,.655,.563),dust*(.61+.33*linen));
            age = 1.01+.22*(dye.g-.5)+.26*(fleck.b-.5);
            micro.b += .044*dust;
            dielectric = .022+.005*linen;
        #elif defined(FERROUS)
            // The broad faces and rolled edges share a narrow perimeter
            // chart. Project oxide in metres to keep pits round along both.
            vec3 w = gn*gn;
            w *= w;
            w /= dot(w,vec3(1.));
            vec3 q = p/uRepeat.x;
            vec3 raw = texture(uMap,q.zy).rgb*w.x + texture(uMap,q.xz).rgb*w.y + texture(uMap,q.xy).rgb*w.z;
            micro = vec3(texture(uNormal,uv).rg,texture(uMap,uv).a);
            vec3 pitting = texture(uErosion,(p.xz+vec2(.63,.84)*p.y)*3.2).rgb;
            vec2 scale = texture(uWear,(p.xy+vec2(-.71,.78)*p.z)*2.71+.27).rb;
            float steel = smoothstep(.45,.91,metal);
            float edge = smoothstep(8.,65.,curvature(p,gn));
            float rub = sat(.45*steel*max(0.,gn.y)+.54*edge+.41*(scale.x-.34));
            // Oxide is warm in the source scan, but the packed roughness
            // is lowest there. Separate the porous scale from the conductor.
            float rust = smoothstep(.01,.19,raw.r-raw.b+.31*(pitting.g-.5)+
                .19*(scale.x-.47)+.1*(macro.g-.51)+.041-.042*steel-.074*rub);
            float dark = smoothstep(.38,.7,.59*scale.x+.41*pitting.r-.18*rub);
            vec3 alloy = uAlbedo*mix(vec3(lum(vTint.rgb)),vec3(1.),.53+.26*steel);
            alloy *= (.81-.237*steel+.69*(lum(raw)-.48)+.126*rub-.19*dark)*vec3(.947,1.,1.039);
            alloy += .057*edge;
            vec3 oxide = mix(vec3(.153,.111,.086),vec3(.362,.246,.173),sat(1.41*scale.y-.15+.55*(pitting.r-.5)));
            base = mix(alloy,oxide,rust);
            metal = mix(metal,.97,.29+.66*rub)*(1.-rust);
            micro.rg += (texture(uNormal,uv*4.82+.41).rg-.5)*(.56+1.46*rust);
            micro.b = mix(.585-.119*steel-.187*rub+.12*dark+.67*(micro.b-.78),.718+.21*pitting.b,rust);
            dielectric = .032;
        #elif defined(CLAY)
            vec4 clay = texture(uMap,uv);
            micro = vec3(texture(uNormal,uv).rg,clay.a);
            vec3 slip = texture(uErosion,vUv*2.81+weatherUv).rgb;
            // Only curved, wheel-thrown ware has a burnished ribbed face.
            float turned = smoothstep(2.,9.,abs(curvature(p,gn)));
            float polish = turned*smoothstep(.24,.68,.59*clay.g+.41*slip.g);
            float ring = vUv.y*106.+slip.r*.22+.38*sin(vUv.y*89.);
            float rib = sin(2.*PI*ring)*turned*(1.-smoothstep(.23,.52,fwidth(ring)));
            float pigment = .99+(lum(clay.rgb)-.5)*mix(1.03,.59,turned)+.22*(slip.r-.5)+.022*rib;
            base = uAlbedo*vTint.rgb*pigment;
            base = mix(base,vec3(lum(base)),.18+.16*slip.b);
            micro.g += .031*rib;
            micro.b -= .317*polish;
            dielectric = .032+.012*polish;
        #elif defined(MOSS)
            vec4 raw = texture(uMap,uv);
            vec3 turf = texture(uErosion,vUv*4.86+weatherUv).rgb;
            micro = vec3(texture(uNormal,uv).rg,raw.a);
            vec2 tips = texture(uNormal,uv*3.49+.13).rg-.52;
            float crown = smoothstep(.28,.7,.5*raw.g+.29*turf.g+.21*macro.b+.083*gn.y);
            float seep = smoothstep(.46,.74,macro.g*.52+turf.r*.28+.2*(1.-crown)+.1*(1.-gn.y));
            base = (.281+1.51*lum(raw.rgb))*uAlbedo*vTint.rgb;
            base *= mix(vec3(.48,.61,.56),vec3(1.25,1.103,.631),crown);
            age = 1.+.41*(turf.b-.5);
            micro.rg += .76*tips-.02;
            dielectric = .022;
            wet = .1+.43*seep+.17*smoothstep(.021,.08,vTint.g-vTint.r);
        #else
            vec2 dx = dFdx(uv), dy = dFdy(uv);
            #if defined(PLASTER) || defined(BLOCKS) || defined(TIMBER)
                float lod = max(0.,log2(max(length(dx),length(dy))*925.));
                uv = carvedSurface(uv,frame,eye,dist,lod);
            #endif
            vec4 surface = textureGrad(uMap,uv,dx,dy);
            vec3 raw = surface.rgb;
            micro = vec3(textureGrad(uNormal,uv,dx,dy).rg,surface.a);
            base = raw*(2.*uAlbedo)*vTint.rgb;
            // Blend gravity-aligned streaks on the two vertical planes. A
            // tabletop has no vertical span, so use its own surface chart.
            vec3 dirt = texture(uWeather,vUv*.289+.113).rgb;
            vec2 dripX = texture(uWeather,p.zy*vec2(.61,.046)-.34).gb;
            vec2 dripZ = texture(uWeather,p.xy*vec2(.61,.046)-.34).gb;
            vec2 runoff = mat3x2(dripX,dirt.gb,dripZ)*(gn*gn);
            vec3 grain = textureGrad(uErosion,uv*.81,dx*.81,dy*.81).rgb;
            float cavity = sat(.6-lum(gi)*1.75);
            damp = porosity*sat((.48-p.y)*1.56 + (dirt.r-.49)*1.51 + .23*cavity+
                (grain.r-.5)*.56 + (1.-vTint.a)*.4);
            float stain = smoothstep(.48,.76,dirt.r*.56+runoff.x*.44+(grain.r-.5)*.47);
            age = .84+.31*macro.x+.13*(dirt.g-.5) - porosity*(stain*.23 + cavity*.06);
            age += porosity*((grain.g-.5)*.18+(grain.r-.5)*.24);
            #ifdef LEATHER
                vec2 wrinkle = texture(uWear,uv*.73).rb;
                base = mix(base,vec3(lum(base)),.33)*(.8+.46*wrinkle.g);
                micro.rg += .41*(wrinkle-.5);
            #endif
            #if defined(PLASTER) || defined(MASONRY) || defined(TIMBER) || defined(TERRACOTTA)
                vec3 film = texture(uWear,vUv*vec2(.715,.824)).rgb;
                float lichen = smoothstep(.57,.78,film.r*.52 + damp*.3 + dirt.b*.36 + (runoff.y-.5)*.25);
                float bleach = smoothstep(.41,.79,macro.z*.67+film.b*.25+(1.-cavity)*.14);
            #endif
            #if defined(MASONRY) || defined(TIMBER)
                // Fresh abrasions follow convex bevels, not recessed joints.
                float reach = (1.-smoothstep(2.3,3.2,p.y))*(1.-smoothstep(3.,8.,dist));
                float abrasion = reach*smoothstep(3.,32.,curvature(p,gn))*smoothstep(.32,.68,film.r*.6+grain.g*.4);
                base = mix(base,vec3(lum(base)*1.19+.049)*vec3(1.06,1.,.89),abrasion*.61);
                micro.rg += abrasion*(film.rg-.5)*.25;
            #endif
            #ifdef MASONRY
                #ifdef CARVED
                    if (p.z < -60. && dist < 10.) {
                        vec2 strata = vec2(p.x+.72*p.z,p.y+.38*p.x-.32*p.z);
                        vec3 quarry = texture(uSecondary,strata*.69).rgb;
                        vec2 strataN = texture(uSecondaryN,strata*.69).rg-.5;
                        float loss = smoothstep(.31,.72,grain.r*.65+film.b*.35);
                        float broken = (1.-smoothstep(.18,.35,abs(p.x-16.36)))*(1.-smoothstep(.4,.6,abs(p.z+62.45)));
                        float amount = (1.-smoothstep(6.,10.,dist))*(.24+.47*loss+.58*broken)*(1.-.52*abs(gn.y));
                        micro.rg += strataN*amount;
                        base *= 1.+amount*(lum(quarry)-.49)*.92;
                    }
                #endif
                #ifdef BLOCKS
                    vec2 coursing = vUv/vec2(2.72,2.26);
                    float ashlar = smoothstep(.465,.623,macro.y*.71+dirt.b*.42+.011*max(0.,p.y-2.));
                    vec4 block = texture(uSecondary,coursing);
                    base = mix(base,block.rgb*(2.*uAlbedo)*vTint.rgb,ashlar);
                    micro = mix(micro,vec3(texture(uSecondaryN,coursing).rg,block.a),ashlar);
                #endif
                float bed = smoothstep(.61,.97,gn.y)*(1.-smoothstep(.08,.32,p.y));
                damp *= 1.-bed*(.74-.59*smoothstep(.4,.76,macro.g+.18*(grain.b-.5)));
                // Green vertex stains follow the local tide on basin mouldings.
                float tide = smoothstep(.004,.051,vTint.g-vTint.r);
                damp = max(damp,tide*(.69+.29*grain.r));
                float soot = (1.-tide)*(1.-smoothstep(.29,.53,lum(vTint.rgb)));
                float patina = lichen*(1.-soot);
                base *= 1.+(film.g-.48)*.152+(film.r-.46)*.124;
                base = mix(base,mix(vec3(.236,.245,.132),vec3(.524,.55,.399),bleach),patina*.42);
                age *= 1.-.154*smoothstep(.43,.78,runoff.y+stain*.22);
                micro.b -= .13*sat(gn.y)*smoothstep(.4,.63,lum(raw));
                dielectric = mix(.036,.016,soot);
                #ifdef ROCK
                    // Dark chips use the same quarry map as the surrounding stone.
                    float ash = smoothstep(.51,.75,film.r*.59+grain.g*.41);
                    base = mix(base,vec3(.104,.099,.093)*(.46+1.47*lum(raw)+.62*ash),soot);
                    micro.b = mix(micro.b,.95,soot);
                    dielectric = mix(dielectric,.011,soot);
                #endif
                float biofilm = smoothstep(.27,.79,tide*(.52+.62*film.r)+.43*(grain.g-.44));
                base *= mix(vec3(1.),vec3(.55,.682,.394),biofilm);
                damp *= 1.-soot;
            #endif
            #ifdef PLASTER
                vec2 scratch = vUv/2.12;
                float breakage = 1.-smoothstep(.26,.51,surfaceHeight(uv,lod));
                float cracking = 1.-smoothstep(.117,.271,film.g);
                float stress = breakage*.43+.27*stain+.31*damp+.22*dirt.g+.13*cracking;
                float chips = smoothstep(.59,.78,stress);
                base = mix(uAlbedo*vTint.rgb,base,.55+breakage*.38);
                vec4 exposed = texture(uSecondary,scratch);
                base = mix(base,exposed.rgb*vec3(1.184,1.052,.884)*vTint.rgb,chips*.84);
                micro = mix(micro,vec3(texture(uSecondaryN,scratch).rg,exposed.a),chips*.74);
                age = mix(1.012, age, .56+damp*.23);
                age *= 1.+(film.g-.42)*.101-cracking*(.064+.364*stress)-.062*runoff.y;
                base = mix(base,vec3(.445,.469,.329),lichen*.21);
                dielectric = .026;
                damp *= .58;
            #endif
            #ifdef TIMBER
                vec2 scale = vec2(2.73,1.39);
                vec2 fibres = textureGrad(uNormal,uv*scale+.37,dx*scale,dy*scale).rg-.5;
                float split = 1.-smoothstep(.235,.418,lum(raw));
                float silver = sat(.65*bleach + .48*lichen + .21*film.r);
                base = mix(base,vec3(lum(base)+.031),silver*.78);
                age *= 1.027-.157*split-.151*stain;
                micro.rg += fibres*(.23+.26*split);
                micro.b += .078*split+.051*stain-.032*silver;
                dielectric = .036;
            #endif
            #ifdef BARK
                base = (.5+.64*(raw-.5))*(2.*uAlbedo)*vTint.rgb;
                dielectric = .029;
            #endif
            #ifdef TERRACOTTA
                age *= .98+(film.g-.5)*.21+(film.r-.46)*.24;
                base = mix(base,vec3(.56,.538,.416),lichen*.43);
            #endif
            vec3 moss = texture(uMoss,vUv*1.05+.2*weatherUv).rgb*vec3(.475,.526,.21);
            float growth = smoothstep(.76,1.03,damp*.46+macro.r*.43+runoff.x*.18+grain.b*.31);
            base = mix(base,moss,growth*.76);
            age *= 1.-damp*.183;
            wet = damp*(.25+.47*smoothstep(.38,.72,.56*grain.g+.44*dirt.b));
            #ifdef CARVED
                // Capillary stain extends above the glossy contact line on the inner stone.
                float radius = length(p.xz-uFountain);
                bool bowl = p.y>1.35;
                float height = p.y-(bowl ? 1.655 : .525);
                if (radius<(bowl ? .54 : 1.55) && abs(height)<.15) {
                    float pores = .63*grain.g+.37*film.r;
                    float wick = .012+.084*smoothstep(.28,.72,pores);
                    float stainWet = 1.-smoothstep(wick*.45,wick,height);
                    float gloss = 1.-smoothstep(.001,.016+(grain.r-.5)*.012,height);
                    wet = max(wet,mix(stainWet*(.45+.35*pores),.98,gloss));
                }
            #endif
            #ifdef HEMP
                float ply = 3.*uv.x - 7.*uv.y;
                float coverage = 1.-smoothstep(.12,.48,fwidth(ply));
                float angle = 6.283185*(ply+.038*(grain.r-.5));
                float yarn = .5-.5*cos(angle);
                float fiber = sin(6.283185*(uv.x*19.+uv.y*67.)+sin(angle)*2.);
                float detail = 1.-smoothstep(.01,.042,fwidth(ply));
                micro.rg = .5 + .45*(micro.rg-.5) + vec2(-.304,.242)*
                    (sin(angle)*coverage+fiber*.22*detail);
                base *= mix(.94,.65+.48*pow(yarn,.44)+fiber*detail*.084,coverage);
            #endif
        #endif
        float rough = clamp(micro.b*uPbr.y,.31,.98);
        float waterFilm = wet*wet;
        rough = mix(rough,.215,.51*wet+.41*waterFilm);
        dielectric = mix(dielectric,.022,wet);
        vec2 slope = (micro.rg*2.-1.) * uPbr.x*(1.-.27*waterFilm);
        vec3 tnormal = normalize(vec3(slope,sqrt(max(.045,1.-dot(slope,slope)))));
        vec3 normal = normalize(frame*tnormal);
        vec3 albedo = pow(clamp(base*age,vec3(.001),vec3(.976)),vec3(2.2))*(1.-wet*.45);
        vec3 caster = p;
        #if defined(TERRAIN) && defined(USE_INSTANCING)
            caster.y += vSoil.z;
        #endif
        #ifdef HILLSIDE
            vec3 shadow = vec3(woodlandSun(caster));
        #else
            vec3 shadow = sunVisibility(caster,gn)*selfShadow;
        #endif
        // First-order irradiance response, normalized to the baked geometric normal.
        gi *= clamp(.83+.17*dot(normal,gn)+1.7*dot(normal-gn,moment),.35,1.85);
        result = lighting(albedo,rough,vec2(metal,dielectric),normal,gn,eye,gi,shadow);
        #ifdef WOOL
            float fuzz = pow(1.-sat(dot(gn,eye)),3.);
            result += .19*fuzz*albedo*(gi+shadow*sunColor*sat(dot(gn,uSun)));
        #endif
        outNormal = vec4(.5+.5*normal,rough);
        // The displaced street needs a different ray origin from the static mesh.
        #ifdef TERRAIN
            float chartCode = 15.;
        #else
            float chartCode = round(mapped*14.);
        #endif
        float solar = max(shadow.r,max(shadow.g,shadow.b));
        outDiffuse = vec4(log2(1.+gi*255.)*.125,(16.*chartCode+round(15.*sat(solar)))/255.);
        outBase = vec4(sqrt(albedo),packFinish(metal,dielectric));
        #ifdef TERRAIN
            float fresnel = .02 + .98*pow(1.-sat(dot(normal,eye)),5.);
            vec4 q = uMirrorVP*vec4(p,1.);
            vec2 uvRef = q.xy/q.w*.5+.5+normal.xz*.044;
            vec3 reflected = texture(uReflection,clamp(uvRef,vec2(.004),vec2(.996))).rgb;
            result = mix(result,reflected,fresnel*wet*.52);
        #endif
    #endif
    // The eye-to-water segment is resolved in the main view. Reflection
    // alpha carries only the remaining distance above the water plane.
    float path = dist;
    if (uClip>0.) {
        path *= (p.y-uClip)/max(.0001,p.y-cameraPosition.y);
        #ifndef GLASS
            opacity = min(path,layerDepth(float(airCount)));
        #endif
    }
    // Distant silhouettes approach the horizon colour beyond the local volume.
    float distanceInAir = max(0.,path-layerDepth(float(airCount)));
    float forward = pow(sat(-dot(eye,uSun)),5.);
    vec3 extinction = mix(vec3(.00146,.00207,.00283),vec3(.00244),forward);
    vec3 horizon = vec3(.371,.441,.555)+forward*sunColor*.139;
    result = mix(result,horizon,1.-exp(-extinction*distanceInAir));
    #ifdef GLASS
        if (uClip<0.) result = throughAir(result,gl_FragCoord.xy*uPixel,dist);
    #endif
    gl_FragColor = vec4(max(vec3(.0),result),opacity);
}
`,h6=`uniform sampler2D uSamples;
uniform vec2 uAirTile;
uniform float uAirBand;

// Four bilinear taps implement a separable tent without crossing depth tiles.
void main() {
    vec2 p = gl_FragCoord.xy-vec2(0.,uAirBand*uAirTile.y);
    vec2 origin = floor(p/uAirTile)*uAirTile;
    vec2 size = vec2(textureSize(uSamples,0));
    vec2 lo = max(origin+.5,p-.5)/size;
    vec2 hi = min(origin+uAirTile-.5,p+.5)/size;
    gl_FragColor = .25*(textureLod(uSamples,lo,0.)+textureLod(uSamples,hi,0.)+
        textureLod(uSamples,vec2(lo.x,hi.y),0.)+textureLod(uSamples,vec2(hi.x,lo.y),0.));
}
`,g6=`uniform highp sampler3D uVolume;
uniform highp sampler3D uScatterGrid;
uniform vec3 uGridOrigin;
uniform vec3 uGridSpan;

vec4 airCell(vec2 pixel, vec3 centre, vec3 dir, float start, float span, int taps) {
    // The green SH coefficients estimate local skylight and shelter even in
    // small rooms. The upward lobe distinguishes alleys from dark roofs.
    vec3 grid = (centre-uGridOrigin)/uGridSpan;
    vec3 tc = clamp(grid,vec3(.003,.009,.002),vec3(.997,.991,.998));
    tc.z *= .25;
    float energy = textureLod(uVolume,tc,0.).g;
    float rise = textureLod(uVolume,tc+vec3(0.,0.,.5),0.).g-2.*energy;
    float edge = max(max(abs(grid.x-.5),abs(grid.z-.5)),grid.y-.5);
    float sky = mix(max(0.,energy+.28*rise),.22,smoothstep(.46,.50,edge));
    float openAir = smoothstep(.045,.133,sky);
    float dust = mix(.0045,.0038,smoothstep(.003,.034,sky));
    float base = mix(dust,.00138,openAir);
    // Side light fills a vaulted space even when little sky is visible above.
    // The upward SH moment separates it from an equally bright street.
    float upward = rise/max(.01,energy);
    float shelter = smoothstep(.016,.036,energy)*(1.-smoothstep(.28,.76,upward));
    float suspended = shelter*(1.-smoothstep(.065,.145,sky));
    float sigma = base+.0026*suspended;
    float g = mix(mix(.48,.63,openAir),.40,suspended);
    float phase = .25*(1.-g*g)/pow(1.+g*g-2.*g*dot(dir,uSun),1.5);

    // Jitter across the solar disc and along the ray. Each shadow tap and
    // its stained-glass transmission must follow the same light path.
    vec3 stepSize = (uSunVP*vec4(dir*(span/float(taps)),0.)).xyz*.5;
    // Interleave neighbouring rays, keeping the quadrature fixed across frames.
    float seed = fract(dot(floor(pixel),vec2(.75487767,.56984029))+start*.381966);
    vec3 centreUV = projectSun(centre);
    vec3 q = centreUV+(seed-.5*float(taps))*stepSize;
    float angle = seed*6.283;
    vec2 h = vec2(cos(angle),sin(angle))*min(3.2,.6+.19*start)*uTexel;
    vec3 sun = vec3(0.);
    for(int i=0;i<taps;i++){
        vec3 p = vec3(q.xy+h,q.z);
        // The reflection march has a per-pixel step count. This depth map
        // has one level and needs no implicit derivatives across those rays.
        float visible = textureGrad(uShadow,p,vec2(0.),vec2(0.));
        if(visible>0.) sun += visible*sunFilter(p);
        q += stepSize;
        h = mat2(-.73737,.67549,-.67549,-.73737)*h;
    }
    vec3 bounds = abs(centreUV-.5);
    float outside = smoothstep(.468,.498,max(max(bounds.x,bounds.y),bounds.z));
    sun /= float(taps);
    if (outside>0.) sun = mix(sun,vec3(valleyLight(centre)),outside);
    vec3 ambient = vec3(.89,1.,1.16)*(.104*min(sky,.08));
    // Packed nave and inn volumes store solar transmission and second-order radiance.
    bool inn=centre.z>0.;
    vec3 cell=inn ? (centre-vec3(9.,0.,1.))/.15 : (centre-vec3(-4.,0.,-50.))/.1875;
    vec3 extent=vec3(inn?60.:128.,inn?62.:96.,inn?64.:192.);
    vec3 margin=min(cell,extent-cell);
    float inside=smoothstep(.5,4.,min(margin.x,min(margin.y,margin.z)));
    if (inside>0. && textureSize(uScatterGrid,0).x>1) {
        vec3 uvw=(cell+vec3(0.,0.,inn?192.:0.))/vec3(128.,96.,512.);
        vec3 first=textureLod(uScatterGrid,uvw,0.).rgb;
        vec3 second=textureLod(uScatterGrid,uvw+vec3(0.,0.,.5),0.).rgb;
        sun=mix(sun,first,inside*min(.26,.025*span+.06));
        ambient=mix(ambient,second*second*sunColor/16.,inside);
    }
    // Extra dust redirects sunlight without lifting the entire shadowed room.
    float skylight = openAir*openAir*(1.-suspended);
    vec3 diffuse = mix(ambient,vec3(.235,.333,.47),skylight)*(base/sigma);
    vec3 direct = sunColor*sun*(phase*mix(1.,.37,openAir));
    float opacity = 1.-exp(-sigma*span);
    return vec4((direct+diffuse)*opacity,opacity);
}
`,_6=`uniform mat4 uInverse;
uniform vec3 uOrigin;
uniform float uAirBand;
varying vec2 vUv;

void main(){
    vec2 p = vUv*vec2(airSide,airRows);
    vec2 tile = floor(p);
    float layer = tile.x+float(airSide)*(tile.y+uAirBand);
    vec2 uv = (fract(p)*uAirTile-.5+sliceOffset(layer))/(uAirTile-1.);
    vec4 farPoint = uInverse*vec4((uv-uAirJitter)*2.-1.,1.,1.);
    vec3 dir = normalize(farPoint.xyz-uOrigin*farPoint.w);
    float start = layerDepth(layer);
    float span = layerDepth(layer+1.)-start;
    vec3 centre = uOrigin+dir*(start+.5*span);

    gl_FragColor = airCell(gl_FragCoord.xy+vec2(0.,uAirBand*uAirTile.y),centre,dir,start,span,start<12. ? 12 : start<32. ? 8 : 4);
}
`,v6=`uniform sampler2D uColor;
uniform highp sampler3D uGlossGrid;

// Each octahedral direction owns a contiguous spatial volume. Fold the
// interpolation footprint across the octahedron seams before sampling.
vec3 glossTap(vec3 p,vec2 tile) {
    if (tile.x<0. || tile.x>5.) tile=vec2(clamp(tile.x,0.,5.),5.-tile.y);
    if (tile.y<0. || tile.y>5.) tile=vec2(5.-tile.x,clamp(tile.y,0.,5.));
    vec3 uvw=vec3((tile+p.xy)/6.,p.z);
    return (exp2(10.*textureLod(uGlossGrid,uvw,0.).rgb)-1.)/255.;
}

vec3 glossField(vec3 p,vec3 d,vec3 gi,float rough) {
    vec3 q=(p-vec3(-32.,0.,-88.4))/vec3(64.,12.8,120.);
    if (any(lessThan(q,vec3(0.))) || any(greaterThan(q,vec3(1.)))) return gi;
    vec3 edge=.5/vec3(80.,16.,150.);
    q=clamp(q,edge,1.-edge);
    vec2 o=d.xy/dot(abs(d),vec3(1.));
    if (d.z<0.) o=(1.-abs(o.yx))*mix(vec2(-1.),vec2(1.),step(vec2(0.),o));
    vec2 uv=o*3.+2.5, tile=floor(uv), f=fract(uv);
    vec3 a=mix(glossTap(q,tile),glossTap(q,tile+vec2(1.,0.)),f.x);
    vec3 b=mix(glossTap(q,tile+vec2(0.,1.)),glossTap(q,tile+1.),f.x);
    vec3 radiance=mix(a,b,f.y);
    // Limit cross-wall leakage where a trilinear footprint includes outdoor probes.
    radiance*=min(1.,(.018+5.*lum(gi))/max(.0001,lum(radiance)));
    return mix(radiance,gi,smoothstep(.43,.93,rough));
}
uniform sampler2D uDepth;
uniform sampler2D uIndirect;
uniform sampler2D uGloss;
uniform sampler2D uGuide;
uniform sampler2D uSupport;
uniform sampler2D uDiffuse;
uniform sampler2D uBase;
uniform sampler2D uNormals;
uniform float uRayWeight;
uniform mat4 uInverse;
uniform vec2 uPixel;
uniform vec3 uOrigin;
uniform float uFocal;
varying vec2 vUv;

vec3 unproject(vec2 uv,float d) {
    vec4 w = uInverse * vec4(uv*2.-1.,d*2.-1.,1.);
    return w.xyz/w.w;
}

// Integrate the projected cosine between two horizons in a view-aligned slice.
float arc(float h, float c, float s) {
    float a = acos(clamp(h,-1.,1.));
    return .5*((1.-h*h)*c+(a-h*sqrt(max(0.,1.-h*h)))*s);
}

float contact(vec3 p, vec3 n, vec3 eye, float dist, float radius, float random) {
    float span = min(136.,uFocal*radius/max(.14,dist));
    float a = random*PI/3.;
    vec2 h = vec2(cos(a),sin(a));
    float c = max(.001,dot(n,eye));
    float obscured = 0.;
    for (int slice=0;slice<3;slice++) {
        vec3 axis = uInverse[0].xyz*(h.x*uPixel.x)+uInverse[1].xyz*(h.y*uPixel.y);
        vec3 t = normalize(axis-eye*dot(eye,axis));
        float s = dot(n,t);
        float start = -s*inversesqrt(c*c+s*s);
        for (int side=0;side<2;side++) {
            float horizon = start;
            float phase = fract(random*17.213+.37*float(side)+.71*float(slice));
            for (int i=0;i<4;i++){
                float u=(float(i)+phase)*.25;
                vec2 q = vUv+round(h*(1.7+span*u*u))*uPixel;
                float d = textureLod(uDepth,q,0.).r;
                vec3 delta = unproject(q,d)-p;
                float r2 = max(.0000001,dot(delta,delta));
                float candidate = (dot(eye,delta)-.0014-dist*.00019)*inversesqrt(r2);
                float falloff = max(0.,1.-r2/(radius*radius));
                if (max(abs(q.x-.5),abs(q.y-.5))<.5)
                    horizon=max(horizon,mix(start,candidate,falloff));
            }
            obscured += arc(start,c,s)-arc(horizon,c,s);
            start=-start;
            s=-s;
            h=-h;
        }
        h=mat2(.5,.8660254,-.8660254,.5)*h;
    }
    return sat(obscured/3.);
}

// Joint upsampling keeps a low-resolution ray on the same receiver. A rejected
// footprint falls back to the baked irradiance, including newly revealed edges.
float reconstruct(vec3 n,float dist,float rough,out vec3 diffuse,out vec4 gloss,out float confidence) {
    ivec2 size=textureSize(uIndirect,0);
    vec2 p=vUv*vec2(size)-.5, f=fract(p);
    diffuse=vec3(0.);
    gloss=vec4(0.);
    confidence=0.;
    float total=0.;
    for(int i=0;i<4;i++) {
        ivec2 o=ivec2(i&1,i>>1);
        ivec2 q=clamp(ivec2(floor(p))+o,ivec2(0),size-1);
        vec2 b=mix(1.-f,f,vec2(o));
        vec4 guide=texelFetch(uGuide,q,0);
        vec4 traced=texelFetch(uIndirect,q,0);
        float w=b.x*b.y*(1.-smoothstep(.008+.004*dist,.028+.019*dist,abs(traced.a-dist)));
        w*=smoothstep(.46,.91,dot(guide.xyz,n))*(1.-smoothstep(.10,.39,abs(guide.w-rough)));
        vec3 mass=texelFetch(uSupport,q,0).xyz;
        confidence+=w*smoothstep(1.,10.,mass.z*min(1.,mass.y));
        diffuse+=w*traced.rgb;
        gloss+=w*texelFetch(uGloss,q,0);
        total+=w;
    }
    float scale=1./max(total,.0001);
    diffuse*=scale;
    gloss*=scale;
    confidence*=scale;
    return smoothstep(.015,.52,total);
}

vec3 illuminate(vec3 color,vec3 p,vec3 n,vec3 eye,float dist,float seed) {
    vec4 surface = texture(uNormals,vUv);
    if (surface.a<.04 || surface.a>.99) return color;
    vec3 detail = normalize(surface.rgb*2.-1.);
    if (dot(n,detail)<.56) n=detail;
    vec4 raster = texture(uDiffuse,vUv);
    vec3 gi = (exp2(8.*raster.rgb)-1.)/255.;
    float flags=round(raster.a*255.);
    float mapped=min(1.,floor(flags/16.)/14.);
    float sun=mod(flags,16.)/15.;
    vec4 base = texture(uBase,vUv);
    vec3 albedo = base.rgb*base.rgb;
    vec2 finish=unpackFinish(base.a);
    Response r = materialResponse(albedo,surface.a,finish,sat(dot(detail,eye)));
    vec3 corrected=gi, reflected=gi;
    if (surface.a<.93 && textureSize(uGlossGrid,0).x>1) reflected=glossField(p+n*.19,reflect(-eye,detail),gi,surface.a);
    float direct=1.;
    if (uRayWeight>.001 && dist<18.) {
        vec3 traced;
        vec4 gloss;
        float confidence;
        float valid=reconstruct(detail,dist,surface.a,traced,gloss,confidence);
        float weight=valid*(1.-smoothstep(12.,18.,dist))*uRayWeight;
        corrected+=clamp(traced-gi,-.68*gi,gi*1.28+.017)*mix(.76,.22,mapped)*weight;
        float fresnel=1.-smoothstep(.27,.92,surface.a);
        float directional=mix(.29,.94,max(fresnel,finish.x));
        reflected=mix(reflected,gloss.rgb,directional*weight*confidence);
        // Apply only the visibility deficit missed by the shadow map.
        float lost=max(0.,sun+gloss.a-1.)/max(.16,sun);
        direct-=lost*weight*(1.-smoothstep(6.,10.,dist));
    }
    float radius=mix(.34,.126,mapped);
    float occ=contact(p,n,eye,dist,radius,seed);
    occ*=(1.-smoothstep(19.,36.,dist))*mix(.98,.58,mapped);
    vec3 visible=(1.-occ)/(1.-occ*albedo*.76);
    vec3 ambient=min(color,gi*indirectResponse(r));
    vec3 bounce=corrected*(r.diffuse+r.multiple)+reflected*r.glossy;
    return (color-ambient)*direct+visible*bounce;
}

void main(){
    float depth = texture(uDepth,vUv).r;
    vec3 p = unproject(vUv,depth);
    vec3 delta = p-uOrigin;
    float dist = length(delta);
    vec3 ray = delta/dist;
    float seed = fract(interleave(gl_FragCoord.yx)+uFrame*.618034);
    vec3 color = texture(uColor,vUv).rgb;
    vec3 dx = dFdx(p), dy = dFdy(p);
    vec3 normal = normalize(cross(dx,dy));
    if(depth < 1. && dist < 39.) {
        if (dot(normal,-ray) < 0.) normal = -normal;
        color = illuminate(color,p,normal,-ray,dist,seed);
    }
    color = throughAir(color,vUv,dist);
    gl_FragColor = vec4(min(color,vec3(50.)),min(dist,400.));
}
`,y6=`varying vec2 vUv;
uniform sampler2D uCurrent;
uniform sampler2D uHistory;
uniform sampler2D uDepth;
uniform mat4 uReproject;
uniform vec2 uPixel;
uniform vec2 uJitter;
uniform vec2 uJitterDelta;
uniform float uWeight;

// Five bilinear taps approximate Catmull-Rom without ringing in the depth channel.
vec4 historyAt(vec2 uv) {
    vec2 p = uv/uPixel-.5;
    vec2 base = floor(p)+.5, f = fract(p);
    vec2 outer = -.5*f*(1.-f), inner = 1.-outer;
    vec2 center = base+f*(.5+f*(2.-1.5*f))/inner;
    vec4 middle = textureLod(uHistory,center*uPixel,0.);
    vec3 left = textureLod(uHistory,vec2(base.x-1.,center.y)*uPixel,0.).rgb;
    vec3 right = textureLod(uHistory,vec2(base.x+2.,center.y)*uPixel,0.).rgb;
    vec3 down = textureLod(uHistory,vec2(center.x,base.y-1.)*uPixel,0.).rgb;
    vec3 up = textureLod(uHistory,vec2(center.x,base.y+2.)*uPixel,0.).rgb;
    vec3 color = middle.rgb*(inner.x*inner.y)
        + mix(left,right,f.x)*(outer.x*inner.y)
        + mix(down,up,f.y)*(inner.x*outer.y);
    return vec4(color/(1.-outer.x*outer.y),middle.a);
}

void main() {
    // Resolve the jittered samples at the pixel center, including newly visible surfaces.
    vec2 offset = uJitter/uPixel;
    vec3 lo = vec3(65504.), hi = vec3(0.);
    vec3 sum = vec3(0.), square = vec3(0.), current = vec3(0.);
    float total = 0.;
    for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) {
        vec2 tap = vec2(float(x),float(y));
        vec3 c = texture(uCurrent,vUv+tap*uPixel).rgb;
        lo = min(lo,c);
        hi = max(hi,c);
        sum += c;
        square += c*c;
        vec2 delta = tap+offset;
        float w = max(0.,1.-.82*dot(delta,delta));
        current += c*(w*w);
        total += w*w;
    }
    current /= total;
    float d = texture(uDepth,vUv).r;
    // Store 1-d for half-float precision at long range and interpolation in inverse depth.
    gl_FragColor = vec4(current,1.-d);
    if (uWeight==0.) return;

    vec4 last = uReproject*vec4((vUv-uJitter)*2.-1.,d*2.-1.,1.);
    if (last.w<=0.) return;
    vec3 ndc = last.xyz/last.w;
    vec2 uv = ndc.xy*.5+.5+uJitter+uJitterDelta;
    if (ndc.z < -1. || any(greaterThan(abs(uv-.5),vec2(.5)))) return;
    vec4 previous = historyAt(uv);

    // Along this camera ray, xy/z of the projected direction converts a depth
    // mismatch to pixel parallax. Rotation alone cannot disocclude an edge.
    vec3 axis = uReproject[2].xyz-ndc*uReproject[2].w;
    float error = abs(previous.a-(.5-.5*ndc.z));
    float shift = length(axis.xy/uPixel)*error/max(.00001,abs(axis.z));
    float reject = smoothstep(.18,1.04,shift);
    float moving = smoothstep(.035,.68,length((uv-vUv)/uPixel));
    vec3 mean = sum/9.;
    vec3 spread = sqrt(max(vec3(0.),square/9.-mean*mean));
    vec3 extent = spread*mix(2.55,1.1,moving);
    vec3 margin = (hi-lo)*.03+.00018;
    lo = max(vec3(0.),max(lo,mean-extent)-margin);
    hi = min(hi,mean+extent)+margin;
    float blend = uWeight*(1.-.69*reject)*(1.-.23*moving);
    current = mix(current,mean,.12*reject);
    gl_FragColor.rgb = mix(current,clamp(previous.rgb,lo,hi),blend);
}
`,b6=`uniform sampler2D uImage;
uniform sampler2D uExposure;
uniform sampler2D uScatter;
uniform sampler2D uGhost;
uniform vec2 uPixel;
uniform float uFrame;
uniform float uInterior;
varying vec2 vUv;

vec3 display(vec3 c,vec3 balance) {
    c = max(c,vec3(0.));
    float level=dot(c,vec3(.2126,.7152,.0722));
    c*=mix(balance,vec3(1.),smoothstep(.16,1.15,level));
    c*=mix(.74,1.,smoothstep(.0,.15,level));
    // Deepen adapted shadows without changing daylight through openings.
    c*=1.-.55*uInterior*(1.-smoothstep(.025,.265,level));
    vec3 y = c*(5.*c+.93)/(c*(5.*c+1.86)+1.);
    // Retain chroma through the shoulder before rolling towards display white.
    vec3 hue=c/max(.0001,max(c.r,max(c.g,c.b)));
    y=mix(y,hue*max(y.r,max(y.g,y.b)),.22*smoothstep(.4,1.7,level)*(1.-smoothstep(2.,12.,level)));
    float l = dot(y,vec3(.2126,.7152,.0722));
    y = mix(y,vec3(l),.072);
    return mix(12.92*y,1.055*pow(y,vec3(1./2.4))-.055,step(vec3(.0031308),y));
}
void main(){
    vec3 c = texture(uImage,vUv).rgb;
    vec3 meter = texture(uExposure,vec2(.5)).rgb;
    float exposure = meter.r;
    vec3 balance=vec3(meter.g,1.,meter.b);
    vec3 a = texture(uImage,vUv+vec2(uPixel.x,0.)).rgb;
    vec3 b = texture(uImage,vUv-vec2(uPixel.x,0.)).rgb;
    vec3 d = texture(uImage,vUv+vec2(0.,uPixel.y)).rgb;
    vec3 e = texture(uImage,vUv-vec2(0.,uPixel.y)).rgb;
    vec3 detail = c-.25*(a+b+d+e);
    vec3 lo = min(c,min(min(a,b),min(d,e)));
    vec3 hi = max(c,max(max(a,b),max(d,e)));
    vec3 luma = vec3(.25,.5,.25);
    float contrast = dot(hi-lo,luma)/(.00012+dot(hi+lo,luma));
    c += clamp(detail*mix(.82,.04,smoothstep(.18,.78,contrast)),-.12*c,.13*c);
    vec2 offset = vUv-.5;
    // Veiling glare and a defocused internal reflection are formed in exposed
    // linear light. Their sources already include occlusion, glass and motion.
    float adapted = smoothstep(1.25,4.7,log2(exposure));
    vec3 veil = texture(uScatter,vUv).rgb;
    vec2 ghostUV = .5-offset*1.38;
    vec3 ghost = texture(uGhost,ghostUV).rgb;
    float gate = 1.-smoothstep(.38,.5,max(abs(ghostUV.x-.5),abs(ghostUV.y-.5)));
    ghost *= gate*smoothstep(1.9,8.,dot(ghost,vec3(.2126,.7152,.0722)));
    vec3 lens = veil*mix(.021,.041,adapted)+ghost*vec3(.00058,.00092,.00086)*adapted;
    float vignette = 1.-.34*dot(offset,offset);
    vec3 color = display((c*exposure+lens)*vignette,balance);
    // Resolve bright silhouettes in display space. Averaging HDR radiance here
    // lets a tiny fraction of sky erase the dark lead around a window.
    if (contrast>.32) {
        vec4 y = exposure*vec4(dot(a,luma),dot(b,luma),dot(d,luma),dot(e,luma));
        y /= 1.+y;
        vec2 gradient = y.xz-y.yw;
        float edge = smoothstep(.12,.52,length(gradient));
        if (edge>0.) {
            vec2 along = normalize(vec2(-gradient.y,gradient.x))*uPixel*.86;
            vec3 p = textureLod(uImage,vUv+along,0.).rgb;
            vec3 q = textureLod(uImage,vUv-along,0.).rgb;
            vec3 avg = .5*(display((p*exposure+lens)*vignette,balance)+display((q*exposure+lens)*vignette,balance));
            color = mix(color,avg,.56*edge*smoothstep(.32,.64,contrast));
        }
    }
    float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    gl_FragColor = vec4(color+(grain-.5)/255.,1.);
}
`,x6=`uniform sampler2D uSource;
uniform sampler2D uExposure;
uniform sampler2D uWide;
uniform int uLevel;
uniform vec4 uDisc;
uniform sampler2D uFrameImage;
varying vec2 vUv;

// Sample the solar disc after depth testing, atmospheric scattering and glazing.
vec3 flare() {
    if (uDisc.w<=0.) return vec3(0.);
    vec2 sun=.5+.5*uDisc.xy/uDisc.w;
    float gate=1.-smoothstep(.48,.504,max(abs(sun.x-.5),abs(sun.y-.5)));
    if(gate==0.) return vec3(0.);
    vec2 size=vec2(textureSize(uFrameImage,0));
    vec2 aspect=vec2(size.x/size.y,1.);
    vec2 r=.00165/aspect;
    vec3 source=textureLod(uFrameImage,sun,0.).rgb*2.;
    source+=textureLod(uFrameImage,sun+r,0.).rgb+textureLod(uFrameImage,sun-r,0.).rgb;
    source+=textureLod(uFrameImage,sun+vec2(r.x,-r.y),0.).rgb+textureLod(uFrameImage,sun-vec2(r.x,-r.y),0.).rgb;
    source/=6.;
    float intensity=gate*smoothstep(1.35,12.,max(source.r,max(source.g,source.b)));
    vec2 q=(vUv-sun)*aspect;
    float d=length(q);
    float spokes=pow(abs(cos(5.*atan(q.y,q.x)+.45)),mix(12.,96.,smoothstep(0.,.14,d)));
    float rays=spokes*2.4/(.025+95.*d*d);
    vec2 axis=(sun-.5)*aspect;
    float ghost=length(q+axis*1.68);
    float ring=length(q+axis*2.31);
    vec3 ghosts=vec3(.38,.72,.62)*(1.-smoothstep(.029,.038,ghost))+
        vec3(.96,.48,.19)*exp(-260.*abs(ring-.073));
    return intensity*(normalize(source+.001)*vec3(1.2,.99,.79)*(rays+7./(1.+390.*d*d))+ghosts*3.8*length(axis));
}

// Integrate a bright source over progressively wider solid angles. Clip only
// the light scattered by the lens so isolated glints cannot flood the frame.
vec3 radiance(vec2 p,float exposure) {
    vec3 c = texture(uSource,p).rgb;
    if (uLevel!=0) return c;
    c *= exposure;
    float l = dot(c,vec3(.2126,.7152,.0722));
    // Saturated transmitted highlights can be bright in just one channel.
    float peak = max(c.r,max(c.g,c.b));
    float chroma = smoothstep(.23,1.4,peak-l);
    float warm = smoothstep(.68,2.18,mix(l,peak,.65*chroma));
    return c*(warm*(1.+1.6*chroma)/(1.+l/36.));
}

void main() {
    vec2 dx=1./vec2(textureSize(uSource,0));
    if (uLevel<0) {
        vec2 x=vec2(.66*dx.x,0.), y=vec2(0.,.66*dx.y);
        vec3 wide = texture(uSource,vUv+x+y).rgb+texture(uSource,vUv+x-y).rgb
                  +texture(uSource,vUv-x+y).rgb+texture(uSource,vUv-x-y).rgb;
        vec3 light=mix(texture(uWide,vUv).rgb,.25*wide,.68);
        if(uLevel==-2) light+=flare()*4.;
        gl_FragColor = vec4(light,1.);
        return;
    }
    float exposure = texture(uExposure,vec2(.5)).r;
    vec2 x=vec2(dx.x,0.), y=vec2(0.,dx.y);
    vec3 sum=radiance(vUv,exposure)*.25;
    sum += (radiance(vUv-x,exposure)+radiance(vUv+x,exposure)
           +radiance(vUv-y,exposure)+radiance(vUv+y,exposure))*.125;
    sum += (radiance(vUv-x-y,exposure)+radiance(vUv+x-y,exposure)
           +radiance(vUv-x+y,exposure)+radiance(vUv+x+y,exposure))*.0625;
    gl_FragColor = vec4(sum,1.);
}
`,S6=`precision highp sampler3D;
layout(location=1) out vec4 outGloss;
layout(location=2) out vec4 outGuide;
layout(location=3) out vec4 outMoments;
uniform highp usampler2D uScene;
uniform sampler2D uNormals;
uniform sampler2D uDiffuse;
uniform sampler2D uDepth;
uniform sampler2D uRaster;
uniform sampler2D uCache;
uniform sampler2D uGlossCache;
uniform sampler2D uGuideCache;
uniform sampler2D uMomentCache;
uniform sampler2D uBase;
uniform sampler3D uVolume;
uniform vec3 uGridOrigin;
uniform vec3 uGridSpan;
uniform int uRoot;
uniform mat4 uInverse;
uniform mat4 uPrevious;
uniform mat4 uClipVP;
uniform vec3 uOrigin;
uniform vec3 uPreviousPosition;
uniform vec2 uPixel;
uniform bool uReset;
varying vec2 vUv;

// The layout is described in rays.js. Coordinates are integers of 1/16384 m.
uvec4 fetchScene(int i) {
    return texelFetch(uScene,ivec2(i&4095,i>>12),0);
}
struct Hit { vec3 n; vec3 color; float t; vec3 filterColor; float pane; vec2 bary; float tone; };

const int MISS=0x7fffffff;
const uint PACKED=0u, PRECISE=1u, NODE=2u;
const uint PLAIN=1u, LEAF=2u, GLASS=3u;

vec4 bytes(uint w) {
    return vec4(uvec4(w,w>>8u,w>>16u,w>>24u)&255u);
}
uint wordAt(int base,int i) {
    uvec4 w=fetchScene(base+(i>>2));
    i&=3;
    return i<2 ? (i==0 ? w.x : w.y) : (i==2 ? w.z : w.w);
}
// A shift by 32 is undefined, so only read the second word across a boundary.
uint field(int base,int bit,int size) {
    int i=bit>>5, s=bit&31;
    uint value=wordAt(base,i)>>uint(s);
    if (s+size>32) value|=wordAt(base,i+1)<<uint(32-s);
    return value&((1u<<uint(size))-1u);
}
// Three 24-bit words through the palette of the block that belongs to a node.
uvec3 shading(uvec4 node,int ordinal) {
    int width=int(node.x>>28u), total=3*int(node.y>>28u|node.z>>28u<<4u), base=int(node.w);
    ivec3 at=3*ordinal+ivec3(0,1,2);
    if (width<15) at=ivec3(field(base,width*at.x,width),field(base,width*at.y,width),field(base,width*at.z,width));
    at=at*24+(width<15 ? width*total : 0);
    return uvec3(field(base,at.x,24),field(base,at.y,24),field(base,at.z,24));
}
// Hits keep the conventions of the offline tracer: a negative green mask
// for leaves, codes above 64 for mapped corners, else reflectance.
vec3 decodeShading(uvec3 words,uint kind) {
    if (kind==LEAF) return vec3(float(words.x),-1.-float(words.y),float(words.z));
    return vec3(words)*(kind==0u ? 1. : 1./16777215.);
}

// A pending child is the texel of a node, or the complement of its parent's texel and slot.
int childAt(int key,int k,uint base,uvec2 tags) {
    int slot=key&3;
    uint tag=(slot<2 ? tags.x : tags.y)>>uint(16*(slot&1));
    return (tag>>14u&3u)==NODE ? int(base+(tag&1023u)) : ~(4*k+slot);
}

// Match the barycentric coverage bits used by the offline tracer.
bool covered(uvec3 m,vec2 uv) {
    vec2 q=uv*7.;
    int row=min(6,int(q.y)), col=min(6-row,int(q.x));
    int flip=int(row+col<6 && q.x+q.y>float(row+col+1));
    int bit=row*(14-row)+2*col+flip;
    uint bits=bit<24 ? m.y : bit<48 ? m.z : m.x;
    return ((bits>>uint(bit%24))&1u)!=0u;
}

vec3 inverseDirection(vec3 d) {
    return 1./(d+mix(vec3(-1.e-8),vec3(1.e-8),step(vec3(0.),d)));
}

// Postpone the farther intersected children. When a closer triangle is
// found, discard every pending interval that starts beyond that hit.
bool intersectScene(vec3 origin,vec3 direction,inout Hit hit,bool visibility) {
    vec3 p=origin, d=direction, inv=inverseDirection(d);
    ivec2 pending[STACK];
    int top=0, k=uRoot;
    // Opaque shading waits until the nearest hit is known. Negative: words already read.
    int owner=-1, ordinal=0, pane=-1, paneOrdinal=0;
    uint kind=0u;
    uvec3 words=uvec3(0u), paneWords=uvec3(0u);
    // Children pushed inside a spray lie above \`outside\`. ANGLE's D3D11 backend loses rays
    // when the stack itself holds a marker for the way back.
    int shoot=-1, hitShoot=-1, outside=0;
    bool finished=false;
    for (int i=0;i<384;i++) {
        if (k>=0) {
            uvec4 a=fetchScene(k), b=fetchScene(k+1), c=fetchScene(k+2);
            uvec3 e=(a.xyz>>24u)&15u;
            vec3 s=uintBitsToFloat((e+113u)<<23u)*inv;
            vec3 o=(vec3(ivec3(a.xyz&0xffffffu)-0x800000)/16384.-p)*inv;
            // Choosing the near plane by direction also rejects the inverted empty slots.
            bvec3 forward=greaterThanEqual(inv,vec3(0.));
            vec4 x0=bytes(forward.x ? b.x : b.w)*s.x+o.x, x1=bytes(forward.x ? b.w : b.x)*s.x+o.x;
            vec4 y0=bytes(forward.y ? b.y : c.x)*s.y+o.y, y1=bytes(forward.y ? c.x : b.y)*s.y+o.y;
            vec4 z0=bytes(forward.z ? b.z : c.y)*s.z+o.z, z1=bytes(forward.z ? c.y : b.z)*s.z+o.z;
            vec4 near=max(max(x0,y0),max(z0,vec4(0.)));
            vec4 far=min(min(x1,y1),z1);
            // Sort distances as integers with the slot in the two lowest bits.
            ivec4 miss=ivec4(greaterThan(near,far))|ivec4(greaterThanEqual(near,vec4(hit.t)));
            ivec4 key=(floatBitsToInt(near)&~3)|ivec4(0,1,2,3)|(miss*MISS);
            key=ivec4(min(key.xy,key.zw),max(key.xy,key.zw));
            key=ivec4(min(key.xz,key.yw),max(key.xz,key.yw)).xzyw;
            key.yz=ivec2(min(key.y,key.z),max(key.y,key.z));
            if (key.w!=MISS) pending[top++]=ivec2(childAt(key.w,k,a.w,c.zw),key.w);
            if (key.z!=MISS) pending[top++]=ivec2(childAt(key.z,k,a.w,c.zw),key.z);
            if (key.y!=MISS) pending[top++]=ivec2(childAt(key.y,k,a.w,c.zw),key.y);
            if (key.x!=MISS) {
                k=childAt(key.x,k,a.w,c.zw);
                continue;
            }
        } else {
            int parent=~k>>2, slot=~k&3;
            uvec4 a=fetchScene(parent), b=fetchScene(parent+1), c=fetchScene(parent+2);
            uint tag=(slot<2 ? c.z : c.w)>>uint(16*(slot&1));
            uint type=tag>>14u&3u;
            int count=int(tag>>10u&15u), at=int(tag&1023u);
            if (type>NODE) {
                // Follow the ray into the space of the spray. Its length still measures metres.
                shoot=int(a.w)+at;
                uvec4 rx=fetchScene(shoot), ry=fetchScene(shoot+1), rz=fetchScene(shoot+2);
                p=origin-uintBitsToFloat(uvec3(rx.w,ry.w,rz.w));
                p=vec3(dot(uintBitsToFloat(rx.xyz),p),dot(uintBitsToFloat(ry.xyz),p),dot(uintBitsToFloat(rz.xyz),p));
                d=vec3(dot(uintBitsToFloat(rx.xyz),d),dot(uintBitsToFloat(ry.xyz),d),dot(uintBitsToFloat(rz.xyz),d));
                inv=inverseDirection(d);
                outside=top;
                k=int(fetchScene(shoot+3).x);
                continue;
            }
            ivec3 corner, shift;
            if (type==PACKED) {
                uint bits=uint(8*slot);
                ivec3 e=ivec3(a.xyz>>24u&15u);
                ivec3 lo=ivec3(b.xyz>>bits&255u), hi=ivec3(uvec3(b.w,c.xy)>>bits&255u);
                corner=ivec3(a.xyz&0xffffffu)-0x800000+(lo<<e);
                // The float exponent counts the bits beyond fourteen.
                shift=max(ivec3(0),(floatBitsToInt(vec3((hi-lo)<<e))>>23)-140);
            }
            for (int j=0;j<count;j++) {
                vec3 v0, e1, e2;
                uvec4 w;
                if (type==PACKED) {
                    w=fetchScene(int(a.w)-1-at-j);
                    ivec3 q0=ivec3(w.xyz&16383u)<<shift, q1=ivec3(w.xyz>>14u&16383u)<<shift;
                    ivec3 q2=ivec3(w.w&16383u,w.w>>14u&16383u,
                        w.x>>28u|w.y>>28u<<4u|w.z>>28u<<8u|(w.w>>28u&3u)<<12u)<<shift;
                    v0=vec3(corner+q0)/16384.;
                    e1=vec3(q1-q0)/16384.;
                    e2=vec3(q2-q0)/16384.;
                } else {
                    int first=int(a.w)+at+3*j;
                    w=fetchScene(first);
                    v0=uintBitsToFloat(w.xyz);
                    e1=uintBitsToFloat(fetchScene(first+1).xyz);
                    e2=uintBitsToFloat(fetchScene(first+2).xyz);
                }
                vec3 r=cross(d,e2);
                float det=dot(e1,r);
                vec3 v=p-v0, q=cross(v,e1);
                vec3 uvT=vec3(dot(v,r),dot(d,q),dot(e2,q))/det;
                if (uvT.x>=0. && uvT.y>=0. && uvT.x+uvT.y<=1. && uvT.z>.0006 && uvT.z<hit.t) {
                    uint material=w.w>>30u;
                    if (material==GLASS && uvT.z>=hit.pane) continue;
                    uvec3 m;
                    bool known=material==LEAF;
                    if (type==PRECISE) {
                        int first=int(a.w)+at+3*j;
                        m=uvec3(w.w&0xffffffu,fetchScene(first+1).w,fetchScene(first+2).w);
                        known=true;
                    } else if (known) m=shading(a,at+j);
                    if (material==GLASS) {
                        hit.pane=uvT.z;
                        pane=known ? -2 : parent;
                        paneOrdinal=at+j;
                        paneWords=m;
                        continue;
                    }
                    if (material==LEAF && !covered(m,uvT.xy)) continue;
                    hit.t=uvT.z;
                    if (visibility) return true;
                    hit.n=cross(e1,e2)*sign(det);
                    hit.bary=det>0. ? uvT.xy : vec2(-1.);
                    hitShoot=shoot;
                    kind=material;
                    owner=known ? -2 : parent;
                    ordinal=at+j;
                    words=m;
                }
            }
        }
        // Keep the decrement and the test in one bounded loop. Some WebGL
        // backends evaluate a do/while stack lookup at the previous index.
        for (int j=0;j<=STACK;j++) {
            if (top==0) {
                finished=true;
                break;
            }
            if (shoot>=0 && top==outside) {
                p=origin;
                d=direction;
                inv=inverseDirection(d);
                shoot=-1;
            }
            --top;
            if (intBitsToFloat(pending[top].y)<hit.t) break;
        }
        if (finished) break;
        k=pending[top].x;
    }
    if (visibility || !finished) return finished;
    if (owner>=0) words=shading(fetchScene(owner),ordinal);
    hit.color=decodeShading(words,kind);
    if (hitShoot>=0) {
        hit.n=uintBitsToFloat(fetchScene(hitShoot).xyz)*hit.n.x+uintBitsToFloat(fetchScene(hitShoot+1).xyz)*hit.n.y
             +uintBitsToFloat(fetchScene(hitShoot+2).xyz)*hit.n.z;
        hit.n*=-sign(dot(hit.n,direction));
        hit.tone=uintBitsToFloat(fetchScene(hitShoot+3).y);
    }
    if (pane>=0) paneWords=shading(fetchScene(pane),paneOrdinal);
    if (hit.pane<hit.t) hit.filterColor=vec3(paneWords)/16777215.;
    return true;
}

vec3 cachedBounce(vec3 p,vec3 n) {
    vec3 tc=clamp((p-uGridOrigin)/uGridSpan,vec3(.003,.01,.002),vec3(.997,.99,.998));
    return probeIrradiance(uVolume,tc,n);
}

vec3 vertexLight(uint word) {
    uint c=(word>>6u)-1u;
    return (exp2(vec3(c>>12u,(c>>6u)&63u,c&63u)*(8./63.))-1.)/255.;
}
vec3 incoming(Hit h,vec3 p) {
    vec3 n = normalize(h.n);
    vec4 clip = uClipVP*vec4(p,1.);
    vec3 uvz = .5+.5*clip.xyz/clip.w;
    vec3 result = vec3(0.);
    bool onSurface = false;
    if(clip.w>.042 && max(abs(uvz.x-.5),abs(uvz.y-.5))<.499) {
        ivec2 pixel=ivec2(uvz.xy*vec2(textureSize(uDepth,0)));
        float z = texelFetch(uDepth,pixel,0).r;
        float separation = abs(z-uvz.z)*clip.w*clip.w/.042;
        onSurface=separation<.018+.003*clip.w;
        if (onSurface) result=min(texelFetch(uRaster,pixel,0).rgb,vec3(6.));
    }
    if (!onSurface) {
        bool leaf = h.color.y<0.;
        vec3 albedo=h.color;
        if (leaf) {
            uint rgb=uint(h.color.x)>>1u;
            vec3 q=h.tone*vec3(uvec3(rgb,rgb>>7u,rgb>>14u)&uvec3(127u))/127.;
            albedo=q*q;
        }
        vec3 at=projectSun(p);
        vec3 edge=abs(at-.5);
        bool valley=max(max(edge.x,edge.y),edge.z)>.498;
        vec3 light;
        bool mapped=!leaf && h.color.x>=64.;
        if (mapped) {
            albedo=vec3(uvec3(h.color)&63u)/63.;
            albedo*=albedo;
        }
        if (mapped && h.bary.x>=0.) {
            uvec3 words=uvec3(h.color);
            light=vertexLight(words.x)*(1.-h.bary.x-h.bary.y)
                 +vertexLight(words.y)*h.bary.x+vertexLight(words.z)*h.bary.y;
        } else light=valley ? vec3(.258,.295,.327)*(.88+.27*n.y) : cachedBounce(p+n*.224,n);
        float cosine=dot(n,uSun);
        float nl=leaf ? .12+max(cosine,-.64*cosine) : max(.0,cosine);
        if(nl>0.) {
            if (valley) {
                light += sunColor*nl*valleyLight(p);
            } else {
                vec3 q = projectSun(p+n*sign(cosine)*.021);
                float visible = textureLod(uShadow,vec3(q.xy,q.z-.00006),0.);
                light += sunColor*nl*visible*sunFilter(q);
            }
        }
        result = albedo*light;
    }
    return result;
}

vec3 deltaAt(vec2 uv,vec3 p) {
    float z = textureLod(uDepth,uv,0.).r;
    vec4 q = uInverse*vec4(uv*2.-1.,2.*z-1.,1.);
    return q.xyz/q.w-p;
}

vec3 shorter(vec3 a,vec3 b) {
    return dot(a,a)<dot(b,b) ? a : b;
}

// Move off the geometric surface, independently of the shading normal.
// Choose the contiguous side of each derivative at silhouettes.
vec3 rayOrigin(vec2 uv,vec3 p,vec3 n,bool terrain,float dist) {
    vec3 x=shorter(deltaAt(uv+vec2(uPixel.x,0.),p),-deltaAt(uv-vec2(uPixel.x,0.),p));
    vec3 y=shorter(deltaAt(uv+vec2(0.,uPixel.y),p),-deltaAt(uv-vec2(0.,uPixel.y),p));
    vec3 g=cross(x,y);
    float area=length(g);
    if (area>1.e-11 && dot(g,n)>.42*area) n=g/area;
    float offset=.00115+.000006*dist*dist;
    if (terrain) return p+vec3(0.,.035,0.);
    return p+n*offset;
}

// Importance sample a mixture of cosine and GGX visible normals. Both lobes
// reuse the same intersection. The two weights include the mixture density.
vec3 directionSample(vec3 n,vec3 eye,float rough,vec2 finish,vec3 albedo,
                     vec2 seed,float prob,out vec2 weights) {
    float v=max(.001,dot(n,eye));
    vec3 axis = eye-n*dot(n,eye);
    vec3 x = dot(axis,axis)<1.e-7 ? normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))) : normalize(axis);
    vec3 y = cross(n,x);
    float a=rough*rough, a2=a*a;
    float sv=sqrt(a2+(1.-a2)*v*v);
    // Endpoints select independent cosine and visible-normal estimators.
    bool spec=seed.x<prob;
    float r=sqrt(spec ? seed.x/max(.001,prob) : (seed.x-prob)/max(.001,1.-prob));
    vec2 b=vec2(cos(2.*PI*seed.y),sin(2.*PI*seed.y))*r;
    vec3 d;
    if (spec) {
        vec2 vh=vec2(a*sqrt(max(0.,1.-v*v)),v)/sv;
        b.y=mix(sqrt(max(0.,1.-b.x*b.x)),b.y,.5+.5*vh.y);
        float z=sqrt(max(0.,1.-dot(b,b)));
        vec3 h=normalize(a*((vh.x*z-vh.y*b.y)*x+b.x*y)+max(0.,vh.x*b.y+vh.y*z)*n);
        d=reflect(-eye,h);
    } else {
        d=b.x*x+b.y*y+sqrt(max(0.,1.-dot(b,b)))*n;
    }
    float l=dot(n,d);
    if(l<=0.) { weights=vec2(0.); return d; }
    vec3 h=normalize(eye+d);
    float nh=sat(dot(n,h)), vh=sat(dot(eye,h));
    float t=1.+nh*nh*(a2-1.);
    float density=a2/(t*t*2.*(v+sv));
    float sl=sqrt(a2+(1.-a2)*l*l);
    float g=(v+sv)*l/(sv*l+sl*v);
    float f0=mix(finish.y,lum(albedo),finish.x);
    // Normalization cancels in the weighted estimate. The full GGX energy
    // lookup happens once at composition, saving a sampler for valley shadows.
    float f=mix(f0,1.,fifth(1.-vh))/max(.001,mix(f0,1.,fifth(1.-v)));
    weights=vec2(l,density*g*f)/max(1.e-7,mix(l,density,prob));
    return d;
}

// Only look for blockers close to the receiver. The cached sun map includes
// transparent foliage and distant penumbras outside this contact interval.
vec3 contactDirection(vec2 seed) {
    vec3 x=normalize(cross(uSun,vec3(0.,1.,0.)));
    vec3 y=cross(uSun,x);
    float a=seed.y*2.*PI;
    return normalize(uSun+.00465*sqrt(seed.x)*(x*cos(a)+y*sin(a)));
}

struct Accumulation {
    vec3 diffuse;
    vec3 specular;
    float blocked;
    vec2 mass;
    float age;
};

Accumulation previousSamples(vec3 p,vec3 n,float rough) {
    Accumulation prev=Accumulation(vec3(0.),vec3(0.),0.,vec2(0.),0.);
    vec4 clip=uPrevious*vec4(p,1.);
    if (uReset || clip.w<=.04) return prev;
    vec2 last=.5+.5*clip.xy/clip.w;
    if (max(abs(last.x-.5),abs(last.y-.5))>=.5) return prev;
    ivec2 size=textureSize(uCache,0);
    vec2 pos=last*vec2(size)-.5;
    vec2 f=fract(pos);
    float dist=distance(p,uPreviousPosition);
    // Evaluate geometry confidence before bilinear interpolation so that
    // a foreground edge never acquires the colour of a bright window.
    for(int i=0;i<4;i++) {
        ivec2 o=ivec2(i&1,i>>1);
        ivec2 q=clamp(ivec2(floor(pos))+o,ivec2(0),size-1);
        vec2 b=mix(1.-f,f,vec2(o));
        vec4 old=texelFetch(uCache,q,0);
        vec4 guide=texelFetch(uGuideCache,q,0);
        float confidence=b.x*b.y*(1.-smoothstep(.006+.003*dist,.024+.014*dist,abs(old.w-dist)));
        confidence*=smoothstep(.56,.91,dot(guide.xyz,n))*(1.-smoothstep(.10,.36,abs(guide.w-rough)));
        vec4 gloss=texelFetch(uGlossCache,q,0);
        vec4 moments=texelFetch(uMomentCache,q,0);
        float weight=confidence*moments.z;
        vec2 mass=moments.xy*weight;
        prev.diffuse+=old.rgb*mass.x;
        prev.specular+=gloss.rgb*mass.y;
        prev.blocked+=gloss.w*weight;
        prev.mass+=mass;
        prev.age+=weight;
    }
    return prev;
}

vec3 arriving(Hit h,vec3 origin,vec3 d) {
    vec3 l=h.t<92. ? incoming(h,origin+h.t*d) : d.y>0. ? skyLight(d) : vec3(.04,.034,.018);
    return h.pane<h.t ? l*h.filterColor : l;
}

void main() {
    vec2 uv = (floor(vUv/uPixel)+.5)*uPixel;
    vec4 surface = textureLod(uNormals,uv,0.);
    float z = textureLod(uDepth,uv,0.).r;
    vec4 pos = uInverse*vec4(uv*2.-1.,2.*z-1.,1.);
    vec3 p = pos.xyz/pos.w;
    vec3 incident = p-uOrigin;
    float distanceToEye=length(incident);
    outGloss=vec4(0.);
    outGuide=vec4(0.);
    outMoments=vec4(0.);
    if(surface.a<.04 || surface.a>.99 || z>=1. || distanceToEye>19.) {
        gl_FragColor = vec4(0.);
        return;
    }
    vec3 eye=-incident/distanceToEye;
    vec3 n=normalize(surface.xyz*2.-1.);
    vec4 lit=textureLod(uDiffuse,uv,0.);
    vec4 material=textureLod(uBase,uv,0.);
    vec3 base=(exp2(lit.rgb*8.)-1.)/255.;
    float flags=round(lit.w*255.);
    vec2 seed=fract(vec2(interleave(gl_FragCoord.xy),interleave(gl_FragCoord.yx+9.31))+
                    vec2(.7548776662,.5698402910)*uFrame);
    vec2 weights;
    vec2 finish=unpackFinish(material.a);
    vec3 albedo=material.rgb*material.rgb;
    bool split=distanceToEye<12. && (surface.a<.48 || finish.x>.28);
    float prob=clamp(.055+.55*(1.-surface.a)+.36*finish.x+.14*fifth(1.-sat(dot(n,eye))),.07,.87);
    vec3 d=directionSample(n,eye,surface.a,finish,albedo,seed,split?0.:prob,weights);
    vec3 origin=rayOrigin(uv,p,n,flags>=240.,distanceToEye);
    vec3 radiance=vec3(0.), reflection=vec3(0.);
    float blocked=0.;
    bool contact=mod(flags,16.)>0. && dot(n,uSun)>0. && distanceToEye<10.;
    int rays=contact ? 3 : split ? 2 : 1;
    // The compiler copies the traversal to every call, so one loop serves the diffuse, reflected and sun rays.
    for (int k=0;k<rays;k++) {
        if (k==1 && !split) continue;
        vec2 w=weights;
        if (k==1) d=directionSample(n,eye,surface.a,finish,albedo,fract(seed.yx+vec2(.721,.273)),1.,w);
        if (k==2) d=contactDirection(fract(seed.yx+vec2(.351,.708)));
        float reach=k==2 ? 3.2 : 92.;
        Hit h=Hit(vec3(0.),vec3(0.),reach,vec3(1.),reach,vec2(0.),1.);
        bool traced=(k==2 || w.x>0.) && intersectScene(origin,d,h,k==2);
        if (k==2) {
            blocked=traced ? 1.-smoothstep(1.4,3.2,h.t) : 0.;
            break;
        }
        vec3 light=traced ? arriving(h,origin,d) : vec3(0.);
        if (!traced) w=vec2(0.);
        if (k==0) {
            radiance=light;
            weights=w;
        } else {
            reflection=light;
            weights.y=w.y;
        }
    }
    if (!split) reflection=radiance;
    float intensity=max(.00001,lum(radiance));
    vec3 sampleL=radiance*min(1.,(.145+8.*lum(base))/intensity);
    vec3 sampleG=reflection*min(1.,(.48+30.*lum(base))/max(.00001,lum(reflection)));
    Accumulation prev=previousSamples(p,n,surface.a);
    float parallax=1.-sat(dot(eye,normalize(uPreviousPosition-p)));
    float reuse=exp2(-72.*parallax/(surface.a*surface.a+.02));
    prev.specular*=reuse;
    prev.mass.y*=reuse;
    vec2 mass=prev.mass+weights;
    float age=prev.age+1.;
    vec3 integrated=(prev.diffuse+sampleL*weights.x+base*.001)/(mass.x+.001);
    vec3 specular=(prev.specular+sampleG*weights.y+base*.001)/(mass.y+.001);
    gl_FragColor=vec4(integrated,distanceToEye);
    outGloss=vec4(specular,(prev.blocked+blocked)/age);
    outGuide=vec4(n,surface.a);
    outMoments=vec4(mass/age,min(23.,age),0.);
}
`,C6=`layout(location=1) out vec4 outGloss;
uniform sampler2D uIndirect;
uniform sampler2D uGloss;
uniform sampler2D uGuide;
uniform sampler2D uMoments;
uniform sampler2D uDiffuse;
uniform float uStride;
varying vec2 vUv;

// Seed only the spatial resolve. The temporal cache must retain the raw
// estimate so the baked prior isn't counted again on every frame.
void stabilize(ivec2 q,inout vec3 diffuse,inout vec3 specular) {
    if (uStride>1.) return;
    vec3 moments=texelFetch(uMoments,q,0).xyz;
    vec2 support=moments.z*min(vec2(1.),moments.xy);
    if (min(support.x,support.y)>=10.) return;
    vec2 uv=(vec2(q)+.5)/vec2(textureSize(uIndirect,0));
    vec3 base=(exp2(textureLod(uDiffuse,uv,0.).rgb*8.)-1.)/255.;
    diffuse=mix(base,diffuse,smoothstep(1.,6.,support.x));
    specular=mix(base,specular,smoothstep(1.,10.,support.y));
}

void main() {
    ivec2 here=ivec2(gl_FragCoord.xy);
    vec4 center=texelFetch(uIndirect,here,0);
    outGloss=texelFetch(uGloss,here,0);
    if (center.a<=.001) { gl_FragColor=vec4(0.); return; }
    vec4 ng=texelFetch(uGuide,here,0);
    ivec2 edge=textureSize(uIndirect,0)-1;
    float tolerance=.009+.007*center.a*uStride;
    vec3 total=vec3(1.);
    vec3 sum=center.rgb;
    vec4 gloss=outGloss;
    stabilize(here,sum,gloss.rgb);
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) {
        if(i==0 && j==0) continue;
        ivec2 q=clamp(here+ivec2(i,j)*int(uStride),ivec2(0),edge);
        vec4 neighbor=texelFetch(uIndirect,q,0);
        vec4 g=texelFetch(uGuide,q,0);
        vec4 reflected=texelFetch(uGloss,q,0);
        stabilize(q,neighbor.rgb,reflected.rgb);
        float nd=max(.0,1.-dot(ng.xyz,g.xyz));
        float delta=abs(center.a-neighbor.a)/tolerance;
        float radius=float(i*i+j*j);
        float w=exp2(-.75*radius-delta-nd*10.);
        float spec=w*exp2(-(3.+13.*(1.-ng.a))*nd-9.*abs(ng.a-g.a));
        float sun=uStride<1.5 ? w*exp2(-1.8*radius) : 0.;
        total+=vec3(w,spec,sun);
        sum+=neighbor.rgb*w;
        gloss+=reflected*vec4(vec3(spec),sun);
    }
    gl_FragColor=vec4(sum/total.x,center.a);
    outGloss=gloss/total.yyyz;
}
`,$=e=>({value:e}),w6=133,T6=8,E6=2,eb=`const float transmissionTile = ${16 .toFixed(1)};
const float PI = 3.14159265;
uniform vec3 sunColor;
uniform vec3 uSun;
uniform float uTime;
uniform float uFrame;
uniform sampler2D uSky;
uniform sampler2D uResponse;
uniform highp sampler2DShadow uShadow;
uniform highp sampler2DShadow uWoodsShadow;
uniform sampler2D uTransmission;
uniform vec4 uTransmissionRect;
uniform float uTransmissionTiles;
uniform mat4 uSunVP;
uniform mat4 uWoodsVP;
uniform float uShadowAspect;
uniform float uTexel;
float sat(float a) { return clamp(a,0.,1.); }
float lum(vec3 a) { return dot(a,vec3(.2126,.7152,.0722)); }
float fifth(float x) { float y=x*x; return y*y*x; }

struct Response {
    vec3 f0;
    vec3 diffuse;
    vec3 glossy;
    vec3 multiple;
    float mean;
};

// Dielectrics need fine resolution around 0.04. Reserve the upper three
// quarters of the byte for partially oxidised metal with a 0.04 substrate.
float packFinish(float metal,float dielectric) {
    return metal>0. ? (64.+191.*metal)/255. : min(63.,1000.*dielectric)/255.;
}
vec2 unpackFinish(float packedValue) {
    float x=round(packedValue*255.);
    return x>=64. ? vec2((x-64.)/191.,.04) : vec2(0.,x*.001);
}

// Integrate the missing GGX bounces with the same visibility function used
// by the sun. A unit white conductor returns unit radiance in a white furnace.
Response materialResponse(vec3 color,float rough,vec2 finish,float nv) {
    vec4 e = textureLod(uResponse,vec2(nv,rough),0.);
    vec3 f0 = mix(vec3(finish.y),color,finish.x);
    vec3 f = f0+(1.-f0)*(1./21.);
    vec3 glossy = f0*e.x+(1.-f0)*e.y;
    vec3 multiple = f*f*e.z*(1.-e.x)/(1.-f*(1.-e.z));
    float diffuse = (1.-finish.x)*(1.-mix(e.y,e.x,finish.y));
    return Response(f0,color*diffuse,glossy,multiple,e.z);
}

vec3 indirectResponse(Response r) {
    return r.diffuse+r.glossy+r.multiple;
}
// The volume stores energy E, then 2E+M for the moment M along each axis.
vec3 probeIrradiance(highp sampler3D volume,vec3 tc,vec3 n) {
    tc.z*=.25;
    vec3 energy=textureLod(volume,tc,0.).rgb;
    mat3 moment=mat3(textureLod(volume,tc+vec3(0.,0.,.25),0.).rgb,
                     textureLod(volume,tc+vec3(0.,0.,.5),0.).rgb,
                     textureLod(volume,tc+vec3(0.,0.,.75),0.).rgb);
    return max(.08*energy,energy*(1.-2.*(n.x+n.y+n.z))+moment*n);
}
float interleave(vec2 p) {
    vec3 h = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    h += dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
}
vec3 skyLight(vec3 d) {
    float v = asin(clamp(d.y,0.,1.))*0.63662;
    float offset = atan(uSun.z,uSun.x)*0.159155;
    vec2 uv = vec2(atan(d.z,d.x)*0.159155+.5-offset,v);
    return textureLod(uSky,uv,0.).rgb;
}
vec3 projectSun(vec3 p) {
    return (uSunVP*vec4(p,1.)).xyz*.5+.5;
}
vec3 projectValley(vec3 p) {
    vec3 q=(uWoodsVP*vec4(p,1.)).xyz*.5+.5;
    q.z-=.62/float(textureSize(uWoodsShadow,0).x);
    return q;
}
float valleyLight(vec3 p) {
    return textureGrad(uWoodsShadow,projectValley(p),vec2(0.),vec2(0.));
}
vec3 sunFilter(vec3 q) {
    // Count from the first texel centre, so a tile holds the whole bilinear footprint.
    vec2 st=q.xy*uTransmissionRect.xy+uTransmissionRect.zw-.5;
    vec2 tile=floor(st/transmissionTile);
    if (any(lessThan(tile,vec2(0.))) || any(greaterThanEqual(tile,vec2(uTransmissionTiles)))) return vec3(1.);
    // The first rows hold the slot of every tile. Row zero marks clear air.
    vec2 slot=texelFetch(uTransmission,ivec2(tile),0).xy;
    if (slot.y==0.) return vec3(1.);
    vec2 texel=slot*(transmissionTile+1.)+st-tile*transmissionTile+.5;
    vec4 pane = textureLod(uTransmission,texel/vec2(textureSize(uTransmission,0)),0.);
    return q.z > pane.a + .00045 ? pane.rgb : vec3(1.);
}
vec3 sunVisibility(vec3 p, vec3 n) {
    float incidence = sat(dot(n,uSun));
    float texelWorld = uTexel / (.5*length(vec3(uSunVP[0].x,uSunVP[1].x,uSunVP[2].x)));
    vec3 q = projectSun(p + n * texelWorld * (.78*(1.-incidence)+.105));
    if (max(abs(q.x-.5),abs(q.y-.5)) > .498) {
        #if defined(CANOPY) || defined(BARK)
            return vec3(valleyLight(p));
        #else
            return vec3(1.);
        #endif
    }
    float bias = uTexel*(.21+.43*(1.-incidence))/uShadowAspect;
    #ifdef WATER
        // Keep the sampling pattern fixed on the horizontal receiver as waves pass.
        float jitter = .5;
    #else
        float jitter = fract(interleave(gl_FragCoord.xy)+uFrame*.618034);
    #endif
    float a = jitter*6.283;
    vec2 h = vec2(cos(a),sin(a));
    mat2 rotate = mat2(-.73737,.67549,-.67549,-.73737);
    // Sixteen-bit maps may round the reference too. Half a step keeps ties from lighting contacts.
    float z = q.z - bias + .5/65535.;
    // Project each filter tap onto the receiver plane, including grazing slopes.
    vec3 plane = mat3(uSunVP)*n;
    vec2 slope = -plane.xy*sign(plane.z)/(max(abs(plane.z),.003)*uShadowAspect*uShadowAspect);
    // The integral of occluded area over depth gives mean blocker separation.
    // Compare taps provide bilinear coverage as well as the search distribution.
    float covered = 0., moment = 0.;
    float reach = 8.*uTexel/(.00465*uShadowAspect);
    // ANGLE lowers shadow comparisons to implicit derivatives inside loops.
    #pragma unroll_loop_start
    for ( int i = 0; i < 8; i ++ ) { {
        float u = (float(UNROLLED_LOOP_INDEX)+.5)*.125;
        vec2 uv = q.xy + h*(uTexel*sqrt(1.+8.*u));
        float depth = z+dot(slope,uv-q.xy);
        covered += 1.-textureLod(uShadow,vec3(uv,depth),0.);
        moment += 1.-textureLod(uShadow,vec3(uv,depth-reach*u),0.);
        h = rotate*h;
    } }
    #pragma unroll_loop_end
    float radius = uTexel*clamp(8.*moment/max(.8,covered),1.08,8.);
    float shadow = 0.;
    int taps = radius < 1.95*uTexel ? 12 : 32;
    #ifdef WATER
        radius = max(radius,2.15*uTexel);
        taps = 32;
    #endif
    float inv = 1./float(taps);
    #pragma unroll_loop_start
    for ( int i = 0; i < 32; i ++ ) { if (UNROLLED_LOOP_INDEX<taps) {
        float r = radius*sqrt((float(UNROLLED_LOOP_INDEX)+.5)*inv);
        float depth = z+dot(slope,r*h);
        shadow += textureLod(uShadow,vec3(q.xy + r*h,depth),0.);
        h = rotate*h;
    } }
    #pragma unroll_loop_end
    if (shadow==0.) return vec3(0.);
    // Integrate the pane over the penumbra, without jittering its whole pattern.
    vec3 dx = vec3(h*min(1.34*uTexel,.58*radius),0.);
    vec3 dy = vec3(-dx.y,dx.x,0.);
    return (sunFilter(q+dx)+sunFilter(q-dx)+sunFilter(q+dy)+sunFilter(q-dy))*(.25*shadow*inv);
}
`,tb=`const int airSide = ${T6};
const int airRows = ${E6};
uniform vec2 uAirTile;
uniform vec2 uAirJitter;
const int airCount = airSide*airSide;

// Quadratic spacing gives the first few metres the finest depth resolution.
float layerDepth(float s) {
    float t = s*(36./float(airCount));
    return .05*t*(t+6.);
}

uniform sampler2D uAir;
// Stagger adjacent depth slices so their interpolation seams never line up.
vec2 sliceOffset(float layer) {
    return fract((layer+.5)*vec2(.75487767,.56984029))-.5;
}
vec3 throughAir(vec3 color, vec2 uvScreen, float dist) {
    float tmax = min(dist,layerDepth(float(airCount)));
    // Sample at texel centres to keep bilinear filtering inside each tile.
    vec2 pixel = (uvScreen+uAirJitter)*(uAirTile-1.);
    vec3 scatter = vec3(0.);
    float transmittance = 1.;
    float start = 0.;
    float entered = tmax;
    for(int i=0;i<airCount;i++){
        if(entered<=0.) break;
        float end = layerDepth(float(i+1));
        float span = end-start;
        // Integrate a linear crossfade at each boundary in metres. Adjacent
        // contributions sum to the actual ray length even for unequal spans.
        float fade = i==airCount-1 ? 0. : .45*span;
        float d = tmax-end;
        float remaining = max(0.,d);
        if(abs(d)<fade) remaining = (d+fade)*(d+fade)/ (4.*fade);
        vec2 tile = vec2(float(i%airSide),float(i/airSide));
        vec2 uv = (clamp(pixel-sliceOffset(float(i)),vec2(0.),uAirTile-1.)+.5)/uAirTile;
        vec4 cell = textureLod(uAir,(tile+uv)/float(airSide),0.);
        cell *= sat((entered-remaining)/span);
        start = end;
        entered = remaining;
        scatter += transmittance*cell.rgb;
        transmittance *= 1.-cell.a;
    }
    return scatter+color*transmittance;
}
`,nb=164,rb=5;function ib(){let t=new Uint8Array(1048576);for(let e=0;e<262144;e++){let n=e%512/512,r=Math.floor(e/512)/512;for(let i=0;i<3;i++){let a=0,o=.52;for(let e=4<<i;e<=512;e*=2){let t=n*e+41*i,s=r*e+34,c=n*n*(3-2*n),l=r*r*(3-2*r);a+=o*((1-l)*((1-c)*_y(t,s)+c*_y(t-e,s))+l*((1-c)*_y(t,s-e)+c*_y(t-e,s-e))),o*=.486}t[e*4+i]=Math.round(255*Math.min(1,Math.max(0,(a-.5)*1.68+.51)))}t[e*4+3]=255}let n=new ys(t,512,512);return n.minFilter=l,n.magFilter=o,n.generateMipmaps=!0,n.wrapS=n.wrapT=e,n.needsUpdate=!0,n}var ab=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy,1.,1.);
  }`,ob=`
  layout(location=1) out vec4 outNormal;
  layout(location=2) out vec4 outDiffuse;
  layout(location=3) out vec4 outBase;
  varying vec2 vUv;
  uniform mat4 uSkyInverse;
  uniform vec3 uEye;
  uniform float uClip;
  void main() {
    vec4 p = uSkyInverse*vec4(vUv*2.-1.,1.,1.);
    vec3 dir = normalize(p.xyz-uEye*p.w);
    vec3 color = skyLight(dir);
    float angle = length(dir-uSun);
    float edge = max(.00018,.6*fwidth(angle));
    float disk = 1.-smoothstep(.00465-edge,.00465+edge,angle);
    float aureole = .48/(1.+2200.*angle*angle);
    color += sunColor*(19.*disk+aureole);
    gl_FragColor = vec4(color,uClip>0. ? layerDepth(float(airCount)) : 1.);
    outNormal=vec4(0.);
    outDiffuse=vec4(0.);
    outBase=vec4(0.);
  }`,sb=`
  uniform sampler2D uImage;
  uniform sampler2D uLast;
  uniform float uStep;
  uniform float uReset;
  varying vec2 vUv;
  void main() {
    float sum = 0., total = 0.;
    vec2 tint = vec2(0.);
    float support = 0.;
    for(int j=0;j<12;j++) for(int i=0;i<18;i++) {
      vec2 q = (vec2(float(i),float(j))+.5)/vec2(18.,12.);
      vec3 c = texture(uImage,q).rgb;
      vec2 d = q-.5;
      float weight = exp(-5.4*dot(d,d));
      float l = dot(c,vec3(.2126,.7152,.0722));
      sum += log2(clamp(l,.000051,1.2))*weight;
      total += weight;
      vec2 chroma = log2((max(c.rb,vec2(0.))+.00035)/(max(0.,c.g)+.00035));
      float neutral = weight*smoothstep(.0004,.006,l)*(1.-smoothstep(.24,.92,l))
                    * (1.-smoothstep(1.1,2.4,length(chroma)));
      tint += neutral*chroma;
      support += neutral;
    }
    float mean = exp2(sum/total);
    float goal = log2(clamp(.18/pow(mean,.735),.58,146.));
    vec3 last = texture(uLast,vec2(.5)).rgb;
    float prev = log2(max(.001,last.r));
    float delta = goal-prev;
    float rate = (delta>0. ? 1.14 : 2.71)+.3*min(abs(delta),5.);
    float adapted = mix(prev,goal,max(1.-exp(-rate*uStep),uReset));
    // Adapt to midtone illuminants slowly so a passing stained pane cannot set white balance.
    vec2 shift = clamp(-tint/max(support,.26*total),vec2(-.48,-.28),vec2(.29,.77));
    vec2 balance = exp2(shift*mix(.12,.68,smoothstep(.1,2.8,goal)));
    balance = mix(last.gb,balance,max(1.-exp(-1.1*uStep),uReset));
    gl_FragColor=vec4(exp2(adapted),balance,1.);
  }`;function cb(e=!1,t=1){let n=new nr(1,1,{count:t,type:_,depthBuffer:e,minFilter:o,magFilter:o,generateMipmaps:!1});for(let i=1;i<t;i++){let t=n.textures[i];e&&(t.type=u),t.minFilter=t.magFilter=r}return n}function lb(e,t=null){let n=new nr(1,1,{depthBuffer:t!==null,depthTexture:t});return n.textures=e,n}function ub(){this.array=null}var db=e=>new Set([e.index,...Object.values(e.attributes)].filter(Boolean).map(e=>e.data??e));function fb(e){e.onUpdate=()=>{e.source.data=null,e.mipmaps.length=0}}function pb(e,t){return new nd({uniforms:t,vertexShader:ab,fragmentShader:e,depthWrite:!1,depthTest:!1,toneMapped:!1})}function mb(e,t){return t.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse)}function hb(e,t,n,r){let i=r.length/6,a=new tc(t,n,i);a.name=e,a.renderOrder=3,a.frustumCulled=!1;let o=new Y,s=new fi;for(let e=0,t=0;e<i;e++,t+=6){let n=r[t+3];o.makeRotationY(r[t+4]).multiplyScalar(n),o.elements[15]=1,o.setPosition(r[t],r[t+1],r[t+2]),a.setMatrixAt(e,o),a.setColorAt(e,s.setScalar(r[t+5]))}a.instanceMatrix.setUsage(mt),a.instanceColor.setUsage(mt);let c=a.instanceMatrix.array.slice(),l=new Int32Array(i);return a.gather=(e,t)=>{let n=0,o=i,{x:s,y:u,z:d}=e.position;for(let e=0,a=0;e<i;e++,a+=6){let i=r[a],c=r[a+1],f=r[a+2],p=(i-s)**2+(f-d)**2+(c-u)**2;if(p>324||p>(8.5+r[a+3]*19.5)**2)continue;let m=!0,h=r[a+3]*1.67+.18;for(let e=0;e<4;e++){let n=t[e],r=n.normal;if(r.x*i+r.y*c+r.z*f+n.constant<-h){m=!1;break}}m&&(p<64?l[n++]=e:l[--o]=e)}let f=n+i-o;for(let e=0;e<f;e++){let t=l[e<n?e:o+e-n];for(let n=0;n<16;n++)a.instanceMatrix.array[e*16+n]=c[t*16+n];let i=r[t*6+5];a.instanceColor.setXYZ(e,i,i,i)}if(a.fullCount=f,a.count=n,a.visible=f>0,f)for(let e of[a.instanceMatrix,a.instanceColor])e.clearUpdateRanges(),e.addUpdateRange(0,f*e.itemSize),e.needsUpdate=!0},a}function gb(e,t){let n=0,r=1/t;for(;e>0;)n+=e%t*r,e=Math.floor(e/t),r/=t;return n-.5}function _b(e){let t=[];for(let{name:n,geometry:r}of e){if(n!==`water`)continue;let{position:e}=r.attributes;for(let n=0;n<e.count;n++){if(Math.abs(e.getY(n)-.525)>.005)continue;let r=new K().fromBufferAttribute(e,n),i=t.find(e=>e[0].distanceToSquared(r)<16);i?i.push(r):t.push([r])}}return t.map(e=>new oo().setFromPoints(e))}var vb=class{constructor(e,t){let n=new T1({canvas:e,context:t.gl});if(!n.extensions.has(`EXT_color_buffer_float`))throw Error(`HDR_COLOR_BUFFER`);this.renderer=n,n.info.autoReset=!1,ev(n,t.scattering,t.gloss),this.scene=new mi,this.camera=new sf(62,1,.042,310),this.mirror=this.camera.clone(),this.screen=new cf(-1,1,1,-1,0,1),this.eye=new K,this.jitter=new G,this.frame=0,this.time=0,this.reset=!0,this.tex=t.textures;let r=new dc(1,1,h),i=cb(!0,4);i.depthTexture=r,this.history=[i,cb()],this.hdr=[i,lb([this.history[1].texture,...i.textures.slice(1)],r)],this.history[0]=lb([i.texture]),this.air=cb(),this.airSamples=cb(),this.airLayers=cb(),this.rayScale=0,this.rayHistory=[cb(!1,4),cb(!1,4)],this.filtered=cb(!1,2),this.resolved=this.rayHistory.map(e=>lb(e.textures.slice(0,2))),this.rayAge=0,this.reflection=cb(!0),this.nave=cb(!0),this.reflection.depthTexture=this.nave.depthTexture=r;let a=ly.filter(e=>e[4]);this.naveHeight=a[0][4],this.navePools=a.map(s6),this.naveBounds=this.navePools.reduce((e,t)=>e.union(t),new na),this.mirrorFrustum=new ac,this.excluded=[],this.naveVisible=!1,this.lastNave=!1,this.mirrorAt=-1,this.mirrorEye=new K,this.mirrorAngle=new dn,this.basin=cb(!0);let o=n.getContext(),s=o.getInternalformatParameter(o.RENDERBUFFER,o.RGBA16F,o.SAMPLES);this.basin.samples=s.includes(4)?4:s.includes(2)?2:0,this.basin.resolveDepthBuffer=!1,this.basins=_b(t.batches),this.water=new u2(t.batches),this.exposure=[cb(),cb()],this.scales=Array.from({length:6},()=>cb()),this.scatter=this.scales.slice(1).map(()=>cb()),this.u={uSun:$(new K(...v0.sun).normalize()),sunColor:$(new K(...v0.radiance)),uSunVP:$(new Y),uShadowAspect:$(nb/w6),uWoodsVP:$(new Y),uWoodsShadow:$(null),uGridOrigin:$(new K(...v0.origin)),uGridSpan:$(new K(...v0.size).multiplyScalar(v0.spacing)),uShadow:$(null),uTransmission:$(null),uTexel:$(0),uSky:$(this.tex.evening),uTransmissionRect:$(new er(1,1,0,0)),uTransmissionTiles:$(0),uScatterGrid:$(t.scattering),uVolume:$(t.irradiance),uWeather:$(ib()),uMoss:$(this.tex.moss),uResponse:$(this.tex.response),uDiffuseAtlas:$(t.lighting.map),uGroundRect:$(t.lighting.ground),uMomentRow:$(t.lighting.moments),uWear:$(this.tex.wear),uErosion:$(this.tex.erosion),uPools:$(a.map(([e,t,n,r])=>new er(e,t,1/n,1/r))),uTime:$(0),uFrame:$(0),uClip:$(-1e3),uDirt:$(this.tex.dirt),uDirtN:$(this.tex[`dirt-n`]),uEdge:$(this.tex.edge),uEdgeN:$(this.tex[`edge-n`]),uReflection:$(this.reflection.texture),uMirrorVP:$(new Y),uNave:$(this.nave.texture),uNaveVP:$(new Y),uNaveHeight:$(this.naveHeight),uBasin:$(this.basin.texture),uBasinVP:$(new Y),uBasinCenter:$(new K),uFountain:$(new G(...sy)),uRings:$(this.water.rings),uPixel:$(new G),uFocal:$(1),uDepth:$(r),uJitterDelta:$(new G),uInverse:$(new Y),uPrevious:$(new Y),uPreviousPosition:$(new K),uOrigin:$(this.camera.position),uNormals:$(i.textures[1]),uDiffuse:$(i.textures[2]),uBase:$(i.textures[3]),uIndirect:$(null),uRayWeight:$(0),uGloss:$(null),uGuide:$(null),uAirTile:$(new G),uAirBand:$(0),uAir:$(this.airLayers.texture),uAirJitter:$(this.jitter),uSkyInverse:$(new Y),uEye:$(this.eye)},this.materials=new Map,this.panes=new ai,this.scene.add(this.panes);let c=r4(t.details?[]:t.batches);t.details||n6(t.batches),this.u.uVitreous=$(t.store.fromCanvas(c.texture.image,c.texture.anisotropy)),n.resetState(),this.u.uBehindGlass=$(null);let l=t.details?[]:[w3(),...y3()],u=t.shoots??Cy(t.batches);this.meshes=[...t.batches,c,...l].map(({name:e,geometry:t})=>{this.materials.has(e)||this.materials.set(e,this.surface(e));let{geometry:n,matrix:r}=i6(t),i=new gs(n,this.materials.get(e));return i.matrixAutoUpdate=!1,i.matrix.copy(r),i.updateMatrixWorld(!0),n.computeBoundingBox(),i.bounds=n.boundingBox.clone().applyMatrix4(r).expandByScalar(.042),i.name=e,i.renderOrder=i0.has(e)?3:e===`water`?5:1,(e===`glass`?this.panes:this.scene).add(i),i});for(let e of u)e.material=this.materials.get(`folium`),this.meshes.push(e),this.scene.add(e);this.frustum=new ac,this.plants=[];for(let{name:e,geometry:n}of t.botany){let r=t.plants.get(e);if(!r)continue;this.materials.has(e)||this.materials.set(e,this.surface(e));let i=hb(e,n,this.materials.get(e),r);this.meshes.push(i),this.plants.push(i),this.scene.add(i)}for(let e of[this.tex.response,this.tex.evening,t.lighting.map,t.irradiance,t.scattering,t.gloss])e&&fb(e);let d=this.meshes.filter(e=>e.name===`ground`);for(let e of this.meshes)if(!(e.isInstancedMesh||d.includes(e)))for(let t of db(e.geometry))t.onUpload(ub);let f=new yu(2,2);this.computeShadowMap(),t.store.dispose();for(let e of d)this.scene.remove(e),e.geometry.dispose();this.meshes=this.meshes.filter(e=>!d.includes(e)),this.ground=m2(this.scene,t.batches,this.materials.get(`ground`),t.soil);for(let e of d)for(let t of db(e.geometry))ub.call(t);t.batches.length=0;let p=new gs(f,pb(eb+tb+ob,this.u));p.material.depthTest=!0,p.frustumCulled=!1,p.renderOrder=4,this.scene.add(p),t.rays&&(this.trace=pb(eb+S6,{...this.u,uRaster:this.u.uBehindGlass,uScene:$(ay(new Uint32Array(16384))),uRoot:$(0),uCache:$(null),uClipVP:$(new Y),uReset:$(!0),uGlossCache:$(null),uGuideCache:$(null),uMomentCache:$(null)}),this.trace.defines.STACK=t.rays.depth+1,this.denoise=pb(C6,{...this.u,uStride:$(1),uMoments:$(null)})),this.scattering=pb(eb+tb+g6+_6,this.u),this.airFilter=pb(h6,{uAirTile:this.u.uAirTile,uAirBand:this.u.uAirBand,uSamples:$(this.airSamples.texture)}),this.aerialPass=pb(eb+tb+v6,{...this.u,uColor:this.u.uBehindGlass,uGlossGrid:$(t.gloss),uSupport:$(null)}),this.historyAge=0,this.temporalPass=pb(y6,{...this.u,uCurrent:$(this.air.texture),uHistory:$(null),uWeight:$(0),uJitter:$(this.jitter),uReproject:$(new Y)}),this.adaptation=pb(sb,{uImage:$(null),uLast:$(null),uStep:$(0),uReset:$(1)});let m=$(null);this.glarePass=pb(x6,{uExposure:m,uSource:$(null),uWide:$(null),uLevel:$(0),uDisc:$(new er),uFrameImage:$(null)}),this.presentation=pb(b6,{...this.u,uImage:$(null),uExposure:m,uInterior:$(0),uScatter:$(this.scatter[0].texture),uGhost:$(this.scales[4].texture)}),this.quad=new gs(f,this.presentation),this.quad.frustumCulled=!1}surface(e){let[t,n,r,i,a,o]=r0[e],s={};i0.has(e)&&(s.FOLIAGE=1),e===`grass`&&(s.GRASS=1),e===`folium`&&(s.FOLIUM=1),e===`forest`&&(s.DISTANT=1),e===`hillside`&&(s.HILLSIDE=1),(e===`leaves`||e===`forest`)&&(s.CANOPY=1),e===`water`&&(s.WATER=1),e===`glass`&&(s.GLASS=1),e===`hemp`&&(s.HEMP=1),(e===`wool`||e===`linen`)&&(s.TEXTILE=1),e===`wool`&&(s.WOOL=1),e===`moss`&&(s.MOSS=1),e===`rock`&&(s.ROCK=1),e===`bark`&&(s.BARK=1),(e===`steel`||e===`iron`)&&(s.FERROUS=1),e===`leather`&&(s.LEATHER=1),(e===`blade`||e===`petal`)&&(s.HERB=1),e===`petal`&&(s.PETAL=1),e===`ground`&&(s.TERRAIN=1),[`carved`,`stone`,`brick`,`rock`,`rubble`].includes(e)&&(s.MASONRY=1),e===`stone`&&(s.BLOCKS=1),e===`carved`&&(s.CARVED=1),e===`vault`&&(s.VAULT=1),e===`plaster`&&(s.PLASTER=1),[`wood`,`oak`,`plank`,`willow`,`floorboard`].includes(e)&&(s.TIMBER=1),e===`clay`&&(s.CLAY=1),e===`roof`&&(s.TERRACOTTA=1),e===`paving`&&(s.PAVING=1,s.POOL_COUNT=this.u.uPools.value.length);let c=e===`brass`?.64:e===`steel`?.91:e===`iron`?.46:0,l=[`plaster`,`rubble`,`stone`,`carved`,`brick`,`rock`,`linen`].includes(e)?1:.51,u=e===`stone`?`ashlar`:e===`carved`?`rock`:`roughcast`,d={limestone:.038,plaster:.024,timber:.004}[t]??0,f=new nd({name:e,defines:s,uniforms:{...this.u,uMap:$(this.tex[t]),uNormal:$(this.tex[t+`-n`]??null),uSecondary:$(this.tex[u]),uSecondaryN:$(this.tex[u+`-n`]),uProfile:$(this.tex[t+`-h`]??null),uReliefDepth:$(d),uHeight:$(this.tex[e===`paving`?`paving-h`:`height`]),uAlbedo:$(new fi().setHex(i,V)),uRepeat:$(new G(n,r)),uPbr:$(new G(a??0,o??0)),uMaterial:$(new K(c,l,+(e===`linen`)))},vertexShader:p6,fragmentShader:eb+tb+g6+m6,side:2,toneMapped:!1,transparent:e===`water`||e===`glass`,forceSinglePass:!0,depthWrite:e!==`glass`});return e===`glass`&&(f.blending=5,f.blendSrc=204,f.blendDst=205,f.blendSrcAlpha=200,f.blendDstAlpha=201),f.defaultAttributeValues.aLight=[0,0],f}computeShadowMap(){let e=this.renderer,t=Math.min(e.capabilities.maxTextureSize,innerWidth<820?4096:8192),n=new cf(-66.5,w6/2,w6/2,-66.5,.01,nb),r=new K(3,7,-27);n.position.copy(r).addScaledVector(this.u.uSun.value,82),n.lookAt(r),n.updateMatrixWorld(),mb(n,this.u.uSunVP.value);let i=e.getContext(),a=(t,n)=>{let r=new dc(t,t,p);r.compareFunction=515,r.minFilter=r.magFilter=o,r.needsUpdate=!0,e.initTexture(r);let a=i.createFramebuffer();e.state.bindFramebuffer(i.FRAMEBUFFER,a),i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,e.properties.get(r).__webglTexture,0),i.drawBuffers([i.NONE]);let s=new nr(t,t);return e.setRenderTargetFramebuffer(s,a),e.setRenderTarget(s),e.render(this.scene,n),e.setRenderTarget(null),i.deleteFramebuffer(a),r},s=new id({side:2});s.colorWrite=!1;let c=new Map;for(let e of this.meshes)if((e.name===`glass`||e.name===`water`)&&(e.visible=!1),i0.has(e.name)){if(!c.has(e.name)){let t=e.material.uniforms.uMap.value;c.set(e.name,new id({map:t,alphaTest:.38,side:2,colorWrite:!1}))}e.material=c.get(e.name)}else e.material=s;this.u.uShadow.value=a(t,n);let l=new cf(-171,171,171,-171,.01,400),u=new K(4,25,-14);l.position.copy(u).addScaledVector(this.u.uSun.value,200),l.lookAt(u),l.updateMatrixWorld(),mb(l,this.u.uWoodsVP.value),this.u.uWoodsShadow.value=a(t/2,l);let d=new nd({side:2,uniforms:{uVitreous:this.u.uVitreous},vertexShader:p6,fragmentShader:`
        varying vec4 vTint;
        varying vec2 vUv;
        uniform sampler2D uVitreous;
        void main(){
          vec3 t = max(vec3(.005),.934*pow(vTint.rgb,vec3(1.65)));
          if(vTint.r==0.){
            vec4 pane = texture(uVitreous,vUv);
            if(pane.a<.47) discard;
            t = pow(pane.rgb,vec3(1.6));
          }
          gl_FragColor = vec4(t,gl_FragCoord.z);
        }`});for(let e of this.meshes)e.visible=e.name===`glass`,e.visible&&(e.material=d);let f=new na;for(let e of this.panes.children)f.union(e.geometry.boundingBox.clone().applyMatrix4(e.matrixWorld).applyMatrix4(n.matrixWorldInverse));if(!f.isEmpty()){let{min:e,max:t}=f.expandByScalar(.4),r=t.x-e.x,i=t.y-e.y;this.u.uTransmissionRect.value.set(w6/r,w6/i,(-66.5-e.x)/r,(-66.5-e.y)/i),n.left=e.x,n.right=t.x,n.bottom=e.y,n.top=t.y,n.updateProjectionMatrix()}let m=t*3/8,h=new nr(m,m,{type:_});e.setRenderTarget(h),e.setClearColor(0xffffff,1),e.render(this.scene,n),e.setClearColor(0,1),this.u.uTransmission.value=f6(m,(e,t,n)=>i.readPixels(0,e,m,t,i.RGBA,i.FLOAT,n)),this.u.uTransmissionTiles.value=m/16,this.u.uTransmissionRect.value.multiplyScalar(m),e.setRenderTarget(null),h.dispose();for(let e of this.meshes)e.material=this.materials.get(e.name),e.visible=!0;for(let e of c.values())e.dispose();s.dispose(),d.dispose(),this.u.uTexel.value=1/t}resize(e,t,n=1){let r=Math.min(devicePixelRatio,Math.sqrt(3456e3/(e*t)))*n,i=Math.max(2,Math.round(e*r)),a=Math.max(2,Math.round(t*r));this.renderer.setSize(i,a,!1);for(let e of[...this.hdr,this.air,...this.history,this.reflection,this.nave])e.setSize(i,a);for(let[e,t]of this.scales.entries()){let n=2**(e+1);t.setSize(Math.ceil(i/n),Math.ceil(a/n)),this.scatter[e]?.setSize(t.width,t.height)}if(this.rayScale=this.trace?Math.min(.5,Math.sqrt(518400/(i*a))):0,this.trace)for(let e of[...this.rayHistory,this.filtered,...this.resolved])e.setSize(Math.max(1,Math.round(i*this.rayScale)),Math.max(1,Math.round(a*this.rayScale)));let o=this.u.uAirTile.value.set(Math.ceil(i/6)+1,Math.ceil(a/6)+1);this.airSamples.setSize(T6*o.x,E6*o.y),this.airLayers.setSize(T6*o.x,T6*o.y),this.basin.setSize(Math.min(1536,Math.ceil(i*.8)),Math.min(1024,Math.ceil(a*.8)));for(let e of[...this.hdr,...this.history,...this.trace?[...this.rayHistory,...this.resolved]:[]])this.renderer.initRenderTarget(e);this.camera.aspect=e/t,this.camera.fov=e<t?76:67,this.camera.updateProjectionMatrix(),this.u.uPixel.value.set(1/i,1/a),this.u.uFocal.value=a*this.camera.projectionMatrix.elements[5]*.5,this.reset=!0}async prepare(e){let{renderer:t}=this,n=new mi,{trace:r,denoise:i,scattering:a,airFilter:o,aerialPass:s,temporalPass:c,adaptation:l,glarePass:u}=this;for(let e of[r,i,a,o,s,c,l,u])e&&n.add(new gs(this.quad.geometry,e));t.setRenderTarget(this.air);let d=[t.compileAsync(n,this.screen),t.compileAsync(this.scene,this.camera)];if(t.setRenderTarget(null),this.quad.material=this.presentation,await Promise.all([...d,t.compileAsync(this.quad,this.screen)]),this.render(0),e){let{uScene:t,uRoot:n}=this.trace.uniforms,{texture:r,root:i}=await e.buffers;t.value.dispose(),fb(r),t.value=r,n.value=i}this.frame=0,this.reset=!0}drawScene(e,t){mb(e,this.u.uSkyInverse.value).invert(),this.eye.copy(e.position),this.renderer.setRenderTarget(t),this.renderer.render(this.scene,e)}reflect(e,t,n,r){let{mirror:i,camera:a}=this;if(c6(a,i,e),r){let{x:t,z:a}=r.center,o=r.radius*1.052,s=mb(i,n).elements,c=1,l=-1,u=-1,d=1;for(let n=0;n<16;n++){let r=n*Math.PI/8,i=t+Math.sin(r)*o,f=a+Math.cos(r)*o,p=Math.max(.01,s[3]*i+s[7]*e+s[11]*f+s[15]),m=(s[0]*i+s[4]*e+s[8]*f+s[12])/p,h=(s[1]*i+s[5]*e+s[9]*f+s[13])/p;c=Math.min(c,m),l=Math.max(l,m),d=Math.min(d,h),u=Math.max(u,h)}if(c=Math.max(-1.03,c),l=Math.min(1.03,l),d=Math.max(-1.03,d),u=Math.min(1.03,u),l<=c||u<=d)return;let f=i.projectionMatrix.elements;f[0]*=2/(l-c),f[5]*=2/(u-d),f[8]=(2*f[8]+l+c)/(l-c),f[9]=(2*f[9]+u+d)/(u-d)}if(mb(i,n),this.u.uClip.value=e+.002,r||t===this.nave){this.mirrorFrustum.setFromProjectionMatrix(n),r||l6(t,n,this.mirrorFrustum,this.naveBounds);for(let e of this.meshes){if(e.isInstancedMesh||!e.visible)continue;let t=e.bounds;t.max.y>=this.u.uClip.value&&this.mirrorFrustum.intersectsBox(t)||(e.visible=!1,this.excluded.push(e))}}this.drawScene(i,t);for(let e of this.excluded)e.visible=!0;this.excluded.length=0}render(e,t=`outside`){let{renderer:n,camera:r,u:i}=this,a=this.presentation.uniforms.uInterior;a.value+=((t===`outside`?0:1)-a.value)*(this.reset?1:1-Math.exp(-3.5*e));let o=this.frame++;this.time+=e,n.info.reset(),i.uTime.value=this.time,i.uFrame.value=o%512;let s=o%16+1;i.uJitterDelta.value.copy(this.jitter),this.jitter.set(gb(s,2),gb(s,3)).multiply(i.uPixel.value),i.uJitterDelta.value.sub(this.jitter),r.projectionMatrix.elements[8]=this.jitter.x*2,r.projectionMatrix.elements[9]=this.jitter.y*2,r.updateMatrixWorld(),this.frustum.setFromProjectionMatrix(mb(r,i.uInverse.value)),this.ground(r,this.frustum);for(let e of this.plants)e.gather(r,this.frustum.planes);i.uInverse.value.invert();let c=this.navePools.some(e=>this.frustum.intersectsBox(e));if(this.materials.get(`water`).visible=this.materials.get(`ground`).visible=!1,this.reset||this.naveVisible!==c||this.time-this.mirrorAt>.085||this.mirrorEye.distanceToSquared(r.position)>22e-5||Math.abs(this.mirrorAngle.dot(r.quaternion))<.999982){this.mirrorAt=this.time,this.mirrorEye.copy(r.position),this.mirrorAngle.copy(r.quaternion),i.uReflection.value=null,i.uNave.value=null,i.uBasin.value=null,i.uDepth.value=null;let e=this.reset||!this.naveVisible,t=c&&(e||!this.lastNave);(e||!t)&&this.reflect(.0075,this.reflection,i.uMirrorVP.value),t&&(this.reflect(this.naveHeight,this.nave,i.uNaveVP.value),this.nave.used=this.time),this.naveVisible=c,this.lastNave=t;let n,a=289;for(let e of this.basins){let t=r.position.distanceToSquared(e.center);t<a&&this.frustum.intersectsSphere(e)&&(a=t,n=e)}if(i.uBasinCenter.value.set(0,-1e3,0),n){for(let e of this.plants)e.visible=!1;this.reflect(.525,this.basin,i.uBasinVP.value,n),i.uBasinCenter.value.copy(n.center),this.basin.used=this.time}i.uDepth.value=this.hdr[0].depthTexture}for(let e of[this.nave,this.basin])this.time-e.used>rb&&(e.dispose(),e.used=void 0);for(let e of this.plants)e.count=e.fullCount,e.visible=e.count>0;i.uClip.value=-1e3,this.materials.get(`water`).visible=this.materials.get(`ground`).visible=!0,i.uReflection.value=this.reflection.texture,i.uNave.value=this.nave.texture,i.uBasin.value=this.basin.texture,this.panes.visible=!1;let l=o%2,u=1-l;this.drawScene(r,this.hdr[l]),i.uBehindGlass.value=this.hdr[l].texture,this.panes.visible=!0;let d=(e,t)=>{this.quad.material=e,n.setRenderTarget(t),n.render(this.quad,this.screen)};if(this.trace&&this.rayScale>0){this.rayAge=this.reset?1:Math.min(8,this.rayAge+1);let e=this.trace.uniforms;e.uCache.value=this.rayHistory[u].texture,e.uGlossCache.value=this.rayHistory[u].textures[1],e.uGuideCache.value=this.rayHistory[u].textures[2],e.uMomentCache.value=this.rayHistory[u].textures[3],mb(r,e.uClipVP.value),e.uReset.value=this.rayAge===1,d(this.trace,this.rayHistory[l]),i.uIndirect.value=this.rayHistory[l].texture,i.uGloss.value=this.rayHistory[l].textures[1],i.uGuide.value=this.rayHistory[l].textures[2],this.denoise.uniforms.uMoments.value=this.rayHistory[l].textures[3],this.aerialPass.uniforms.uSupport.value=this.rayHistory[l].textures[3];for(let e=0;e<2;e++){this.denoise.uniforms.uStride.value=1+e;let t=e?this.resolved[u]:this.filtered;d(this.denoise,t),i.uIndirect.value=t.texture,i.uGloss.value=t.textures[1]}i.uRayWeight.value=this.rayAge/8}else this.rayAge=0,i.uRayWeight.value=0;let{width:f,height:p}=this.airSamples;this.airLayers.scissorTest=!0;for(let e=0;e<T6;e+=E6)i.uAirBand.value=e,d(this.scattering,this.airSamples),this.airLayers.scissor.set(0,e/E6*p,f,p),d(this.airFilter,this.airLayers);d(this.aerialPass,this.air),n.autoClear=!1,n.render(this.panes,r),n.autoClear=!0;let m=this.temporalPass.uniforms;this.historyAge=this.reset?1:Math.min(9,this.historyAge+1),m.uReproject.value.multiplyMatrices(i.uPrevious.value,i.uInverse.value),m.uHistory.value=this.history[u].texture,m.uWeight.value=1-1/this.historyAge,d(this.temporalPass,this.history[l]);let h=this.adaptation.uniforms;h.uReset.value=+!!this.reset,h.uStep.value=e,h.uImage.value=this.history[l].texture,h.uLast.value=this.exposure[u].texture,d(this.adaptation,this.exposure[l]),this.presentation.uniforms.uImage.value=this.history[l].texture,this.presentation.uniforms.uExposure.value=this.exposure[l].texture;let g=this.glarePass.uniforms;g.uDisc.value.copy(i.uSun.value).setW(0).applyMatrix4(r.matrixWorldInverse).applyMatrix4(r.projectionMatrix),g.uFrameImage.value=this.history[l].texture,g.uSource.value=this.history[l].texture,g.uWide.value=null;for(let[e,t]of this.scales.entries())g.uLevel.value=e,d(this.glarePass,t),g.uSource.value=t.texture;for(let e=this.scatter.length-1;e>=0;e--)g.uLevel.value=-1-e,g.uWide.value=this.scales[e].texture,d(this.glarePass,this.scatter[e]),g.uSource.value=this.scatter[e].texture;d(this.presentation,null),mb(r,i.uPrevious.value),i.uPreviousPosition.value.copy(r.position),this.reset=!1}},yb=24e3,bb=2*Math.PI,xb=(e,t)=>e+Math.random()*(t-e),Sb=[`stone`,`earth`,`wood`,`wet`],Cb=10,wb=.6,Tb={outside:[1,10200,0,0],house:[.43,2350,0,.27],cathedral:[.47,2950,.63,0],tower:[.68,4600,.36,.12]};function Eb({room:e,x:t,z:n,floor:r}){let i;if(e===`house`){let e=hy(t,n);if(!e)return 0;i=Math.hypot(t-e.x-Math.sin(e.yaw)*e.depth/2,n-e.z-Math.cos(e.yaw)*e.depth/2,r)}else if(e===`cathedral`)i=Math.min(Math.hypot(t-8,n+15),Math.hypot(t+2,n+30.25));else return 0;return Math.exp(-i*i/(e===`house`?4:12))}function e8(e){let t=e.createBuffer(2,yb*17.3,yb);for(let e=0;e<2;e++){let n=t.getChannelData(e),r=0,i=0,a=0;for(let e=0;e<n.length;e++){let t=xb(-1,1);a+=.55*(t-a),i+=.078*(a-i),r+=.018*(i-r);let o=Math.min(1,e/480,(n.length-e-1)/480);n[e]=o*(.019*(i-r)+.0021*(a-i))}}return t}function t8(e,t){let n=e.createBuffer(1,yb*1.2,yb),r=n.getChannelData(0),i=t?xb(2340,3160):xb(1670,2340),a=Math.floor(t?xb(1,4):xb(2,5)),o=0;for(let e=0;e<a;e++){let e=Math.floor(yb*xb(.078,.17)),n=xb(.1,.32)*(t?-1:1),a=xb(3.31,5.16),s=i*xb(.93,1.12),c=xb(.0042,.0074)*(t?.68:1),l=0;for(let t=0;t<e;t++){let i=t/e,u=1+n*Math.sin(a*i)+.026*Math.sin(24*i);l+=bb*s/yb*(u+xb(-.017,.017));let d=Math.sin(l)+.17*Math.sin(2*l)+.035*Math.sin(3*l);r[o+t]=c*Math.sin(Math.PI*i)**2*d}o+=e+Math.floor(yb*xb(.035,.136))}return n}function n8(e,t){let n=e.sampleRate,r=t?4.1:.62,i=e.createBuffer(2,Math.round(n*r),n),a=t?[.025,.042,.061,.093,.128]:[.006,.011,.018,.026];for(let e=0;e<2;e++){let o=i.getChannelData(e),s=0;for(let e=Math.ceil(n*a[0]);e<o.length;e++){let i=e/n-a[0];s+=.36*(xb(-1,1)-s);let c=Math.exp(-6.91*i/r);o[e]=s*(t?5.4:12)/Math.sqrt(n)*c*Math.min(1,i/a[1])}for(let e of a)o[Math.round(n*(e+xb(0,.003)))]+=xb(.13,.24)}return i}var r8=class{constructor(){this.muted=!1,this.nextBird=xb(2.5,6),this.reply=!1,this.gust=xb(3,8),this.take=0}enable(){if(globalThis.AudioContext){if(!this.ctx){let e=this.ctx=new AudioContext;this.master=e.createGain(),this.master.gain.value=0,this.master.connect(e.destination),this.outdoors=e.createGain(),this.filter=e.createBiquadFilter(),this.filter.Q.value=-3,this.outdoors.connect(this.filter).connect(this.master),this.wind=e.createGain(),this.wind.gain.value=.72,this.wind.connect(this.outdoors);let t=e.createBufferSource();t.buffer=e8(e),t.loop=!0,t.connect(this.wind),t.start(),this.steps=e.createGain(),this.steps.connect(this.master),this.loadSteps().catch(console.error);let n=e.createGain();n.gain.value=.34,this.filter.connect(n),this.sends=[!0,!1].map(t=>{let r=e.createGain();r.gain.value=0;let i=e.createConvolver();return i.normalize=!1,i.buffer=n8(e,t),n.connect(r),this.steps.connect(r).connect(i).connect(this.master),r}),document.addEventListener(`visibilitychange`,()=>this.sync())}this.sync()}}async loadSteps(){let e=await fetch(`./steps.flac`);if(!e.ok)throw Error(`Could not load footsteps: ${e.status}`);this.footsteps=await this.ctx.decodeAudioData(await e.arrayBuffer())}mute(e){this.muted=e,this.ctx&&this.sync()}sync(){let e=this.ctx,t=this.muted||document.hidden;clearTimeout(this.sleep),(t||!this.playing||e.state!==`running`)&&(this.playing=!t,this.master.gain.setTargetAtTime(+!t,e.currentTime,.017),document.hidden?e.suspend().catch(()=>{}):t?this.sleep=setTimeout(()=>e.suspend().catch(()=>{}),85):e.resume().catch(()=>{}))}play(e,t,n,r=1,i=0,a=e.duration){let o=this.ctx.createBufferSource(),s=this.ctx.createStereoPanner();s.pan.value=t,o.buffer=e,o.playbackRate.value=r,o.connect(s).connect(n),o.start(0,i,a)}step(e,t,n,r){if(!this.footsteps)return;this.take=(this.take+1+Math.floor(Math.random()*9))%Cb;let i=this.ctx.createGain();i.gain.value=.1*Math.min(1.24,.22+t*.41)*xb(.84,1.09);let a=this.ctx.createBiquadFilter();a.frequency.value=2400+4300*t,a.Q.value=-3,a.connect(i).connect(this.steps);let o=xb(.94,1.06)*(r?.86:1);this.play(this.footsteps,n,a,o,(Sb.indexOf(e)*Cb+this.take)*wb,wb)}update(e,t,n){let{room:r,stride:i,surface:a}=t,o=this.ctx;if(!o||this.muted||document.hidden||o.state!==`running`)return;let s=o.currentTime,c=Eb(t);if(this.room!==r||Math.abs(c-this.aperture)>.015){let[e,t,n,i]=Tb[r]||Tb.outside,a=this.room?.38:.01;this.outdoors.gain.setTargetAtTime(e+(1-e)*c,s,a),this.filter.frequency.setTargetAtTime(t+(10200-t)*c,s,a),this.sends[0].gain.setTargetAtTime(n*(1-.34*c),s,a),this.sends[1].gain.setTargetAtTime(i*(1-.55*c),s,a),this.room=r,this.aperture=c}if(t.footfall){let e=t.impact?0:Math.floor(i)%2?-.11:.11;this.step(n?`wet`:a,t.footfall,e,t.impact>0)}if(this.gust-=e,this.nextBird-=e,this.gust<=0){let e=s+xb(1.4,3.2);this.wind.gain.setValueAtTime(this.wind.gain.value,s),this.wind.gain.linearRampToValueAtTime(xb(1.38,2.04),e),this.wind.gain.linearRampToValueAtTime(xb(.59,.83),e+xb(2.1,4.6)),this.gust=xb(10,23)}this.nextBird<=0&&(this.pan=this.reply?-this.pan*xb(.6,1):xb(-.85,.85),this.play(t8(o,this.reply),this.pan,this.outdoors),this.reply=!this.reply&&Math.random()<.46,this.nextBird=this.reply?xb(1.1,2.6):xb(8,23))}},i8={lot:5,bottom:.045,top:2.956,steps:15,x:-2.39,width:1.19,start:1.84,end:-1.69,deck:{left:-3.48,right:2.34,back:-3.12,front:-1.69}},a8={x:-8.355,z:-40.646,yaw:Math.PI/2+.275,half:1.06},o8=[[0,.139],[.696,.288],[1.159,.448],[1.59,.603],[1.98,.764],[2.369,.914],[3.544,.77],[3.947,.621],[4.345,.467],[4.76,.315],[5.157,.153],[5.55,0]],s8=Math.cos(a8.yaw),c8=Math.sin(a8.yaw);function l8(e,t){let n=e-a8.x,r=t-a8.z;if(Math.abs(n*s8-r*c8)>a8.half)return null;let i=-(n*c8+r*s8),a=.092;if(i<-.092||i>o8.at(-1)[0]+a)return null;let o=0;for(let[e,t]of o8){if(i<e-a)break;if(i<e+a){let n=(i-e+a)/(2*a);return o+(t-o)*n*n*(3-2*n)}o=t}return o}var u8=.232,d8=.29700000000000004,f8=(Q.top-Q.bottom)/Q.flights,p8=12,m8=e=>e===2||e===4,h8=e=>e>=Q.west-Q.width/2+d8&&e<=Q.east+Q.width/2-d8,g8=(e,t,n)=>Math.max(t,Math.min(e,n)),_8=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-r*n));function v8(e,[t,n,r,i,a,o,s]){let c=e.x-t,l=e.z-n;if(Math.abs(c)>r+i+u8||Math.abs(l)>r+i+u8)return;let u=c*a-l*o,d=c*o+l*a,f=u-g8(u,-r,r),p=d-g8(d,-i,i),m=f*f+p*p,h,g;if(!(m>=u8*u8)){if(s<1.3&&s<=e.feet+.001)e.support=Math.max(e.support,s);else{if(m>0){let e=u8/Math.sqrt(m)-1;h=f*e,g=p*e}else r-Math.abs(u)<i-Math.abs(d)?(h=(r+u8)*(u<0?-1:1)-u,g=0):(h=0,g=(i+u8)*(d<0?-1:1)-d);e.x+=h*a+g*o,e.z+=g*a-h*o}}}function y8(e,t,n){let{west:r,east:i,width:a,back:o,front:s,start:c,end:l,flights:u,room:d}=Q,f=r-a/2,p=i+a/2,m=Math.abs(e-r)<=a/2-d8,h=Math.abs(e-i)<=a/2-d8,g;if(n===0&&(e<f-d8||e>p+d8||t<c-d8||t>s+d8))return 0;if(n===u){if(e<d.left+u8||e>d.right-u8||t<d.back+u8||t>d.front-u8)return null;if(e<i-a/2-d8||e>p+d8||t<c-d8||t>l+d8)return u;if(!h||t>l)return null}else if(e<f+d8||e>p-d8||t>s-d8)return null;if(t<o+d8&&n>0&&n<u)return m8(n)&&t>=o?n:null;if(t<c-d8)g=2*Math.round(n/2);else if(t>l+d8)g=2*Math.floor(n/2)+1;else{if(!m&&!h)return null;let e=g8((t-c)/(l-c),0,1),r=m?e:2-e;g=2*Math.round((n-r)/2)+r}return g<0||g>u||Math.abs(g-n)>.12?null:g}var b8=oy[i8.lot],x8=Math.cos(b8.yaw),S8=Math.sin(b8.yaw),C8=.332,w8=i8.width/2-C8;function T8(e,t,n){let r=e.x-b8.x,i=e.z-b8.z;if(Math.abs(r)>6||Math.abs(i)>6)return;let{x:a,start:o,end:s,deck:c}=i8,l=r*x8-i*S8,u=r*S8+i*x8;if(e.loft)e.loft<1?l=g8(l,a-w8,a+w8):(l=g8(l,c.left+C8,c.right-C8),u=Math.max(u,c.back+C8),Math.abs(l-a)>w8&&u>c.front-C8&&(Math.abs((t-b8.x)*x8-(n-b8.z)*S8-a)<=w8+1e-6?l=g8(l,a-w8,a+w8):u=c.front-C8));else{if(u>=o||Math.abs(l-a)>i8.width/2-u8||(t-b8.x)*S8+(n-b8.z)*x8<o)return;l=g8(l,a-w8,a+w8)}e.loft=g8((o-u)/(o-s),0,1),e.x=b8.x+l*x8+u*S8,e.z=b8.z-l*S8+u*x8}var E8=class{constructor(e){this.blocks=[...e,[Q.west,Q.front,1.27,.065,1,0],[Q.east,(Q.start+Q.front)/2,Q.width/2,(Q.front-Q.start)/2,1,0],[Q.west-Q.width/2,(Q.start+Q.front)/2,.055,(Q.front-Q.start)/2,1,0]],this.stride=0,this.time=0,this.speed=0,this.crouch=!1}place(e,t,n,r,i){this.x=e,this.z=n,this.level=t>10?Q.flights:0,this.loft=+(t>i8.top&&!this.level&&Math.hypot(e-b8.x,n-b8.z)<5),this.yaw=this.targetYaw=r,this.pitch=this.targetPitch=i,this.stride=this.vx=this.vz=this.speed=0,this.support=-1/0,this.updateLocation(),this.feet=this.floor,this.vy=this.impact=this.dip=this.footfall=0,this.airborne=this.offLanding=!1,this.y=this.floor+1.584}jump(){this.airborne||(this.airborne=!0,this.vy=this.crouch?2.65:3.85)}look(e,t){this.targetYaw-=e,this.targetPitch=g8(this.targetPitch-t,-1.44,1.44)}move(e,t){let n=Math.max(1,Math.ceil(Math.hypot(e,t)/.071));for(let r=0;r<n;r++){let r=this.x,i=this.z;if(this.x+=e/n,this.z+=t/n,this.support=-1/0,m8(this.level)&&this.z<Q.back&&h8(this.x)&&(this.level=0,this.airborne=this.offLanding=!0),this.level===0&&!this.loft){this.offLanding&&i<Q.back&&this.x>Q.west-Q.width/2-u8&&this.x<Q.east+Q.width/2+u8&&(this.z=Math.min(this.z,Q.back-.001));for(let e=0;e<2;e++){this.support=-1/0;for(let e of this.blocks)v8(this,e)}}let a=y8(this.x,this.z,this.level);if(a===null){let e=this.z;this.z=i,(a=y8(this.x,this.z,this.level))===null&&(this.x=r,this.z=e,(a=y8(this.x,this.z,this.level))===null&&(this.z=i))}a!==null&&(this.level=a),this.level===0&&T8(this,r,i)}}updateLocation(){let{x:e,z:t,level:n}=this,r=py(e,t),i=r?null:hy(e,t),a=r||i!==null;this.room=n>0?`tower`:r?`cathedral`:a?`house`:`outside`;let o=l8(e,t),s=n>0?Q.bottom+n*f8:r?.055:a?i8.bottom+this.loft*(i8.top-i8.bottom):o??.034*(_y(e*.82-4,t*.92)-.5);this.floor=Math.max(s,this.support);let c=i===oy[1]&&(e-i.x)*Math.cos(i.yaw)-(t-i.z)*Math.sin(i.yaw)>.116,l=o!==null||i&&!this.loft&&(c||i===b8||i.stoneGround);this.surface=l?`stone`:n>0||a&&!r?`wood`:!a&&fy(e,t)>.1?`earth`:`stone`}tick(e,t,n){this.time+=e;let{strafe:r,forward:i,fast:a,turn:o,tilt:s}=t;this.look(o*e*1.67,s*e*1.26),this.yaw=_8(this.yaw,this.targetYaw,39,e),this.pitch=_8(this.pitch,this.targetPitch,39,e);let c=Math.cos(this.yaw),l=Math.sin(this.yaw),u=this.level>0&&this.level<Q.flights||this.loft>0&&this.loft<1,d=(u?1.19:this.crouch?1.06:a?3.29:1.76)/Math.max(1,Math.hypot(r,i)),f=this.airborne?3.6:12.1;this.vx=_8(this.vx,(r*c-i*l)*d,f,e),this.vz=_8(this.vz,(-r*l-i*c)*d,f,e);let p=this.x,m=this.z;Math.abs(this.vx)+Math.abs(this.vz)>1e-4&&this.move(this.vx*e,this.vz*e);let h=Math.hypot(this.x-p,this.z-m);this.speed=_8(this.speed,h/Math.max(1e-4,e),14,e),h>0&&this.updateLocation(),this.impact=0;let g=Math.floor(this.stride);this.dip*=Math.exp(-12*e),this.feet-this.floor>.215&&(this.airborne=!0),this.airborne?(this.feet+=e*(this.vy-.5*p8*e),this.vy-=p8*e,this.feet<=this.floor&&this.vy<=0&&(this.impact=-this.vy,this.dip=Math.min(.17,this.impact*.016),this.airborne=this.offLanding=!1,this.vy=0)):this.stride+=h/(u?.476:.65+.091*this.speed),this.airborne||(this.feet=this.floor),this.footfall=this.impact?Math.min(3.3,this.impact*.57):Math.floor(this.stride)>g&&this.speed>.12?this.speed:0;let _=this.stride*Math.PI,v=this.airborne?0:Math.min(1.25,this.speed/1.66),y=Math.sin(_-.52)*.022*v,b=.0028*Math.sin(this.time*1.34),x=v*(.021*Math.sin(_*2-.96)+.004*Math.sin(_*4-.12)),S=.004*v*Math.sin(_-.06)-.006*(this.vx*c-this.vz*l),C=this.feet+(this.crouch?1.14:1.584)-this.dip;(this.level===4||this.offLanding)&&this.z<Q.back+.35&&(C=Math.min(C,9.78+Math.max(0,this.z-Q.back)*2.5)),this.y=this.airborne||this.impact?C:_8(this.y,C,16,e),n.position.set(this.x+c*y,this.y+x+b,this.z-l*y),n.rotation.set(this.pitch+v*.0029*Math.cos(_*2-.43)+b*.25,this.yaw+.003*v*Math.sin(_),S,`YXZ`)}},ex=`W A S D   行走     ·     滑鼠   視角     ·     Shift   快走     ·     Space   跳躍     ·     C   蹲下
1   市集廣場     2   北側庭院     3   大教堂中殿     4   側廊     5   鐘樓眺望
6   織布工坊     7   西側石巷     8   鐵匠鋪     9   唱詩班祭壇     0   酒館
按住 Shift + 1   噴泉     2   石階     3   雨水槽     4   織布機     5   酒館二樓
F   全螢幕     ·     M   靜音     ·     Esc   釋放游標     ·     H   關閉說明`;function tx(e,t,n,r){let i=document.getElementById(`hint`),a=new Set,o=new Map,s={x:0,y:0},c=!1,l,u=!1,d,f,p=!1,m=0,h=0;function g(){d=f=void 0}function _(e){let n=e.movementX,r=e.movementY,i=Math.hypot(n,r);if(!Number.isFinite(i)||!i)return;let a=e.timeStamp,o=e=>e&&a-e.time<45&&a>=e.time&&i<=e.size*4&&e.size<=i*4&&n*e.x+r*e.y>.5*i*e.size,s=o(f);s&&t.look(f.x*.00194,f.y*.00194),f=void 0,i>144&&!s&&!o(d)?f={x:n,y:r,size:i,time:a}:(t.look(n*.00194,r*.00194),d={x:n,y:r,size:i,time:a})}function v(e,t=0){clearTimeout(l),i.hidden=!1,i.textContent=e,i.style.opacity=1,t&&(l=setTimeout(y,t))}function y(){c||(i.style.opacity=0,clearTimeout(l))}function b(){g(),a.clear(),o.clear(),s.x=s.y=0}let x=new Set([`KeyW`,`KeyA`,`KeyS`,`KeyD`,`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`KeyM`,`KeyC`,`KeyF`,`KeyH`,`ShiftLeft`,`ShiftRight`,`Digit1`,`Digit2`,`Digit3`,`Digit4`,`Digit5`,`Digit6`,`Digit7`,`Digit8`,`Digit9`,`Digit0`,`Space`]);window.addEventListener(`keydown`,e=>{if(!(e.altKey||e.ctrlKey||e.metaKey||!x.has(e.code))&&(e.preventDefault(),!e.repeat)){if(a.add(e.code),n.enable(),e.code===`KeyH`)(c=!c)?v(ex):y();else if(c=!1,y(),e.code===`KeyC`&&(t.crouch=!t.crouch),e.code===`Space`&&t.jump(),e.code===`KeyM`&&(u=!u,n.mute(u),v(u?`靜音`:`音效開啟`,1100)),e.code===`KeyF`&&(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})),e.code.startsWith(`Digit`)){let t=Number(e.code.slice(-1))||10;g(),r(t-1+(e.shiftKey&&t<=5?10:0))}}}),window.addEventListener(`keyup`,e=>a.delete(e.code)),window.addEventListener(`blur`,b),document.addEventListener(`visibilitychange`,b),document.addEventListener(`pointerlockchange`,()=>{b(),document.pointerLockElement===e&&y()}),e.addEventListener(`pointerdown`,t=>{if(t.button!==0||(c=!1,y(),n.enable(),document.pointerLockElement))return;let r=t.pointerType===`touch`&&t.clientX<innerWidth*.43;o.set(t.pointerId,{x:t.clientX,y:t.clientY,left:r,drag:!1}),e.setPointerCapture(t.pointerId)}),window.addEventListener(`pointermove`,t=>{if(document.pointerLockElement!==e||t.pointerType!==`mouse`)return;let n=t.getCoalescedEvents?.();if(n?.length)for(let e of n)_(e);else _(t)}),e.addEventListener(`pointermove`,e=>{let n=o.get(e.pointerId);if(!n||document.pointerLockElement)return;let r=e.clientX-n.x,i=e.clientY-n.y;if(n.left){let e=Math.max(51,Math.hypot(r,i));s.x=r/e,s.y=-i/e}else{if(!n.drag&&Math.abs(r)+Math.abs(i)<3)return;n.drag=!0;let a=e.pointerType===`touch`?.0043:.0031;t.look(r*a,i*a),n.x=e.clientX,n.y=e.clientY}});function S(e){let t=o.get(e.pointerId);t?.left&&(s.x=s.y=0),o.delete(e.pointerId),t&&!t.drag&&e.pointerType===`mouse`&&e.type===`pointerup`&&C()}async function C(){try{try{await e.requestPointerLock({unadjustedMovement:!0}),p=!0}catch(t){if(t.name!==`NotSupportedError`)throw t;p=!1,await e.requestPointerLock()}}catch{v(`拖曳畫面即可自由環顧四周`,1700)}}e.addEventListener(`lostpointercapture`,S),e.addEventListener(`pointerup`,S),e.addEventListener(`pointercancel`,S);let w=e=>+!!a.has(e);return{takeMouseStats(){let e={rawRequested:p,samples:m,peak:h};return m=h=0,e},intro(){a.size||document.pointerLockElement||o.size||v(matchMedia(`(pointer:coarse)`).matches?`左側滑動行走 · 右側拖曳轉視角`:`點擊畫面鎖定視角     ·     W A S D 行走     ·     1–0 傳送地標     ·     H 說明`,5100)},read(){return{strafe:w(`KeyD`)-w(`KeyA`)+s.x,forward:w(`KeyW`)-w(`KeyS`)+s.y,fast:w(`ShiftLeft`)||w(`ShiftRight`),turn:w(`ArrowRight`)-w(`ArrowLeft`),tilt:w(`ArrowDown`)-w(`ArrowUp`)}}}}var nx=document.getElementById(`loading`),rx=document.getElementById(`scene`),ix=nx.querySelector(`progress`);(async function(){rx.addEventListener(`webglcontextrestored`,()=>location.reload());let e=await l2(rx,e=>{ix.value=e*.92}),t=new vb(rx,e),n=()=>t.resize(innerWidth,innerHeight);n(),window.addEventListener(`resize`,n),await t.prepare(e.rays);let r=new E8(e.blocks),i=new r8;function a(e){let k=Math.max(0,Math.min(cy.length-1,e|0));r.place(...cy[k]),t.reset=!0,window.parent&&window.parent!==window&&window.parent.postMessage({type:`village-spot`,index:k},`*`)}a(0);let o=tx(rx,r,i,a);let vPaused=!1,vReadySent=!1;window.__villageBridge={goto:a,mute:m=>{try{i.mute(!!m)}catch{}},enableAudio:()=>{try{i.enable()}catch{}},setPaused:p=>{vPaused=!!p;if(vPaused){try{document.exitPointerLock?.();i.mute(!0)}catch{}}else{s=performance.now();t.reset=!0}},isPaused:()=>vPaused,isReady:()=>vReadySent,getPos:()=>[r.x,r.y,r.z,r.yaw,r.pitch],spotCount:cy.length};ix.value=1;let s=performance.now(),c=e=>{if(!document.hidden&&!vPaused){let n=Math.max(0,Math.min(.1,(e-s)*.001));r.tick(n,o.read(),t.camera);let w=t.water.update(r);i.update(n,r,w),t.render(n,r.room),!vReadySent&&t.frame>=2&&(vReadySent=!0,nx.hidden=!0,o.intro(),window.parent&&window.parent!==window&&window.parent.postMessage({type:`village-ready`},`*`))}s=e,requestAnimationFrame(c)};requestAnimationFrame(c)})().catch(e=>{console.error(e),ix.hidden=!0,nx.querySelector(`span`).textContent=`古鎮場景載入失敗，請確認瀏覽器已開啟硬體加速與 WebGL 2。`});