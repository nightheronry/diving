import{U as Ct,c as na,N as Pt,S as ia,C as $e,M as Qt,R as ra,e as Ze,w as Be,V as mt,l as li,F as vr,W as ci,a as Lt,b as Qe,L as Zt,H as Ht,D as Ut,B as St,d as cn,f as De,p as aa,g as fn,h as An,i as fi,j as oa,k as It,O as Sr,m as qe,E as sa,P as vn,A as la,n as Dn,o as _t,q as Dt,r as $t,s as Jt,t as dn,u as zt,v as ca,x as fa,y as jt,z as vt,G as Xn,I as da,J as qt,K as di,Q as ua,T as pa,X as nn,Y as ha,Z as ma,_ as _a,$ as ga,a0 as va,a1 as Sa,a2 as Ea,a3 as xa,a4 as Ma,a5 as Ta,a6 as Aa,a7 as Ra,a8 as ba,a9 as Ca,aa as Pa,ab as La,ac as Ua,ad as wn,ae as mn,af as Da,ag as kt,ah as wa,ai as Ia,aj as Qn,ak as Na,al as Jn,am as ya,an as Fa,ao as Oa,ap as Ne,aq as Ba,ar as Ga,as as Ha,at as Nt,au as Sn,av as En,aw as Va,ax as wt,ay as sn,az as Bt,aA as Wa,aB as Er,aC as xr,aD as Mr,aE as Tn,aF as Tr,aG as Ar,aH as Rr,aI as br,aJ as ka,aK as za,aL as Xa,aM as Ya,aN as Cr,aO as Ka,aP as qa,aQ as Za,aR as In,aS as Nn,aT as yn,aU as Fn,aV as ui,aW as pi,aX as hi,aY as mi,aZ as _i,a_ as gi,a$ as vi,b0 as Si,b1 as Ei,b2 as Yn,b3 as xi,b4 as Mi,b5 as Ti,b6 as Ai,b7 as Ri,b8 as bi,b9 as Ci,ba as Pi,bb as Li,bc as Ui,bd as Di,be as wi,bf as Ii,bg as Ni,bh as yi,bi as Fi,bj as Oi,bk as Bi,bl as Gi,bm as Hi,bn as Kn,bo as Vi,bp as $a,bq as Qa,br as Ja,bs as ja,bt as eo,bu as to,bv as no,bw as io,bx as Wi,by as ro,bz as xn,bA as ao,bB as ki,bC as zi,bD as Xi,bE as Pr,bF as oo,bG as Rn,bH as Yi,bI as so,bJ as Lr,bK as bn,bL as qn,bM as Ur,bN as lo,bO as Dr,bP as wr,bQ as Ir,bR as Nr,bS as yr,bT as Fr,bU as Or,bV as Ki,bW as Br,bX as On,bY as Bn,bZ as co,b_ as fo,b$ as qi,c0 as ht,c1 as uo,c2 as Gr,c3 as un,c4 as en,c5 as po,c6 as ho,c7 as mo,c8 as _o,c9 as go,ca as vo,cb as So,cc as Eo,cd as xo,ce as Mo}from"./geometry-Cy-n9QOV.js";function Hr(){let e=null,n=!1,t=null,i=null;function l(a,d){t(a,d),i=e.requestAnimationFrame(l)}return{start:function(){n!==!0&&t!==null&&e!==null&&(i=e.requestAnimationFrame(l),n=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(i),n=!1},setAnimationLoop:function(a){t=a},setContext:function(a){e=a}}}function To(e){const n=new WeakMap;function t(_,R){const g=_.array,H=_.usage,C=g.byteLength,p=e.createBuffer();e.bindBuffer(R,p),e.bufferData(R,g,H),_.onUploadCallback();let S;if(g instanceof Float32Array)S=e.FLOAT;else if(typeof Float16Array<"u"&&g instanceof Float16Array)S=e.HALF_FLOAT;else if(g instanceof Uint16Array)_.isFloat16BufferAttribute?S=e.HALF_FLOAT:S=e.UNSIGNED_SHORT;else if(g instanceof Int16Array)S=e.SHORT;else if(g instanceof Uint32Array)S=e.UNSIGNED_INT;else if(g instanceof Int32Array)S=e.INT;else if(g instanceof Int8Array)S=e.BYTE;else if(g instanceof Uint8Array)S=e.UNSIGNED_BYTE;else if(g instanceof Uint8ClampedArray)S=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+g);return{buffer:p,type:S,bytesPerElement:g.BYTES_PER_ELEMENT,version:_.version,size:C}}function i(_,R,g){const H=R.array,C=R.updateRanges;if(e.bindBuffer(g,_),C.length===0)e.bufferSubData(g,0,H);else{C.sort((S,b)=>S.start-b.start);let p=0;for(let S=1;S<C.length;S++){const b=C[p],y=C[S];y.start<=b.start+b.count+1?b.count=Math.max(b.count,y.start+y.count-b.start):(++p,C[p]=y)}C.length=p+1;for(let S=0,b=C.length;S<b;S++){const y=C[S];e.bufferSubData(g,y.start*H.BYTES_PER_ELEMENT,H,y.start,y.count)}R.clearUpdateRanges()}R.onUploadCallback()}function l(_){return _.isInterleavedBufferAttribute&&(_=_.data),n.get(_)}function a(_){_.isInterleavedBufferAttribute&&(_=_.data);const R=n.get(_);R&&(e.deleteBuffer(R.buffer),n.delete(_))}function d(_,R){if(_.isInterleavedBufferAttribute&&(_=_.data),_.isGLBufferAttribute){const H=n.get(_);(!H||H.version<_.version)&&n.set(_,{buffer:_.buffer,type:_.type,bytesPerElement:_.elementSize,version:_.version});return}const g=n.get(_);if(g===void 0)n.set(_,t(_,R));else if(g.version<_.version){if(g.size!==_.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(g.buffer,_,R),g.version=_.version}}return{get:l,remove:a,update:d}}var Ao=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ro=`#ifdef USE_ALPHAHASH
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
#endif`,bo=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Co=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Po=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Lo=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Uo=`#ifdef USE_AOMAP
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
#endif`,Do=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,wo=`#ifdef USE_BATCHING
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
#endif`,Io=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,No=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,yo=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fo=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Oo=`#ifdef USE_IRIDESCENCE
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
#endif`,Bo=`#ifdef USE_BUMPMAP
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
#endif`,Go=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ho=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Vo=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Wo=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ko=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,zo=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Xo=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Yo=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Ko=`#define PI 3.141592653589793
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
} // validated`,qo=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Zo=`vec3 transformedNormal = objectNormal;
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
#endif`,$o=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Qo=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Jo=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,jo=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,es="gl_FragColor = linearToOutputTexel( gl_FragColor );",ts=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ns=`#ifdef USE_ENVMAP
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
#endif`,is=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,rs=`#ifdef USE_ENVMAP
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
#endif`,as=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,os=`#ifdef USE_ENVMAP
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
#endif`,ss=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ls=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,cs=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fs=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ds=`#ifdef USE_GRADIENTMAP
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
}`,us=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ps=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,hs=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ms=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,_s=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,gs=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,vs=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ss=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Es=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,xs=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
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
#endif`,Ms=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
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
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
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
		float roughness = material.clearcoatRoughness;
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
	float roughness = material.roughness;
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
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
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
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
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
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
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
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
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
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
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
}`,Ts=`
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
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,As=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Rs=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,bs=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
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
#endif`,Cs=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ps=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ls=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Us=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ds=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ws=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Is=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ns=`#if defined( USE_POINTS_UV )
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
#endif`,ys=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Fs=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Os=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Bs=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Gs=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hs=`#ifdef USE_MORPHTARGETS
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
#endif`,Vs=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ws=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,ks=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,zs=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xs=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ys=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Ks=`#ifdef USE_NORMALMAP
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
#endif`,qs=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Zs=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,$s=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Qs=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Js=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,js=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,el=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,tl=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,nl=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,il=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,rl=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,al=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ol=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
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
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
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
#endif`,sl=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,ll=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,cl=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
}`,fl=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,dl=`#ifdef USE_SKINNING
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
#endif`,ul=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,pl=`#ifdef USE_SKINNING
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
#endif`,hl=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ml=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_l=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,gl=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,vl=`#ifdef USE_TRANSMISSION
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
#endif`,Sl=`#ifdef USE_TRANSMISSION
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
#endif`,El=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,xl=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ml=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Tl=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Al=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rl=`uniform sampler2D t2D;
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
}`,bl=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cl=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pl=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ll=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ul=`#include <common>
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
}`,Dl=`#if DEPTH_PACKING == 3200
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
}`,wl=`#define DISTANCE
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
}`,Il=`#define DISTANCE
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
}`,Nl=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yl=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fl=`uniform float scale;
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
}`,Ol=`uniform vec3 diffuse;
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
}`,Bl=`#include <common>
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
}`,Gl=`uniform vec3 diffuse;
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
}`,Hl=`#define LAMBERT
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
}`,Vl=`#define LAMBERT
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
#include <cube_uv_reflection_fragment>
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
}`,Wl=`#define MATCAP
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
}`,kl=`#define MATCAP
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
}`,zl=`#define NORMAL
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
}`,Xl=`#define NORMAL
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
}`,Yl=`#define PHONG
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
}`,Kl=`#define PHONG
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
#include <cube_uv_reflection_fragment>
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
}`,ql=`#define STANDARD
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
}`,Zl=`#define STANDARD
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
#ifdef USE_DISPERSION
	uniform float dispersion;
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
#include <cube_uv_reflection_fragment>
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
}`,$l=`#define TOON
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
}`,Ql=`#define TOON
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
}`,Jl=`uniform float size;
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
}`,jl=`uniform vec3 diffuse;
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
}`,ec=`#include <common>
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
}`,tc=`uniform vec3 color;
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
}`,nc=`uniform float rotation;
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
}`,ic=`uniform vec3 diffuse;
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
}`,Ue={alphahash_fragment:Ao,alphahash_pars_fragment:Ro,alphamap_fragment:bo,alphamap_pars_fragment:Co,alphatest_fragment:Po,alphatest_pars_fragment:Lo,aomap_fragment:Uo,aomap_pars_fragment:Do,batching_pars_vertex:wo,batching_vertex:Io,begin_vertex:No,beginnormal_vertex:yo,bsdfs:Fo,iridescence_fragment:Oo,bumpmap_pars_fragment:Bo,clipping_planes_fragment:Go,clipping_planes_pars_fragment:Ho,clipping_planes_pars_vertex:Vo,clipping_planes_vertex:Wo,color_fragment:ko,color_pars_fragment:zo,color_pars_vertex:Xo,color_vertex:Yo,common:Ko,cube_uv_reflection_fragment:qo,defaultnormal_vertex:Zo,displacementmap_pars_vertex:$o,displacementmap_vertex:Qo,emissivemap_fragment:Jo,emissivemap_pars_fragment:jo,colorspace_fragment:es,colorspace_pars_fragment:ts,envmap_fragment:ns,envmap_common_pars_fragment:is,envmap_pars_fragment:rs,envmap_pars_vertex:as,envmap_physical_pars_fragment:_s,envmap_vertex:os,fog_vertex:ss,fog_pars_vertex:ls,fog_fragment:cs,fog_pars_fragment:fs,gradientmap_pars_fragment:ds,lightmap_pars_fragment:us,lights_lambert_fragment:ps,lights_lambert_pars_fragment:hs,lights_pars_begin:ms,lights_toon_fragment:gs,lights_toon_pars_fragment:vs,lights_phong_fragment:Ss,lights_phong_pars_fragment:Es,lights_physical_fragment:xs,lights_physical_pars_fragment:Ms,lights_fragment_begin:Ts,lights_fragment_maps:As,lights_fragment_end:Rs,lightprobes_pars_fragment:bs,logdepthbuf_fragment:Cs,logdepthbuf_pars_fragment:Ps,logdepthbuf_pars_vertex:Ls,logdepthbuf_vertex:Us,map_fragment:Ds,map_pars_fragment:ws,map_particle_fragment:Is,map_particle_pars_fragment:Ns,metalnessmap_fragment:ys,metalnessmap_pars_fragment:Fs,morphinstance_vertex:Os,morphcolor_vertex:Bs,morphnormal_vertex:Gs,morphtarget_pars_vertex:Hs,morphtarget_vertex:Vs,normal_fragment_begin:Ws,normal_fragment_maps:ks,normal_pars_fragment:zs,normal_pars_vertex:Xs,normal_vertex:Ys,normalmap_pars_fragment:Ks,clearcoat_normal_fragment_begin:qs,clearcoat_normal_fragment_maps:Zs,clearcoat_pars_fragment:$s,iridescence_pars_fragment:Qs,opaque_fragment:Js,packing:js,premultiplied_alpha_fragment:el,project_vertex:tl,dithering_fragment:nl,dithering_pars_fragment:il,roughnessmap_fragment:rl,roughnessmap_pars_fragment:al,shadowmap_pars_fragment:ol,shadowmap_pars_vertex:sl,shadowmap_vertex:ll,shadowmask_pars_fragment:cl,skinbase_vertex:fl,skinning_pars_vertex:dl,skinning_vertex:ul,skinnormal_vertex:pl,specularmap_fragment:hl,specularmap_pars_fragment:ml,tonemapping_fragment:_l,tonemapping_pars_fragment:gl,transmission_fragment:vl,transmission_pars_fragment:Sl,uv_pars_fragment:El,uv_pars_vertex:xl,uv_vertex:Ml,worldpos_vertex:Tl,background_vert:Al,background_frag:Rl,backgroundCube_vert:bl,backgroundCube_frag:Cl,cube_vert:Pl,cube_frag:Ll,depth_vert:Ul,depth_frag:Dl,distance_vert:wl,distance_frag:Il,equirect_vert:Nl,equirect_frag:yl,linedashed_vert:Fl,linedashed_frag:Ol,meshbasic_vert:Bl,meshbasic_frag:Gl,meshlambert_vert:Hl,meshlambert_frag:Vl,meshmatcap_vert:Wl,meshmatcap_frag:kl,meshnormal_vert:zl,meshnormal_frag:Xl,meshphong_vert:Yl,meshphong_frag:Kl,meshphysical_vert:ql,meshphysical_frag:Zl,meshtoon_vert:$l,meshtoon_frag:Ql,points_vert:Jl,points_frag:jl,shadow_vert:ec,shadow_frag:tc,sprite_vert:nc,sprite_frag:ic},se={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ne}},envmap:{envMap:{value:null},envMapRotation:{value:new Ne},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ne},normalScale:{value:new _t(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new De},probesMax:{value:new De},probesResolution:{value:new De}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0},uvTransform:{value:new Ne}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new _t(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}}},bt={basic:{uniforms:ht([se.common,se.specularmap,se.envmap,se.aomap,se.lightmap,se.fog]),vertexShader:Ue.meshbasic_vert,fragmentShader:Ue.meshbasic_frag},lambert:{uniforms:ht([se.common,se.specularmap,se.envmap,se.aomap,se.lightmap,se.emissivemap,se.bumpmap,se.normalmap,se.displacementmap,se.fog,se.lights,{emissive:{value:new $e(0)},envMapIntensity:{value:1}}]),vertexShader:Ue.meshlambert_vert,fragmentShader:Ue.meshlambert_frag},phong:{uniforms:ht([se.common,se.specularmap,se.envmap,se.aomap,se.lightmap,se.emissivemap,se.bumpmap,se.normalmap,se.displacementmap,se.fog,se.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ue.meshphong_vert,fragmentShader:Ue.meshphong_frag},standard:{uniforms:ht([se.common,se.envmap,se.aomap,se.lightmap,se.emissivemap,se.bumpmap,se.normalmap,se.displacementmap,se.roughnessmap,se.metalnessmap,se.fog,se.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ue.meshphysical_vert,fragmentShader:Ue.meshphysical_frag},toon:{uniforms:ht([se.common,se.aomap,se.lightmap,se.emissivemap,se.bumpmap,se.normalmap,se.displacementmap,se.gradientmap,se.fog,se.lights,{emissive:{value:new $e(0)}}]),vertexShader:Ue.meshtoon_vert,fragmentShader:Ue.meshtoon_frag},matcap:{uniforms:ht([se.common,se.bumpmap,se.normalmap,se.displacementmap,se.fog,{matcap:{value:null}}]),vertexShader:Ue.meshmatcap_vert,fragmentShader:Ue.meshmatcap_frag},points:{uniforms:ht([se.points,se.fog]),vertexShader:Ue.points_vert,fragmentShader:Ue.points_frag},dashed:{uniforms:ht([se.common,se.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ue.linedashed_vert,fragmentShader:Ue.linedashed_frag},depth:{uniforms:ht([se.common,se.displacementmap]),vertexShader:Ue.depth_vert,fragmentShader:Ue.depth_frag},normal:{uniforms:ht([se.common,se.bumpmap,se.normalmap,se.displacementmap,{opacity:{value:1}}]),vertexShader:Ue.meshnormal_vert,fragmentShader:Ue.meshnormal_frag},sprite:{uniforms:ht([se.sprite,se.fog]),vertexShader:Ue.sprite_vert,fragmentShader:Ue.sprite_frag},background:{uniforms:{uvTransform:{value:new Ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ue.background_vert,fragmentShader:Ue.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ne}},vertexShader:Ue.backgroundCube_vert,fragmentShader:Ue.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ue.cube_vert,fragmentShader:Ue.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ue.equirect_vert,fragmentShader:Ue.equirect_frag},distance:{uniforms:ht([se.common,se.displacementmap,{referencePosition:{value:new De},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ue.distance_vert,fragmentShader:Ue.distance_frag},shadow:{uniforms:ht([se.lights,se.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:Ue.shadow_vert,fragmentShader:Ue.shadow_frag}};bt.physical={uniforms:ht([bt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ne},clearcoatNormalScale:{value:new _t(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ne},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ne},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ne},transmissionSamplerSize:{value:new _t},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ne},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ne},anisotropyVector:{value:new _t},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ne}}]),vertexShader:Ue.meshphysical_vert,fragmentShader:Ue.meshphysical_frag};const _n={r:0,b:0,g:0},rc=new Qt,Vr=new Ne;Vr.set(-1,0,0,0,1,0,0,0,1);function ac(e,n,t,i,l,a){const d=new $e(0);let _=l===!0?0:1,R,g,H=null,C=0,p=null;function S(L){let F=L.isScene===!0?L.background:null;if(F&&F.isTexture){const h=L.backgroundBlurriness>0;F=n.get(F,h)}return F}function b(L){let F=!1;const h=S(L);h===null?f(d,_):h&&h.isColor&&(f(h,1),F=!0);const A=e.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,a):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,a),(e.autoClear||F)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function y(L,F){const h=S(F);h&&(h.isCubeTexture||h.mapping===Rn)?(g===void 0&&(g=new It(new bn(1,1,1),new Nt({name:"BackgroundCubeMaterial",uniforms:qn(bt.backgroundCube.uniforms),vertexShader:bt.backgroundCube.vertexShader,fragmentShader:bt.backgroundCube.fragmentShader,side:St,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),g.geometry.deleteAttribute("normal"),g.geometry.deleteAttribute("uv"),g.onBeforeRender=function(A,v,U){this.matrixWorld.copyPosition(U.matrixWorld)},Object.defineProperty(g.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(g)),g.material.uniforms.envMap.value=h,g.material.uniforms.backgroundBlurriness.value=F.backgroundBlurriness,g.material.uniforms.backgroundIntensity.value=F.backgroundIntensity,g.material.uniforms.backgroundRotation.value.setFromMatrix4(rc.makeRotationFromEuler(F.backgroundRotation)).transpose(),h.isCubeTexture&&h.isRenderTargetTexture===!1&&g.material.uniforms.backgroundRotation.value.premultiply(Vr),g.material.toneMapped=Qe.getTransfer(h.colorSpace)!==qe,(H!==h||C!==h.version||p!==e.toneMapping)&&(g.material.needsUpdate=!0,H=h,C=h.version,p=e.toneMapping),g.layers.enableAll(),L.unshift(g,g.geometry,g.material,0,0,null)):h&&h.isTexture&&(R===void 0&&(R=new It(new br(2,2),new Nt({name:"BackgroundMaterial",uniforms:qn(bt.background.uniforms),vertexShader:bt.background.vertexShader,fragmentShader:bt.background.fragmentShader,side:cn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),R.geometry.deleteAttribute("normal"),Object.defineProperty(R.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(R)),R.material.uniforms.t2D.value=h,R.material.uniforms.backgroundIntensity.value=F.backgroundIntensity,R.material.toneMapped=Qe.getTransfer(h.colorSpace)!==qe,h.matrixAutoUpdate===!0&&h.updateMatrix(),R.material.uniforms.uvTransform.value.copy(h.matrix),(H!==h||C!==h.version||p!==e.toneMapping)&&(R.material.needsUpdate=!0,H=h,C=h.version,p=e.toneMapping),R.layers.enableAll(),L.unshift(R,R.geometry,R.material,0,0,null))}function f(L,F){L.getRGB(_n,Lr(e)),t.buffers.color.setClear(_n.r,_n.g,_n.b,F,a)}function s(){g!==void 0&&(g.geometry.dispose(),g.material.dispose(),g=void 0),R!==void 0&&(R.geometry.dispose(),R.material.dispose(),R=void 0)}return{getClearColor:function(){return d},setClearColor:function(L,F=1){d.set(L),_=F,f(d,_)},getClearAlpha:function(){return _},setClearAlpha:function(L){_=L,f(d,_)},render:b,addToRenderList:y,dispose:s}}function oc(e,n){const t=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},l=p(null);let a=l,d=!1;function _(P,B,Q,Z,k){let Y=!1;const W=C(P,Z,Q,B);a!==W&&(a=W,g(a.object)),Y=S(P,Z,Q,k),Y&&b(P,Z,Q,k),k!==null&&n.update(k,e.ELEMENT_ARRAY_BUFFER),(Y||d)&&(d=!1,h(P,B,Q,Z),k!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(k).buffer))}function R(){return e.createVertexArray()}function g(P){return e.bindVertexArray(P)}function H(P){return e.deleteVertexArray(P)}function C(P,B,Q,Z){const k=Z.wireframe===!0;let Y=i[B.id];Y===void 0&&(Y={},i[B.id]=Y);const W=P.isInstancedMesh===!0?P.id:0;let $=Y[W];$===void 0&&($={},Y[W]=$);let ce=$[Q.id];ce===void 0&&(ce={},$[Q.id]=ce);let ge=ce[k];return ge===void 0&&(ge=p(R()),ce[k]=ge),ge}function p(P){const B=[],Q=[],Z=[];for(let k=0;k<t;k++)B[k]=0,Q[k]=0,Z[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:Q,attributeDivisors:Z,object:P,attributes:{},index:null}}function S(P,B,Q,Z){const k=a.attributes,Y=B.attributes;let W=0;const $=Q.getAttributes();for(const ce in $)if($[ce].location>=0){const ve=k[ce];let xe=Y[ce];if(xe===void 0&&(ce==="instanceMatrix"&&P.instanceMatrix&&(xe=P.instanceMatrix),ce==="instanceColor"&&P.instanceColor&&(xe=P.instanceColor)),ve===void 0||ve.attribute!==xe||xe&&ve.data!==xe.data)return!0;W++}return a.attributesNum!==W||a.index!==Z}function b(P,B,Q,Z){const k={},Y=B.attributes;let W=0;const $=Q.getAttributes();for(const ce in $)if($[ce].location>=0){let ve=Y[ce];ve===void 0&&(ce==="instanceMatrix"&&P.instanceMatrix&&(ve=P.instanceMatrix),ce==="instanceColor"&&P.instanceColor&&(ve=P.instanceColor));const xe={};xe.attribute=ve,ve&&ve.data&&(xe.data=ve.data),k[ce]=xe,W++}a.attributes=k,a.attributesNum=W,a.index=Z}function y(){const P=a.newAttributes;for(let B=0,Q=P.length;B<Q;B++)P[B]=0}function f(P){s(P,0)}function s(P,B){const Q=a.newAttributes,Z=a.enabledAttributes,k=a.attributeDivisors;Q[P]=1,Z[P]===0&&(e.enableVertexAttribArray(P),Z[P]=1),k[P]!==B&&(e.vertexAttribDivisor(P,B),k[P]=B)}function L(){const P=a.newAttributes,B=a.enabledAttributes;for(let Q=0,Z=B.length;Q<Z;Q++)B[Q]!==P[Q]&&(e.disableVertexAttribArray(Q),B[Q]=0)}function F(P,B,Q,Z,k,Y,W){W===!0?e.vertexAttribIPointer(P,B,Q,k,Y):e.vertexAttribPointer(P,B,Q,Z,k,Y)}function h(P,B,Q,Z){y();const k=Z.attributes,Y=Q.getAttributes(),W=B.defaultAttributeValues;for(const $ in Y){const ce=Y[$];if(ce.location>=0){let ge=k[$];if(ge===void 0&&($==="instanceMatrix"&&P.instanceMatrix&&(ge=P.instanceMatrix),$==="instanceColor"&&P.instanceColor&&(ge=P.instanceColor)),ge!==void 0){const ve=ge.normalized,xe=ge.itemSize,Xe=n.get(ge);if(Xe===void 0)continue;const rt=Xe.buffer,He=Xe.type,K=Xe.bytesPerElement,te=He===e.INT||He===e.UNSIGNED_INT||ge.gpuType===Cr;if(ge.isInterleavedBufferAttribute){const J=ge.data,be=J.stride,Ce=ge.offset;if(J.isInstancedInterleavedBuffer){for(let Ae=0;Ae<ce.locationSize;Ae++)s(ce.location+Ae,J.meshPerAttribute);P.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let Ae=0;Ae<ce.locationSize;Ae++)f(ce.location+Ae);e.bindBuffer(e.ARRAY_BUFFER,rt);for(let Ae=0;Ae<ce.locationSize;Ae++)F(ce.location+Ae,xe/ce.locationSize,He,ve,be*K,(Ce+xe/ce.locationSize*Ae)*K,te)}else{if(ge.isInstancedBufferAttribute){for(let J=0;J<ce.locationSize;J++)s(ce.location+J,ge.meshPerAttribute);P.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let J=0;J<ce.locationSize;J++)f(ce.location+J);e.bindBuffer(e.ARRAY_BUFFER,rt);for(let J=0;J<ce.locationSize;J++)F(ce.location+J,xe/ce.locationSize,He,ve,xe*K,xe/ce.locationSize*J*K,te)}}else if(W!==void 0){const ve=W[$];if(ve!==void 0)switch(ve.length){case 2:e.vertexAttrib2fv(ce.location,ve);break;case 3:e.vertexAttrib3fv(ce.location,ve);break;case 4:e.vertexAttrib4fv(ce.location,ve);break;default:e.vertexAttrib1fv(ce.location,ve)}}}}L()}function A(){m();for(const P in i){const B=i[P];for(const Q in B){const Z=B[Q];for(const k in Z){const Y=Z[k];for(const W in Y)H(Y[W].object),delete Y[W];delete Z[k]}}delete i[P]}}function v(P){if(i[P.id]===void 0)return;const B=i[P.id];for(const Q in B){const Z=B[Q];for(const k in Z){const Y=Z[k];for(const W in Y)H(Y[W].object),delete Y[W];delete Z[k]}}delete i[P.id]}function U(P){for(const B in i){const Q=i[B];for(const Z in Q){const k=Q[Z];if(k[P.id]===void 0)continue;const Y=k[P.id];for(const W in Y)H(Y[W].object),delete Y[W];delete k[P.id]}}}function c(P){for(const B in i){const Q=i[B],Z=P.isInstancedMesh===!0?P.id:0,k=Q[Z];if(k!==void 0){for(const Y in k){const W=k[Y];for(const $ in W)H(W[$].object),delete W[$];delete k[Y]}delete Q[Z],Object.keys(Q).length===0&&delete i[B]}}}function m(){N(),d=!0,a!==l&&(a=l,g(a.object))}function N(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:_,reset:m,resetDefaultState:N,dispose:A,releaseStatesOfGeometry:v,releaseStatesOfObject:c,releaseStatesOfProgram:U,initAttributes:y,enableAttribute:f,disableUnusedAttributes:L}}function sc(e,n,t){let i;function l(R){i=R}function a(R,g){e.drawArrays(i,R,g),t.update(g,i,1)}function d(R,g,H){H!==0&&(e.drawArraysInstanced(i,R,g,H),t.update(g,i,H))}function _(R,g,H){if(H===0)return;n.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,R,0,g,0,H);let p=0;for(let S=0;S<H;S++)p+=g[S];t.update(p,i,1)}this.setMode=l,this.render=a,this.renderInstances=d,this.renderMultiDraw=_}function lc(e,n,t,i){let l;function a(){if(l!==void 0)return l;if(n.has("EXT_texture_filter_anisotropic")===!0){const U=n.get("EXT_texture_filter_anisotropic");l=e.getParameter(U.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else l=0;return l}function d(U){return!(U!==Dt&&i.convert(U)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function _(U){const c=U===Ht&&(n.has("EXT_color_buffer_half_float")||n.has("EXT_color_buffer_float"));return!(U!==Ct&&i.convert(U)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&U!==Bt&&!c)}function R(U){if(U==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";U="mediump"}return U==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let g=t.precision!==void 0?t.precision:"highp";const H=R(g);H!==g&&(Be("WebGLRenderer:",g,"not supported, using",H,"instead."),g=H);const C=t.logarithmicDepthBuffer===!0,p=t.reversedDepthBuffer===!0&&n.has("EXT_clip_control");t.reversedDepthBuffer===!0&&p===!1&&Be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");const S=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),b=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=e.getParameter(e.MAX_TEXTURE_SIZE),f=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),s=e.getParameter(e.MAX_VERTEX_ATTRIBS),L=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),F=e.getParameter(e.MAX_VARYING_VECTORS),h=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),A=e.getParameter(e.MAX_SAMPLES),v=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:R,textureFormatReadable:d,textureTypeReadable:_,precision:g,logarithmicDepthBuffer:C,reversedDepthBuffer:p,maxTextures:S,maxVertexTextures:b,maxTextureSize:y,maxCubemapSize:f,maxAttributes:s,maxVertexUniforms:L,maxVaryings:F,maxFragmentUniforms:h,maxSamples:A,samples:v}}function cc(e){const n=this;let t=null,i=0,l=!1,a=!1;const d=new Ba,_=new Ne,R={value:null,needsUpdate:!1};this.uniform=R,this.numPlanes=0,this.numIntersection=0,this.init=function(C,p){const S=C.length!==0||p||i!==0||l;return l=p,i=C.length,S},this.beginShadows=function(){a=!0,H(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(C,p){t=H(C,p,0)},this.setState=function(C,p,S){const b=C.clippingPlanes,y=C.clipIntersection,f=C.clipShadows,s=e.get(C);if(!l||b===null||b.length===0||a&&!f)a?H(null):g();else{const L=a?0:i,F=L*4;let h=s.clippingState||null;R.value=h,h=H(b,p,F,S);for(let A=0;A!==F;++A)h[A]=t[A];s.clippingState=h,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=L}};function g(){R.value!==t&&(R.value=t,R.needsUpdate=i>0),n.numPlanes=i,n.numIntersection=0}function H(C,p,S,b){const y=C!==null?C.length:0;let f=null;if(y!==0){if(f=R.value,b!==!0||f===null){const s=S+y*4,L=p.matrixWorldInverse;_.getNormalMatrix(L),(f===null||f.length<s)&&(f=new Float32Array(s));for(let F=0,h=S;F!==y;++F,h+=4)d.copy(C[F]).applyMatrix4(L,_),d.normal.toArray(f,h),f[h+3]=d.constant}R.value=f,R.needsUpdate=!0}return n.numPlanes=y,n.numIntersection=0,f}}const Gt=4,Zi=[.125,.215,.35,.446,.526,.582],Wt=20,fc=256,rn=new Sr,$i=new $e;let Gn=null,Hn=0,Vn=0,Wn=!1;const dc=new De;class Qi{constructor(n){this._renderer=n,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(n,t=0,i=.1,l=100,a={}){const{size:d=256,position:_=dc}=a;Gn=this._renderer.getRenderTarget(),Hn=this._renderer.getActiveCubeFace(),Vn=this._renderer.getActiveMipmapLevel(),Wn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(d);const R=this._allocateTargets();return R.depthBuffer=!0,this._sceneToCubeUV(n,i,l,R,_),t>0&&this._blur(R,0,0,t),this._applyPMREM(R),this._cleanup(R),R}fromEquirectangular(n,t=null){return this._fromTexture(n,t)}fromCubemap(n,t=null){return this._fromTexture(n,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=er(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ji(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(n){this._lodMax=Math.floor(Math.log2(n)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let n=0;n<this._lodMeshes.length;n++)this._lodMeshes[n].geometry.dispose()}_cleanup(n){this._renderer.setRenderTarget(Gn,Hn,Vn),this._renderer.xr.enabled=Wn,n.scissorTest=!1,Kt(n,0,0,n.width,n.height)}_fromTexture(n,t){n.mapping===un||n.mapping===en?this._setSize(n.image.length===0?16:n.image[0].width||n.image[0].image.width):this._setSize(n.image.width/4),Gn=this._renderer.getRenderTarget(),Hn=this._renderer.getActiveCubeFace(),Vn=this._renderer.getActiveMipmapLevel(),Wn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(n,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const n=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:vt,minFilter:vt,generateMipmaps:!1,type:Ht,format:Dt,colorSpace:Gr,depthBuffer:!1},l=Ji(n,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==n||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ji(n,t,i);const{_lodMax:a}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=uc(a)),this._blurMaterial=hc(a,n,t),this._ggxMaterial=pc(a,n,t)}return l}_compileMaterial(n){const t=new It(new An,n);this._renderer.compile(t,rn)}_sceneToCubeUV(n,t,i,l,a){const R=new vn(90,1,t,i),g=[1,-1,1,1,1,1],H=[1,1,1,-1,-1,-1],C=this._renderer,p=C.autoClear,S=C.toneMapping;C.getClearColor($i),C.toneMapping=Pt,C.autoClear=!1,C.state.buffers.depth.getReversed()&&(C.setRenderTarget(l),C.clearDepth(),C.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new It(new bn,new po({name:"PMREM.Background",side:St,depthWrite:!1,depthTest:!1})));const y=this._backgroundBox,f=y.material;let s=!1;const L=n.background;L?L.isColor&&(f.color.copy(L),n.background=null,s=!0):(f.color.copy($i),s=!0);for(let F=0;F<6;F++){const h=F%3;h===0?(R.up.set(0,g[F],0),R.position.set(a.x,a.y,a.z),R.lookAt(a.x+H[F],a.y,a.z)):h===1?(R.up.set(0,0,g[F]),R.position.set(a.x,a.y,a.z),R.lookAt(a.x,a.y+H[F],a.z)):(R.up.set(0,g[F],0),R.position.set(a.x,a.y,a.z),R.lookAt(a.x,a.y,a.z+H[F]));const A=this._cubeSize;Kt(l,h*A,F>2?A:0,A,A),C.setRenderTarget(l),s&&C.render(y,R),C.render(n,R)}C.toneMapping=S,C.autoClear=p,n.background=L}_textureToCubeUV(n,t){const i=this._renderer,l=n.mapping===un||n.mapping===en;l?(this._cubemapMaterial===null&&(this._cubemapMaterial=er()),this._cubemapMaterial.uniforms.flipEnvMap.value=n.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ji());const a=l?this._cubemapMaterial:this._equirectMaterial,d=this._lodMeshes[0];d.material=a;const _=a.uniforms;_.envMap.value=n;const R=this._cubeSize;Kt(t,0,0,3*R,2*R),i.setRenderTarget(t),i.render(d,rn)}_applyPMREM(n){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const l=this._lodMeshes.length;for(let a=1;a<l;a++)this._applyGGXFilter(n,a-1,a);t.autoClear=i}_applyGGXFilter(n,t,i){const l=this._renderer,a=this._pingPongRenderTarget,d=this._ggxMaterial,_=this._lodMeshes[i];_.material=d;const R=d.uniforms,g=i/(this._lodMeshes.length-1),H=t/(this._lodMeshes.length-1),C=Math.sqrt(g*g-H*H),p=0+g*1.25,S=C*p,{_lodMax:b}=this,y=this._sizeLods[i],f=3*y*(i>b-Gt?i-b+Gt:0),s=4*(this._cubeSize-y);R.envMap.value=n.texture,R.roughness.value=S,R.mipInt.value=b-t,Kt(a,f,s,3*y,2*y),l.setRenderTarget(a),l.render(_,rn),R.envMap.value=a.texture,R.roughness.value=0,R.mipInt.value=b-i,Kt(n,f,s,3*y,2*y),l.setRenderTarget(n),l.render(_,rn)}_blur(n,t,i,l,a){const d=this._pingPongRenderTarget;this._halfBlur(n,d,t,i,l,"latitudinal",a),this._halfBlur(d,n,i,i,l,"longitudinal",a)}_halfBlur(n,t,i,l,a,d,_){const R=this._renderer,g=this._blurMaterial;d!=="latitudinal"&&d!=="longitudinal"&&Ze("blur direction must be either latitudinal or longitudinal!");const H=3,C=this._lodMeshes[l];C.material=g;const p=g.uniforms,S=this._sizeLods[i]-1,b=isFinite(a)?Math.PI/(2*S):2*Math.PI/(2*Wt-1),y=a/b,f=isFinite(a)?1+Math.floor(H*y):Wt;f>Wt&&Be(`sigmaRadians, ${a}, is too large and will clip, as it requested ${f} samples when the maximum is set to ${Wt}`);const s=[];let L=0;for(let U=0;U<Wt;++U){const c=U/y,m=Math.exp(-c*c/2);s.push(m),U===0?L+=m:U<f&&(L+=2*m)}for(let U=0;U<s.length;U++)s[U]=s[U]/L;p.envMap.value=n.texture,p.samples.value=f,p.weights.value=s,p.latitudinal.value=d==="latitudinal",_&&(p.poleAxis.value=_);const{_lodMax:F}=this;p.dTheta.value=b,p.mipInt.value=F-i;const h=this._sizeLods[l],A=3*h*(l>F-Gt?l-F+Gt:0),v=4*(this._cubeSize-h);Kt(t,A,v,3*h,2*h),R.setRenderTarget(t),R.render(C,rn)}}function uc(e){const n=[],t=[],i=[];let l=e;const a=e-Gt+1+Zi.length;for(let d=0;d<a;d++){const _=Math.pow(2,l);n.push(_);let R=1/_;d>e-Gt?R=Zi[d-e+Gt-1]:d===0&&(R=0),t.push(R);const g=1/(_-2),H=-g,C=1+g,p=[H,H,C,H,C,C,H,H,C,C,H,C],S=6,b=6,y=3,f=2,s=1,L=new Float32Array(y*b*S),F=new Float32Array(f*b*S),h=new Float32Array(s*b*S);for(let v=0;v<S;v++){const U=v%3*2/3-1,c=v>2?0:-1,m=[U,c,0,U+2/3,c,0,U+2/3,c+1,0,U,c,0,U+2/3,c+1,0,U,c+1,0];L.set(m,y*b*v),F.set(p,f*b*v);const N=[v,v,v,v,v,v];h.set(N,s*b*v)}const A=new An;A.setAttribute("position",new Sn(L,y)),A.setAttribute("uv",new Sn(F,f)),A.setAttribute("faceIndex",new Sn(h,s)),i.push(new It(A,null)),l>Gt&&l--}return{lodMeshes:i,sizeLods:n,sigmas:t}}function Ji(e,n,t){const i=new Lt(e,n,t);return i.texture.mapping=Rn,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Kt(e,n,t,i,l){e.viewport.set(n,t,i,l),e.scissor.set(n,t,i,l)}function pc(e,n,t){return new Nt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:fc,CUBEUV_TEXEL_WIDTH:1/n,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Cn(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function hc(e,n,t){const i=new Float32Array(Wt),l=new De(0,1,0);return new Nt({name:"SphericalGaussianBlur",defines:{n:Wt,CUBEUV_TEXEL_WIDTH:1/n,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:l}},vertexShader:Cn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function ji(){return new Nt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Cn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function er(){return new Nt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Cn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function Cn(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}class Wr extends Lt{constructor(n=1,t={}){super(n,n,t),this.isWebGLCubeRenderTarget=!0;const i={width:n,height:n,depth:1},l=[i,i,i,i,i,i];this.texture=new Ur(l),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(n,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},l=new bn(5,5,5),a=new Nt({name:"CubemapFromEquirect",uniforms:qn(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:St,blending:wt});a.uniforms.tEquirect.value=t;const d=new It(l,a),_=t.minFilter;return t.minFilter===Zt&&(t.minFilter=vt),new lo(1,10,this).update(n,d),t.minFilter=_,d.geometry.dispose(),d.material.dispose(),this}clear(n,t=!0,i=!0,l=!0){const a=n.getRenderTarget();for(let d=0;d<6;d++)n.setRenderTarget(this,d),n.clear(t,i,l);n.setRenderTarget(a)}}function mc(e){let n=new WeakMap,t=new WeakMap,i=null;function l(p,S=!1){return p==null?null:S?d(p):a(p)}function a(p){if(p&&p.isTexture){const S=p.mapping;if(S===On||S===Bn)if(n.has(p)){const b=n.get(p).texture;return _(b,p.mapping)}else{const b=p.image;if(b&&b.height>0){const y=new Wr(b.height);return y.fromEquirectangularTexture(e,p),n.set(p,y),p.addEventListener("dispose",g),_(y.texture,p.mapping)}else return null}}return p}function d(p){if(p&&p.isTexture){const S=p.mapping,b=S===On||S===Bn,y=S===un||S===en;if(b||y){let f=t.get(p);const s=f!==void 0?f.texture.pmremVersion:0;if(p.isRenderTargetTexture&&p.pmremVersion!==s)return i===null&&(i=new Qi(e)),f=b?i.fromEquirectangular(p,f):i.fromCubemap(p,f),f.texture.pmremVersion=p.pmremVersion,t.set(p,f),f.texture;if(f!==void 0)return f.texture;{const L=p.image;return b&&L&&L.height>0||y&&L&&R(L)?(i===null&&(i=new Qi(e)),f=b?i.fromEquirectangular(p):i.fromCubemap(p),f.texture.pmremVersion=p.pmremVersion,t.set(p,f),p.addEventListener("dispose",H),f.texture):null}}}return p}function _(p,S){return S===On?p.mapping=un:S===Bn&&(p.mapping=en),p}function R(p){let S=0;const b=6;for(let y=0;y<b;y++)p[y]!==void 0&&S++;return S===b}function g(p){const S=p.target;S.removeEventListener("dispose",g);const b=n.get(S);b!==void 0&&(n.delete(S),b.dispose())}function H(p){const S=p.target;S.removeEventListener("dispose",H);const b=t.get(S);b!==void 0&&(t.delete(S),b.dispose())}function C(){n=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:l,dispose:C}}function _c(e){const n={};function t(i){if(n[i]!==void 0)return n[i];const l=e.getExtension(i);return n[i]=l,l}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const l=t(i);return l===null&&da("WebGLRenderer: "+i+" extension not supported."),l}}}function gc(e,n,t,i){const l={},a=new WeakMap;function d(C){const p=C.target;p.index!==null&&n.remove(p.index);for(const b in p.attributes)n.remove(p.attributes[b]);p.removeEventListener("dispose",d),delete l[p.id];const S=a.get(p);S&&(n.remove(S),a.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function _(C,p){return l[p.id]===!0||(p.addEventListener("dispose",d),l[p.id]=!0,t.memory.geometries++),p}function R(C){const p=C.attributes;for(const S in p)n.update(p[S],e.ARRAY_BUFFER)}function g(C){const p=[],S=C.index,b=C.attributes.position;let y=0;if(b===void 0)return;if(S!==null){const L=S.array;y=S.version;for(let F=0,h=L.length;F<h;F+=3){const A=L[F+0],v=L[F+1],U=L[F+2];p.push(A,v,v,U,U,A)}}else{const L=b.array;y=b.version;for(let F=0,h=L.length/3-1;F<h;F+=3){const A=F+0,v=F+1,U=F+2;p.push(A,v,v,U,U,A)}}const f=new(b.count>=65535?co:fo)(p,1);f.version=y;const s=a.get(C);s&&n.remove(s),a.set(C,f)}function H(C){const p=a.get(C);if(p){const S=C.index;S!==null&&p.version<S.version&&g(C)}else g(C);return a.get(C)}return{get:_,update:R,getWireframeAttribute:H}}function vc(e,n,t){let i;function l(C){i=C}let a,d;function _(C){a=C.type,d=C.bytesPerElement}function R(C,p){e.drawElements(i,p,a,C*d),t.update(p,i,1)}function g(C,p,S){S!==0&&(e.drawElementsInstanced(i,p,a,C*d,S),t.update(p,i,S))}function H(C,p,S){if(S===0)return;n.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,a,C,0,S);let y=0;for(let f=0;f<S;f++)y+=p[f];t.update(y,i,1)}this.setMode=l,this.setIndex=_,this.render=R,this.renderInstances=g,this.renderMultiDraw=H}function Sc(e){const n={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(a,d,_){switch(t.calls++,d){case e.TRIANGLES:t.triangles+=_*(a/3);break;case e.LINES:t.lines+=_*(a/2);break;case e.LINE_STRIP:t.lines+=_*(a-1);break;case e.LINE_LOOP:t.lines+=_*a;break;case e.POINTS:t.points+=_*a;break;default:Ze("WebGLInfo: Unknown draw mode:",d);break}}function l(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:n,render:t,programs:null,autoReset:!0,reset:l,update:i}}function Ec(e,n,t){const i=new WeakMap,l=new mt;function a(d,_,R){const g=d.morphTargetInfluences,H=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,C=H!==void 0?H.length:0;let p=i.get(_);if(p===void 0||p.count!==C){let m=function(){U.dispose(),i.delete(_),_.removeEventListener("dispose",m)};p!==void 0&&p.texture.dispose();const S=_.morphAttributes.position!==void 0,b=_.morphAttributes.normal!==void 0,y=_.morphAttributes.color!==void 0,f=_.morphAttributes.position||[],s=_.morphAttributes.normal||[],L=_.morphAttributes.color||[];let F=0;S===!0&&(F=1),b===!0&&(F=2),y===!0&&(F=3);let h=_.attributes.position.count*F,A=1;h>n.maxTextureSize&&(A=Math.ceil(h/n.maxTextureSize),h=n.maxTextureSize);const v=new Float32Array(h*A*4*C),U=new Pr(v,h,A,C);U.type=Bt,U.needsUpdate=!0;const c=F*4;for(let N=0;N<C;N++){const P=f[N],B=s[N],Q=L[N],Z=h*A*4*N;for(let k=0;k<P.count;k++){const Y=k*c;S===!0&&(l.fromBufferAttribute(P,k),v[Z+Y+0]=l.x,v[Z+Y+1]=l.y,v[Z+Y+2]=l.z,v[Z+Y+3]=0),b===!0&&(l.fromBufferAttribute(B,k),v[Z+Y+4]=l.x,v[Z+Y+5]=l.y,v[Z+Y+6]=l.z,v[Z+Y+7]=0),y===!0&&(l.fromBufferAttribute(Q,k),v[Z+Y+8]=l.x,v[Z+Y+9]=l.y,v[Z+Y+10]=l.z,v[Z+Y+11]=Q.itemSize===4?l.w:1)}}p={count:C,texture:U,size:new _t(h,A)},i.set(_,p),_.addEventListener("dispose",m)}if(d.isInstancedMesh===!0&&d.morphTexture!==null)R.getUniforms().setValue(e,"morphTexture",d.morphTexture,t);else{let S=0;for(let y=0;y<g.length;y++)S+=g[y];const b=_.morphTargetsRelative?1:1-S;R.getUniforms().setValue(e,"morphTargetBaseInfluence",b),R.getUniforms().setValue(e,"morphTargetInfluences",g)}R.getUniforms().setValue(e,"morphTargetsTexture",p.texture,t),R.getUniforms().setValue(e,"morphTargetsTextureSize",p.size)}return{update:a}}function xc(e,n,t,i,l){let a=new WeakMap;function d(g){const H=l.render.frame,C=g.geometry,p=n.get(g,C);if(a.get(p)!==H&&(n.update(p),a.set(p,H)),g.isInstancedMesh&&(g.hasEventListener("dispose",R)===!1&&g.addEventListener("dispose",R),a.get(g)!==H&&(t.update(g.instanceMatrix,e.ARRAY_BUFFER),g.instanceColor!==null&&t.update(g.instanceColor,e.ARRAY_BUFFER),a.set(g,H))),g.isSkinnedMesh){const S=g.skeleton;a.get(S)!==H&&(S.update(),a.set(S,H))}return p}function _(){a=new WeakMap}function R(g){const H=g.target;H.removeEventListener("dispose",R),i.releaseStatesOfObject(H),t.remove(H.instanceMatrix),H.instanceColor!==null&&t.remove(H.instanceColor)}return{update:d,dispose:_}}const Mc={[Or]:"LINEAR_TONE_MAPPING",[Fr]:"REINHARD_TONE_MAPPING",[yr]:"CINEON_TONE_MAPPING",[Nr]:"ACES_FILMIC_TONE_MAPPING",[Ir]:"AGX_TONE_MAPPING",[wr]:"NEUTRAL_TONE_MAPPING",[Dr]:"CUSTOM_TONE_MAPPING"};function Tc(e,n,t,i,l,a){const d=new Lt(n,t,{type:e,depthBuffer:l,stencilBuffer:a,samples:i?4:0,depthTexture:l?new fn(n,t):void 0}),_=new Lt(n,t,{type:Ht,depthBuffer:!1,stencilBuffer:!1}),R=new An;R.setAttribute("position",new fi([-1,3,0,-1,-1,0,3,-1,0],3)),R.setAttribute("uv",new fi([0,2,0,0,2,0],2));const g=new oa({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),H=new It(R,g),C=new Sr(-1,1,1,-1,0,1);let p=null,S=null,b=!1,y,f=null,s=[],L=!1;this.setSize=function(F,h){d.setSize(F,h),_.setSize(F,h);for(let A=0;A<s.length;A++){const v=s[A];v.setSize&&v.setSize(F,h)}},this.setEffects=function(F){s=F,L=s.length>0&&s[0].isRenderPass===!0;const h=d.width,A=d.height;for(let v=0;v<s.length;v++){const U=s[v];U.setSize&&U.setSize(h,A)}},this.begin=function(F,h){if(b||F.toneMapping===Pt&&s.length===0)return!1;if(f=h,h!==null){const A=h.width,v=h.height;(d.width!==A||d.height!==v)&&this.setSize(A,v)}return L===!1&&F.setRenderTarget(d),y=F.toneMapping,F.toneMapping=Pt,!0},this.hasRenderPass=function(){return L},this.end=function(F,h){F.toneMapping=y,b=!0;let A=d,v=_;for(let U=0;U<s.length;U++){const c=s[U];if(c.enabled!==!1&&(c.render(F,v,A,h),c.needsSwap!==!1)){const m=A;A=v,v=m}}if(p!==F.outputColorSpace||S!==F.toneMapping){p=F.outputColorSpace,S=F.toneMapping,g.defines={},Qe.getTransfer(p)===qe&&(g.defines.SRGB_TRANSFER="");const U=Mc[S];U&&(g.defines[U]=""),g.needsUpdate=!0}g.uniforms.tDiffuse.value=A.texture,F.setRenderTarget(f),F.render(H,C),f=null,b=!1},this.isCompositing=function(){return b},this.dispose=function(){d.depthTexture&&d.depthTexture.dispose(),d.dispose(),_.dispose(),R.dispose(),g.dispose()}}const kr=new So,Zn=new fn(1,1),zr=new Pr,Xr=new ho,Yr=new Ur,tr=[],nr=[],ir=new Float32Array(16),rr=new Float32Array(9),ar=new Float32Array(4);function tn(e,n,t){const i=e[0];if(i<=0||i>0)return e;const l=n*t;let a=tr[l];if(a===void 0&&(a=new Float32Array(l),tr[l]=a),n!==0){i.toArray(a,0);for(let d=1,_=0;d!==n;++d)_+=t,e[d].toArray(a,_)}return a}function lt(e,n){if(e.length!==n.length)return!1;for(let t=0,i=e.length;t<i;t++)if(e[t]!==n[t])return!1;return!0}function ct(e,n){for(let t=0,i=n.length;t<i;t++)e[t]=n[t]}function Pn(e,n){let t=nr[n];t===void 0&&(t=new Int32Array(n),nr[n]=t);for(let i=0;i!==n;++i)t[i]=e.allocateTextureUnit();return t}function Ac(e,n){const t=this.cache;t[0]!==n&&(e.uniform1f(this.addr,n),t[0]=n)}function Rc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2f(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(lt(t,n))return;e.uniform2fv(this.addr,n),ct(t,n)}}function bc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3f(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else if(n.r!==void 0)(t[0]!==n.r||t[1]!==n.g||t[2]!==n.b)&&(e.uniform3f(this.addr,n.r,n.g,n.b),t[0]=n.r,t[1]=n.g,t[2]=n.b);else{if(lt(t,n))return;e.uniform3fv(this.addr,n),ct(t,n)}}function Cc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4f(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(lt(t,n))return;e.uniform4fv(this.addr,n),ct(t,n)}}function Pc(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(lt(t,n))return;e.uniformMatrix2fv(this.addr,!1,n),ct(t,n)}else{if(lt(t,i))return;ar.set(i),e.uniformMatrix2fv(this.addr,!1,ar),ct(t,i)}}function Lc(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(lt(t,n))return;e.uniformMatrix3fv(this.addr,!1,n),ct(t,n)}else{if(lt(t,i))return;rr.set(i),e.uniformMatrix3fv(this.addr,!1,rr),ct(t,i)}}function Uc(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(lt(t,n))return;e.uniformMatrix4fv(this.addr,!1,n),ct(t,n)}else{if(lt(t,i))return;ir.set(i),e.uniformMatrix4fv(this.addr,!1,ir),ct(t,i)}}function Dc(e,n){const t=this.cache;t[0]!==n&&(e.uniform1i(this.addr,n),t[0]=n)}function wc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2i(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(lt(t,n))return;e.uniform2iv(this.addr,n),ct(t,n)}}function Ic(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3i(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(lt(t,n))return;e.uniform3iv(this.addr,n),ct(t,n)}}function Nc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4i(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(lt(t,n))return;e.uniform4iv(this.addr,n),ct(t,n)}}function yc(e,n){const t=this.cache;t[0]!==n&&(e.uniform1ui(this.addr,n),t[0]=n)}function Fc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2ui(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(lt(t,n))return;e.uniform2uiv(this.addr,n),ct(t,n)}}function Oc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3ui(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(lt(t,n))return;e.uniform3uiv(this.addr,n),ct(t,n)}}function Bc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4ui(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(lt(t,n))return;e.uniform4uiv(this.addr,n),ct(t,n)}}function Gc(e,n,t){const i=this.cache,l=t.allocateTextureUnit();i[0]!==l&&(e.uniform1i(this.addr,l),i[0]=l);let a;this.type===e.SAMPLER_2D_SHADOW?(Zn.compareFunction=t.isReversedDepthBuffer()?Qn:Jn,a=Zn):a=kr,t.setTexture2D(n||a,l)}function Hc(e,n,t){const i=this.cache,l=t.allocateTextureUnit();i[0]!==l&&(e.uniform1i(this.addr,l),i[0]=l),t.setTexture3D(n||Xr,l)}function Vc(e,n,t){const i=this.cache,l=t.allocateTextureUnit();i[0]!==l&&(e.uniform1i(this.addr,l),i[0]=l),t.setTextureCube(n||Yr,l)}function Wc(e,n,t){const i=this.cache,l=t.allocateTextureUnit();i[0]!==l&&(e.uniform1i(this.addr,l),i[0]=l),t.setTexture2DArray(n||zr,l)}function kc(e){switch(e){case 5126:return Ac;case 35664:return Rc;case 35665:return bc;case 35666:return Cc;case 35674:return Pc;case 35675:return Lc;case 35676:return Uc;case 5124:case 35670:return Dc;case 35667:case 35671:return wc;case 35668:case 35672:return Ic;case 35669:case 35673:return Nc;case 5125:return yc;case 36294:return Fc;case 36295:return Oc;case 36296:return Bc;case 35678:case 36198:case 36298:case 36306:case 35682:return Gc;case 35679:case 36299:case 36307:return Hc;case 35680:case 36300:case 36308:case 36293:return Vc;case 36289:case 36303:case 36311:case 36292:return Wc}}function zc(e,n){e.uniform1fv(this.addr,n)}function Xc(e,n){const t=tn(n,this.size,2);e.uniform2fv(this.addr,t)}function Yc(e,n){const t=tn(n,this.size,3);e.uniform3fv(this.addr,t)}function Kc(e,n){const t=tn(n,this.size,4);e.uniform4fv(this.addr,t)}function qc(e,n){const t=tn(n,this.size,4);e.uniformMatrix2fv(this.addr,!1,t)}function Zc(e,n){const t=tn(n,this.size,9);e.uniformMatrix3fv(this.addr,!1,t)}function $c(e,n){const t=tn(n,this.size,16);e.uniformMatrix4fv(this.addr,!1,t)}function Qc(e,n){e.uniform1iv(this.addr,n)}function Jc(e,n){e.uniform2iv(this.addr,n)}function jc(e,n){e.uniform3iv(this.addr,n)}function ef(e,n){e.uniform4iv(this.addr,n)}function tf(e,n){e.uniform1uiv(this.addr,n)}function nf(e,n){e.uniform2uiv(this.addr,n)}function rf(e,n){e.uniform3uiv(this.addr,n)}function af(e,n){e.uniform4uiv(this.addr,n)}function of(e,n,t){const i=this.cache,l=n.length,a=Pn(t,l);lt(i,a)||(e.uniform1iv(this.addr,a),ct(i,a));let d;this.type===e.SAMPLER_2D_SHADOW?d=Zn:d=kr;for(let _=0;_!==l;++_)t.setTexture2D(n[_]||d,a[_])}function sf(e,n,t){const i=this.cache,l=n.length,a=Pn(t,l);lt(i,a)||(e.uniform1iv(this.addr,a),ct(i,a));for(let d=0;d!==l;++d)t.setTexture3D(n[d]||Xr,a[d])}function lf(e,n,t){const i=this.cache,l=n.length,a=Pn(t,l);lt(i,a)||(e.uniform1iv(this.addr,a),ct(i,a));for(let d=0;d!==l;++d)t.setTextureCube(n[d]||Yr,a[d])}function cf(e,n,t){const i=this.cache,l=n.length,a=Pn(t,l);lt(i,a)||(e.uniform1iv(this.addr,a),ct(i,a));for(let d=0;d!==l;++d)t.setTexture2DArray(n[d]||zr,a[d])}function ff(e){switch(e){case 5126:return zc;case 35664:return Xc;case 35665:return Yc;case 35666:return Kc;case 35674:return qc;case 35675:return Zc;case 35676:return $c;case 5124:case 35670:return Qc;case 35667:case 35671:return Jc;case 35668:case 35672:return jc;case 35669:case 35673:return ef;case 5125:return tf;case 36294:return nf;case 36295:return rf;case 36296:return af;case 35678:case 36198:case 36298:case 36306:case 35682:return of;case 35679:case 36299:case 36307:return sf;case 35680:case 36300:case 36308:case 36293:return lf;case 36289:case 36303:case 36311:case 36292:return cf}}class df{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.setValue=kc(t.type)}}class uf{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ff(t.type)}}class pf{constructor(n){this.id=n,this.seq=[],this.map={}}setValue(n,t,i){const l=this.seq;for(let a=0,d=l.length;a!==d;++a){const _=l[a];_.setValue(n,t[_.id],i)}}}const kn=/(\w+)(\])?(\[|\.)?/g;function or(e,n){e.seq.push(n),e.map[n.id]=n}function hf(e,n,t){const i=e.name,l=i.length;for(kn.lastIndex=0;;){const a=kn.exec(i),d=kn.lastIndex;let _=a[1];const R=a[2]==="]",g=a[3];if(R&&(_=_|0),g===void 0||g==="["&&d+2===l){or(t,g===void 0?new df(_,e,n):new uf(_,e,n));break}else{let C=t.map[_];C===void 0&&(C=new pf(_),or(t,C)),t=C}}}class Mn{constructor(n,t){this.seq=[],this.map={};const i=n.getProgramParameter(t,n.ACTIVE_UNIFORMS);for(let d=0;d<i;++d){const _=n.getActiveUniform(t,d),R=n.getUniformLocation(t,_.name);hf(_,R,this)}const l=[],a=[];for(const d of this.seq)d.type===n.SAMPLER_2D_SHADOW||d.type===n.SAMPLER_CUBE_SHADOW||d.type===n.SAMPLER_2D_ARRAY_SHADOW?l.push(d):a.push(d);l.length>0&&(this.seq=l.concat(a))}setValue(n,t,i,l){const a=this.map[t];a!==void 0&&a.setValue(n,i,l)}setOptional(n,t,i){const l=t[i];l!==void 0&&this.setValue(n,i,l)}static upload(n,t,i,l){for(let a=0,d=t.length;a!==d;++a){const _=t[a],R=i[_.id];R.needsUpdate!==!1&&_.setValue(n,R.value,l)}}static seqWithValue(n,t){const i=[];for(let l=0,a=n.length;l!==a;++l){const d=n[l];d.id in t&&i.push(d)}return i}}function sr(e,n,t){const i=e.createShader(n);return e.shaderSource(i,t),e.compileShader(i),i}const mf=37297;let _f=0;function gf(e,n){const t=e.split(`
`),i=[],l=Math.max(n-6,0),a=Math.min(n+6,t.length);for(let d=l;d<a;d++){const _=d+1;i.push(`${_===n?">":" "} ${_}: ${t[d]}`)}return i.join(`
`)}const lr=new Ne;function vf(e){Qe._getMatrix(lr,Qe.workingColorSpace,e);const n=`mat3( ${lr.elements.map(t=>t.toFixed(4))} )`;switch(Qe.getTransfer(e)){case Br:return[n,"LinearTransferOETF"];case qe:return[n,"sRGBTransferOETF"];default:return Be("WebGLProgram: Unsupported color space: ",e),[n,"LinearTransferOETF"]}}function cr(e,n,t){const i=e.getShaderParameter(n,e.COMPILE_STATUS),a=(e.getShaderInfoLog(n)||"").trim();if(i&&a==="")return"";const d=/ERROR: 0:(\d+)/.exec(a);if(d){const _=parseInt(d[1]);return t.toUpperCase()+`

`+a+`

`+gf(e.getShaderSource(n),_)}else return a}function Sf(e,n){const t=vf(n);return[`vec4 ${e}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}const Ef={[Or]:"Linear",[Fr]:"Reinhard",[yr]:"Cineon",[Nr]:"ACESFilmic",[Ir]:"AgX",[wr]:"Neutral",[Dr]:"Custom"};function xf(e,n){const t=Ef[n];return t===void 0?(Be("WebGLProgram: Unsupported toneMapping:",n),"vec3 "+e+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+e+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const gn=new De;function Mf(){Qe.getLuminanceCoefficients(gn);const e=gn.x.toFixed(4),n=gn.y.toFixed(4),t=gn.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${n}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Tf(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ln).join(`
`)}function Af(e){const n=[];for(const t in e){const i=e[t];i!==!1&&n.push("#define "+t+" "+i)}return n.join(`
`)}function Rf(e,n){const t={},i=e.getProgramParameter(n,e.ACTIVE_ATTRIBUTES);for(let l=0;l<i;l++){const a=e.getActiveAttrib(n,l),d=a.name;let _=1;a.type===e.FLOAT_MAT2&&(_=2),a.type===e.FLOAT_MAT3&&(_=3),a.type===e.FLOAT_MAT4&&(_=4),t[d]={type:a.type,location:e.getAttribLocation(n,d),locationSize:_}}return t}function ln(e){return e!==""}function fr(e,n){const t=n.numSpotLightShadows+n.numSpotLightMaps-n.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,n.numDirLights).replace(/NUM_SPOT_LIGHTS/g,n.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,n.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,n.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,n.numPointLights).replace(/NUM_HEMI_LIGHTS/g,n.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,n.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,n.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,n.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,n.numPointLightShadows)}function dr(e,n){return e.replace(/NUM_CLIPPING_PLANES/g,n.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,n.numClippingPlanes-n.numClipIntersection)}const bf=/^[ \t]*#include +<([\w\d./]+)>/gm;function $n(e){return e.replace(bf,Pf)}const Cf=new Map;function Pf(e,n){let t=Ue[n];if(t===void 0){const i=Cf.get(n);if(i!==void 0)t=Ue[i],Be('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',n,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+n+">")}return $n(t)}const Lf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ur(e){return e.replace(Lf,Uf)}function Uf(e,n,t,i){let l="";for(let a=parseInt(n);a<parseInt(t);a++)l+=i.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return l}function pr(e){let n=`precision ${e.precision} float;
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
	`;return e.precision==="highp"?n+=`
#define HIGH_PRECISION`:e.precision==="mediump"?n+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(n+=`
#define LOW_PRECISION`),n}const Df={[En]:"SHADOWMAP_TYPE_PCF",[sn]:"SHADOWMAP_TYPE_VSM"};function wf(e){return Df[e.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const If={[un]:"ENVMAP_TYPE_CUBE",[en]:"ENVMAP_TYPE_CUBE",[Rn]:"ENVMAP_TYPE_CUBE_UV"};function Nf(e){return e.envMap===!1?"ENVMAP_TYPE_CUBE":If[e.envMapMode]||"ENVMAP_TYPE_CUBE"}const yf={[en]:"ENVMAP_MODE_REFRACTION"};function Ff(e){return e.envMap===!1?"ENVMAP_MODE_REFLECTION":yf[e.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Of={[vo]:"ENVMAP_BLENDING_MULTIPLY",[go]:"ENVMAP_BLENDING_MIX",[_o]:"ENVMAP_BLENDING_ADD"};function Bf(e){return e.envMap===!1?"ENVMAP_BLENDING_NONE":Of[e.combine]||"ENVMAP_BLENDING_NONE"}function Gf(e){const n=e.envMapCubeUVHeight;if(n===null)return null;const t=Math.log2(n)-2,i=1/n;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Hf(e,n,t,i){const l=e.getContext(),a=t.defines;let d=t.vertexShader,_=t.fragmentShader;const R=wf(t),g=Nf(t),H=Ff(t),C=Bf(t),p=Gf(t),S=Tf(t),b=Af(a),y=l.createProgram();let f,s,L=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,b].filter(ln).join(`
`),f.length>0&&(f+=`
`),s=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,b].filter(ln).join(`
`),s.length>0&&(s+=`
`)):(f=[pr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,b,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+H:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+R:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ln).join(`
`),s=[pr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,b,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+g:"",t.envMap?"#define "+H:"",t.envMap?"#define "+C:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+R:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Pt?"#define TONE_MAPPING":"",t.toneMapping!==Pt?Ue.tonemapping_pars_fragment:"",t.toneMapping!==Pt?xf("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ue.colorspace_pars_fragment,Sf("linearToOutputTexel",t.outputColorSpace),Mf(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ln).join(`
`)),d=$n(d),d=fr(d,t),d=dr(d,t),_=$n(_),_=fr(_,t),_=dr(_,t),d=ur(d),_=ur(_),t.isRawShaderMaterial!==!0&&(L=`#version 300 es
`,f=[S,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,s=["#define varying in",t.glslVersion===qi?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===qi?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+s);const F=L+f+d,h=L+s+_,A=sr(l,l.VERTEX_SHADER,F),v=sr(l,l.FRAGMENT_SHADER,h);l.attachShader(y,A),l.attachShader(y,v),t.index0AttributeName!==void 0?l.bindAttribLocation(y,0,t.index0AttributeName):t.hasPositionAttribute===!0&&l.bindAttribLocation(y,0,"position"),l.linkProgram(y);function U(P){if(e.debug.checkShaderErrors){const B=l.getProgramInfoLog(y)||"",Q=l.getShaderInfoLog(A)||"",Z=l.getShaderInfoLog(v)||"",k=B.trim(),Y=Q.trim(),W=Z.trim();let $=!0,ce=!0;if(l.getProgramParameter(y,l.LINK_STATUS)===!1)if($=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(l,y,A,v);else{const ge=cr(l,A,"vertex"),ve=cr(l,v,"fragment");Ze("WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(y,l.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+k+`
`+ge+`
`+ve)}else k!==""?Be("WebGLProgram: Program Info Log:",k):(Y===""||W==="")&&(ce=!1);ce&&(P.diagnostics={runnable:$,programLog:k,vertexShader:{log:Y,prefix:f},fragmentShader:{log:W,prefix:s}})}l.deleteShader(A),l.deleteShader(v),c=new Mn(l,y),m=Rf(l,y)}let c;this.getUniforms=function(){return c===void 0&&U(this),c};let m;this.getAttributes=function(){return m===void 0&&U(this),m};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=l.getProgramParameter(y,mf)),N},this.destroy=function(){i.releaseStatesOfProgram(this),l.deleteProgram(y),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=_f++,this.cacheKey=n,this.usedTimes=1,this.program=y,this.vertexShader=A,this.fragmentShader=v,this}let Vf=0;class Wf{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(n,t,i){const l=this._getShaderCacheForMaterial(n);return l.has(t)===!1&&(l.add(t),t.usedTimes++),l.has(i)===!1&&(l.add(i),i.usedTimes++),this}remove(n){const t=this.materialCache.get(n);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(n),this}getVertexShaderStage(n){return this._getShaderStage(n.vertexShader)}getFragmentShaderStage(n){return this._getShaderStage(n.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(n){const t=this.materialCache;let i=t.get(n);return i===void 0&&(i=new Set,t.set(n,i)),i}_getShaderStage(n){const t=this.shaderCache;let i=t.get(n);return i===void 0&&(i=new kf(n),t.set(n,i)),i}}class kf{constructor(n){this.id=Vf++,this.code=n,this.usedTimes=0}}function zf(e){return e===jt||e===Yn||e===Kn}function Xf(e,n,t,i,l,a){const d=new uo,_=new Wf,R=new Set,g=[],H=new Map,C=i.logarithmicDepthBuffer;let p=i.precision;const S={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function b(c){return R.add(c),c===0?"uv":`uv${c}`}function y(c,m,N,P,B,Q){const Z=P.fog,k=B.geometry,Y=c.isMeshStandardMaterial||c.isMeshLambertMaterial||c.isMeshPhongMaterial?P.environment:null,W=c.isMeshStandardMaterial||c.isMeshLambertMaterial&&!c.envMap||c.isMeshPhongMaterial&&!c.envMap,$=n.get(c.envMap||Y,W),ce=$&&$.mapping===Rn?$.image.height:null,ge=S[c.type];c.precision!==null&&(p=i.getMaxPrecision(c.precision),p!==c.precision&&Be("WebGLProgram.getParameters:",c.precision,"not supported, using",p,"instead."));const ve=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,xe=ve!==void 0?ve.length:0;let Xe=0;k.morphAttributes.position!==void 0&&(Xe=1),k.morphAttributes.normal!==void 0&&(Xe=2),k.morphAttributes.color!==void 0&&(Xe=3);let rt,He,K,te;if(ge){const he=bt[ge];rt=he.vertexShader,He=he.fragmentShader}else{rt=c.vertexShader,He=c.fragmentShader;const he=_.getVertexShaderStage(c),je=_.getFragmentShaderStage(c);_.update(c,he,je),K=he.id,te=je.id}const J=e.getRenderTarget(),be=e.state.buffers.depth.getReversed(),Ce=B.isInstancedMesh===!0,Ae=B.isBatchedMesh===!0,tt=!!c.map,Ie=!!c.matcap,We=!!$,Oe=!!c.aoMap,ye=!!c.lightMap,at=!!c.bumpMap&&c.wireframe===!1,st=!!c.normalMap,ft=!!c.displacementMap,dt=!!c.emissiveMap,Je=!!c.metalnessMap,ot=!!c.roughnessMap,x=c.anisotropy>0,pt=c.clearcoat>0,Ge=c.dispersion>0,u=c.iridescence>0,r=c.sheen>0,T=c.transmission>0,I=x&&!!c.anisotropyMap,G=pt&&!!c.clearcoatMap,j=pt&&!!c.clearcoatNormalMap,ne=pt&&!!c.clearcoatRoughnessMap,V=u&&!!c.iridescenceMap,X=u&&!!c.iridescenceThicknessMap,ie=r&&!!c.sheenColorMap,Se=r&&!!c.sheenRoughnessMap,oe=!!c.specularMap,re=!!c.specularColorMap,Te=!!c.specularIntensityMap,Re=T&&!!c.transmissionMap,Pe=T&&!!c.thicknessMap,E=!!c.gradientMap,ee=!!c.alphaMap,z=c.alphaTest>0,ae=!!c.alphaHash,de=!!c.extensions;let q=Pt;c.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(q=e.toneMapping);const _e={shaderID:ge,shaderType:c.type,shaderName:c.name,vertexShader:rt,fragmentShader:He,defines:c.defines,customVertexShaderID:K,customFragmentShaderID:te,isRawShaderMaterial:c.isRawShaderMaterial===!0,glslVersion:c.glslVersion,precision:p,batching:Ae,batchingColor:Ae&&B._colorsTexture!==null,instancing:Ce,instancingColor:Ce&&B.instanceColor!==null,instancingMorph:Ce&&B.morphTexture!==null,outputColorSpace:J===null?e.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:Qe.workingColorSpace,alphaToCoverage:!!c.alphaToCoverage,map:tt,matcap:Ie,envMap:We,envMapMode:We&&$.mapping,envMapCubeUVHeight:ce,aoMap:Oe,lightMap:ye,bumpMap:at,normalMap:st,displacementMap:ft,emissiveMap:dt,normalMapObjectSpace:st&&c.normalMapType===so,normalMapTangentSpace:st&&c.normalMapType===Yi,packedNormalMap:st&&c.normalMapType===Yi&&zf(c.normalMap.format),metalnessMap:Je,roughnessMap:ot,anisotropy:x,anisotropyMap:I,clearcoat:pt,clearcoatMap:G,clearcoatNormalMap:j,clearcoatRoughnessMap:ne,dispersion:Ge,iridescence:u,iridescenceMap:V,iridescenceThicknessMap:X,sheen:r,sheenColorMap:ie,sheenRoughnessMap:Se,specularMap:oe,specularColorMap:re,specularIntensityMap:Te,transmission:T,transmissionMap:Re,thicknessMap:Pe,gradientMap:E,opaque:c.transparent===!1&&c.blending===xn&&c.alphaToCoverage===!1,alphaMap:ee,alphaTest:z,alphaHash:ae,combine:c.combine,mapUv:tt&&b(c.map.channel),aoMapUv:Oe&&b(c.aoMap.channel),lightMapUv:ye&&b(c.lightMap.channel),bumpMapUv:at&&b(c.bumpMap.channel),normalMapUv:st&&b(c.normalMap.channel),displacementMapUv:ft&&b(c.displacementMap.channel),emissiveMapUv:dt&&b(c.emissiveMap.channel),metalnessMapUv:Je&&b(c.metalnessMap.channel),roughnessMapUv:ot&&b(c.roughnessMap.channel),anisotropyMapUv:I&&b(c.anisotropyMap.channel),clearcoatMapUv:G&&b(c.clearcoatMap.channel),clearcoatNormalMapUv:j&&b(c.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ne&&b(c.clearcoatRoughnessMap.channel),iridescenceMapUv:V&&b(c.iridescenceMap.channel),iridescenceThicknessMapUv:X&&b(c.iridescenceThicknessMap.channel),sheenColorMapUv:ie&&b(c.sheenColorMap.channel),sheenRoughnessMapUv:Se&&b(c.sheenRoughnessMap.channel),specularMapUv:oe&&b(c.specularMap.channel),specularColorMapUv:re&&b(c.specularColorMap.channel),specularIntensityMapUv:Te&&b(c.specularIntensityMap.channel),transmissionMapUv:Re&&b(c.transmissionMap.channel),thicknessMapUv:Pe&&b(c.thicknessMap.channel),alphaMapUv:ee&&b(c.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(st||x),vertexNormals:!!k.attributes.normal,vertexColors:c.vertexColors,vertexAlphas:c.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!k.attributes.uv&&(tt||ee),fog:!!Z,useFog:c.fog===!0,fogExp2:!!Z&&Z.isFogExp2,flatShading:c.wireframe===!1&&(c.flatShading===!0||k.attributes.normal===void 0&&st===!1&&(c.isMeshLambertMaterial||c.isMeshPhongMaterial||c.isMeshStandardMaterial||c.isMeshPhysicalMaterial)),sizeAttenuation:c.sizeAttenuation===!0,logarithmicDepthBuffer:C,reversedDepthBuffer:be,skinning:B.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:Xe,numDirLights:m.directional.length,numPointLights:m.point.length,numSpotLights:m.spot.length,numSpotLightMaps:m.spotLightMap.length,numRectAreaLights:m.rectArea.length,numHemiLights:m.hemi.length,numDirLightShadows:m.directionalShadowMap.length,numPointLightShadows:m.pointShadowMap.length,numSpotLightShadows:m.spotShadowMap.length,numSpotLightShadowsWithMaps:m.numSpotLightShadowsWithMaps,numLightProbes:m.numLightProbes,numLightProbeGrids:Q.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:c.dithering,shadowMapEnabled:e.shadowMap.enabled&&N.length>0,shadowMapType:e.shadowMap.type,toneMapping:q,decodeVideoTexture:tt&&c.map.isVideoTexture===!0&&Qe.getTransfer(c.map.colorSpace)===qe,decodeVideoTextureEmissive:dt&&c.emissiveMap.isVideoTexture===!0&&Qe.getTransfer(c.emissiveMap.colorSpace)===qe,premultipliedAlpha:c.premultipliedAlpha,doubleSided:c.side===Ut,flipSided:c.side===St,useDepthPacking:c.depthPacking>=0,depthPacking:c.depthPacking||0,index0AttributeName:c.index0AttributeName,extensionClipCullDistance:de&&c.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(de&&c.extensions.multiDraw===!0||Ae)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:c.customProgramCacheKey()};return _e.vertexUv1s=R.has(1),_e.vertexUv2s=R.has(2),_e.vertexUv3s=R.has(3),R.clear(),_e}function f(c){const m=[];if(c.shaderID?m.push(c.shaderID):(m.push(c.customVertexShaderID),m.push(c.customFragmentShaderID)),c.defines!==void 0)for(const N in c.defines)m.push(N),m.push(c.defines[N]);return c.isRawShaderMaterial===!1&&(s(m,c),L(m,c),m.push(e.outputColorSpace)),m.push(c.customProgramCacheKey),m.join()}function s(c,m){c.push(m.precision),c.push(m.outputColorSpace),c.push(m.envMapMode),c.push(m.envMapCubeUVHeight),c.push(m.mapUv),c.push(m.alphaMapUv),c.push(m.lightMapUv),c.push(m.aoMapUv),c.push(m.bumpMapUv),c.push(m.normalMapUv),c.push(m.displacementMapUv),c.push(m.emissiveMapUv),c.push(m.metalnessMapUv),c.push(m.roughnessMapUv),c.push(m.anisotropyMapUv),c.push(m.clearcoatMapUv),c.push(m.clearcoatNormalMapUv),c.push(m.clearcoatRoughnessMapUv),c.push(m.iridescenceMapUv),c.push(m.iridescenceThicknessMapUv),c.push(m.sheenColorMapUv),c.push(m.sheenRoughnessMapUv),c.push(m.specularMapUv),c.push(m.specularColorMapUv),c.push(m.specularIntensityMapUv),c.push(m.transmissionMapUv),c.push(m.thicknessMapUv),c.push(m.combine),c.push(m.fogExp2),c.push(m.sizeAttenuation),c.push(m.morphTargetsCount),c.push(m.morphAttributeCount),c.push(m.numDirLights),c.push(m.numPointLights),c.push(m.numSpotLights),c.push(m.numSpotLightMaps),c.push(m.numHemiLights),c.push(m.numRectAreaLights),c.push(m.numDirLightShadows),c.push(m.numPointLightShadows),c.push(m.numSpotLightShadows),c.push(m.numSpotLightShadowsWithMaps),c.push(m.numLightProbes),c.push(m.shadowMapType),c.push(m.toneMapping),c.push(m.numClippingPlanes),c.push(m.numClipIntersection),c.push(m.depthPacking)}function L(c,m){d.disableAll(),m.instancing&&d.enable(0),m.instancingColor&&d.enable(1),m.instancingMorph&&d.enable(2),m.matcap&&d.enable(3),m.envMap&&d.enable(4),m.normalMapObjectSpace&&d.enable(5),m.normalMapTangentSpace&&d.enable(6),m.clearcoat&&d.enable(7),m.iridescence&&d.enable(8),m.alphaTest&&d.enable(9),m.vertexColors&&d.enable(10),m.vertexAlphas&&d.enable(11),m.vertexUv1s&&d.enable(12),m.vertexUv2s&&d.enable(13),m.vertexUv3s&&d.enable(14),m.vertexTangents&&d.enable(15),m.anisotropy&&d.enable(16),m.alphaHash&&d.enable(17),m.batching&&d.enable(18),m.dispersion&&d.enable(19),m.batchingColor&&d.enable(20),m.gradientMap&&d.enable(21),m.packedNormalMap&&d.enable(22),m.vertexNormals&&d.enable(23),c.push(d.mask),d.disableAll(),m.fog&&d.enable(0),m.useFog&&d.enable(1),m.flatShading&&d.enable(2),m.logarithmicDepthBuffer&&d.enable(3),m.reversedDepthBuffer&&d.enable(4),m.skinning&&d.enable(5),m.morphTargets&&d.enable(6),m.morphNormals&&d.enable(7),m.morphColors&&d.enable(8),m.premultipliedAlpha&&d.enable(9),m.shadowMapEnabled&&d.enable(10),m.doubleSided&&d.enable(11),m.flipSided&&d.enable(12),m.useDepthPacking&&d.enable(13),m.dithering&&d.enable(14),m.transmission&&d.enable(15),m.sheen&&d.enable(16),m.opaque&&d.enable(17),m.pointsUvs&&d.enable(18),m.decodeVideoTexture&&d.enable(19),m.decodeVideoTextureEmissive&&d.enable(20),m.alphaToCoverage&&d.enable(21),m.numLightProbeGrids>0&&d.enable(22),m.hasPositionAttribute&&d.enable(23),c.push(d.mask)}function F(c){const m=S[c.type];let N;if(m){const P=bt[m];N=oo.clone(P.uniforms)}else N=c.uniforms;return N}function h(c,m){let N=H.get(m);return N!==void 0?++N.usedTimes:(N=new Hf(e,m,c,l),g.push(N),H.set(m,N)),N}function A(c){if(--c.usedTimes===0){const m=g.indexOf(c);g[m]=g[g.length-1],g.pop(),H.delete(c.cacheKey),c.destroy()}}function v(c){_.remove(c)}function U(){_.dispose()}return{getParameters:y,getProgramCacheKey:f,getUniforms:F,acquireProgram:h,releaseProgram:A,releaseShaderCache:v,programs:g,dispose:U}}function Yf(){let e=new WeakMap;function n(d){return e.has(d)}function t(d){let _=e.get(d);return _===void 0&&(_={},e.set(d,_)),_}function i(d){e.delete(d)}function l(d,_,R){e.get(d)[_]=R}function a(){e=new WeakMap}return{has:n,get:t,remove:i,update:l,dispose:a}}function Kf(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.material.id!==n.material.id?e.material.id-n.material.id:e.materialVariant!==n.materialVariant?e.materialVariant-n.materialVariant:e.z!==n.z?e.z-n.z:e.id-n.id}function hr(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.z!==n.z?n.z-e.z:e.id-n.id}function mr(){const e=[];let n=0;const t=[],i=[],l=[];function a(){n=0,t.length=0,i.length=0,l.length=0}function d(p){let S=0;return p.isInstancedMesh&&(S+=2),p.isSkinnedMesh&&(S+=1),S}function _(p,S,b,y,f,s){let L=e[n];return L===void 0?(L={id:p.id,object:p,geometry:S,material:b,materialVariant:d(p),groupOrder:y,renderOrder:p.renderOrder,z:f,group:s},e[n]=L):(L.id=p.id,L.object=p,L.geometry=S,L.material=b,L.materialVariant=d(p),L.groupOrder=y,L.renderOrder=p.renderOrder,L.z=f,L.group=s),n++,L}function R(p,S,b,y,f,s){const L=_(p,S,b,y,f,s);b.transmission>0?i.push(L):b.transparent===!0?l.push(L):t.push(L)}function g(p,S,b,y,f,s){const L=_(p,S,b,y,f,s);b.transmission>0?i.unshift(L):b.transparent===!0?l.unshift(L):t.unshift(L)}function H(p,S,b){t.length>1&&t.sort(p||Kf),i.length>1&&i.sort(S||hr),l.length>1&&l.sort(S||hr),b&&(t.reverse(),i.reverse(),l.reverse())}function C(){for(let p=n,S=e.length;p<S;p++){const b=e[p];if(b.id===null)break;b.id=null,b.object=null,b.geometry=null,b.material=null,b.group=null}}return{opaque:t,transmissive:i,transparent:l,init:a,push:R,unshift:g,finish:C,sort:H}}function qf(){let e=new WeakMap;function n(i,l){const a=e.get(i);let d;return a===void 0?(d=new mr,e.set(i,[d])):l>=a.length?(d=new mr,a.push(d)):d=a[l],d}function t(){e=new WeakMap}return{get:n,dispose:t}}function Zf(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={direction:new De,color:new $e};break;case"SpotLight":t={position:new De,direction:new De,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new De,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new De,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new De,halfWidth:new De,halfHeight:new De};break}return e[n.id]=t,t}}}function $f(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _t};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _t};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _t,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[n.id]=t,t}}}let Qf=0;function Jf(e,n){return(n.castShadow?2:0)-(e.castShadow?2:0)+(n.map?1:0)-(e.map?1:0)}function jf(e){const n=new Zf,t=$f(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let g=0;g<9;g++)i.probe.push(new De);const l=new De,a=new Qt,d=new Qt;function _(g){let H=0,C=0,p=0;for(let m=0;m<9;m++)i.probe[m].set(0,0,0);let S=0,b=0,y=0,f=0,s=0,L=0,F=0,h=0,A=0,v=0,U=0;g.sort(Jf);for(let m=0,N=g.length;m<N;m++){const P=g[m],B=P.color,Q=P.intensity,Z=P.distance;let k=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===jt?k=P.shadow.map.texture:k=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)H+=B.r*Q,C+=B.g*Q,p+=B.b*Q;else if(P.isLightProbe){for(let Y=0;Y<9;Y++)i.probe[Y].addScaledVector(P.sh.coefficients[Y],Q);U++}else if(P.isDirectionalLight){const Y=n.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const W=P.shadow,$=t.get(P);$.shadowIntensity=W.intensity,$.shadowBias=W.bias,$.shadowNormalBias=W.normalBias,$.shadowRadius=W.radius,$.shadowMapSize=W.mapSize,i.directionalShadow[S]=$,i.directionalShadowMap[S]=k,i.directionalShadowMatrix[S]=P.shadow.matrix,L++}i.directional[S]=Y,S++}else if(P.isSpotLight){const Y=n.get(P);Y.position.setFromMatrixPosition(P.matrixWorld),Y.color.copy(B).multiplyScalar(Q),Y.distance=Z,Y.coneCos=Math.cos(P.angle),Y.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),Y.decay=P.decay,i.spot[y]=Y;const W=P.shadow;if(P.map&&(i.spotLightMap[A]=P.map,A++,W.updateMatrices(P),P.castShadow&&v++),i.spotLightMatrix[y]=W.matrix,P.castShadow){const $=t.get(P);$.shadowIntensity=W.intensity,$.shadowBias=W.bias,$.shadowNormalBias=W.normalBias,$.shadowRadius=W.radius,$.shadowMapSize=W.mapSize,i.spotShadow[y]=$,i.spotShadowMap[y]=k,h++}y++}else if(P.isRectAreaLight){const Y=n.get(P);Y.color.copy(B).multiplyScalar(Q),Y.halfWidth.set(P.width*.5,0,0),Y.halfHeight.set(0,P.height*.5,0),i.rectArea[f]=Y,f++}else if(P.isPointLight){const Y=n.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),Y.distance=P.distance,Y.decay=P.decay,P.castShadow){const W=P.shadow,$=t.get(P);$.shadowIntensity=W.intensity,$.shadowBias=W.bias,$.shadowNormalBias=W.normalBias,$.shadowRadius=W.radius,$.shadowMapSize=W.mapSize,$.shadowCameraNear=W.camera.near,$.shadowCameraFar=W.camera.far,i.pointShadow[b]=$,i.pointShadowMap[b]=k,i.pointShadowMatrix[b]=P.shadow.matrix,F++}i.point[b]=Y,b++}else if(P.isHemisphereLight){const Y=n.get(P);Y.skyColor.copy(P.color).multiplyScalar(Q),Y.groundColor.copy(P.groundColor).multiplyScalar(Q),i.hemi[s]=Y,s++}}f>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=se.LTC_FLOAT_1,i.rectAreaLTC2=se.LTC_FLOAT_2):(i.rectAreaLTC1=se.LTC_HALF_1,i.rectAreaLTC2=se.LTC_HALF_2)),i.ambient[0]=H,i.ambient[1]=C,i.ambient[2]=p;const c=i.hash;(c.directionalLength!==S||c.pointLength!==b||c.spotLength!==y||c.rectAreaLength!==f||c.hemiLength!==s||c.numDirectionalShadows!==L||c.numPointShadows!==F||c.numSpotShadows!==h||c.numSpotMaps!==A||c.numLightProbes!==U)&&(i.directional.length=S,i.spot.length=y,i.rectArea.length=f,i.point.length=b,i.hemi.length=s,i.directionalShadow.length=L,i.directionalShadowMap.length=L,i.pointShadow.length=F,i.pointShadowMap.length=F,i.spotShadow.length=h,i.spotShadowMap.length=h,i.directionalShadowMatrix.length=L,i.pointShadowMatrix.length=F,i.spotLightMatrix.length=h+A-v,i.spotLightMap.length=A,i.numSpotLightShadowsWithMaps=v,i.numLightProbes=U,c.directionalLength=S,c.pointLength=b,c.spotLength=y,c.rectAreaLength=f,c.hemiLength=s,c.numDirectionalShadows=L,c.numPointShadows=F,c.numSpotShadows=h,c.numSpotMaps=A,c.numLightProbes=U,i.version=Qf++)}function R(g,H){let C=0,p=0,S=0,b=0,y=0;const f=H.matrixWorldInverse;for(let s=0,L=g.length;s<L;s++){const F=g[s];if(F.isDirectionalLight){const h=i.directional[C];h.direction.setFromMatrixPosition(F.matrixWorld),l.setFromMatrixPosition(F.target.matrixWorld),h.direction.sub(l),h.direction.transformDirection(f),C++}else if(F.isSpotLight){const h=i.spot[S];h.position.setFromMatrixPosition(F.matrixWorld),h.position.applyMatrix4(f),h.direction.setFromMatrixPosition(F.matrixWorld),l.setFromMatrixPosition(F.target.matrixWorld),h.direction.sub(l),h.direction.transformDirection(f),S++}else if(F.isRectAreaLight){const h=i.rectArea[b];h.position.setFromMatrixPosition(F.matrixWorld),h.position.applyMatrix4(f),d.identity(),a.copy(F.matrixWorld),a.premultiply(f),d.extractRotation(a),h.halfWidth.set(F.width*.5,0,0),h.halfHeight.set(0,F.height*.5,0),h.halfWidth.applyMatrix4(d),h.halfHeight.applyMatrix4(d),b++}else if(F.isPointLight){const h=i.point[p];h.position.setFromMatrixPosition(F.matrixWorld),h.position.applyMatrix4(f),p++}else if(F.isHemisphereLight){const h=i.hemi[y];h.direction.setFromMatrixPosition(F.matrixWorld),h.direction.transformDirection(f),y++}}}return{setup:_,setupView:R,state:i}}function _r(e){const n=new jf(e),t=[],i=[],l=[];function a(p){C.camera=p,t.length=0,i.length=0,l.length=0}function d(p){t.push(p)}function _(p){i.push(p)}function R(p){l.push(p)}function g(){n.setup(t)}function H(p){n.setupView(t,p)}const C={lightsArray:t,shadowsArray:i,lightProbeGridArray:l,camera:null,lights:n,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:C,setupLights:g,setupLightsView:H,pushLight:d,pushShadow:_,pushLightProbeGrid:R}}function ed(e){let n=new WeakMap;function t(l,a=0){const d=n.get(l);let _;return d===void 0?(_=new _r(e),n.set(l,[_])):a>=d.length?(_=new _r(e),d.push(_)):_=d[a],_}function i(){n=new WeakMap}return{get:t,dispose:i}}const td=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,nd=`uniform sampler2D shadow_pass;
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
}`,id=[new De(1,0,0),new De(-1,0,0),new De(0,1,0),new De(0,-1,0),new De(0,0,1),new De(0,0,-1)],rd=[new De(0,-1,0),new De(0,-1,0),new De(0,0,1),new De(0,0,-1),new De(0,-1,0),new De(0,-1,0)],gr=new Qt,an=new De,zn=new De;function ad(e,n,t){let i=new vr;const l=new _t,a=new _t,d=new mt,_=new Ga,R=new Ha,g={},H=t.maxTextureSize,C={[cn]:St,[St]:cn,[Ut]:Ut},p=new Nt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new _t},radius:{value:4}},vertexShader:td,fragmentShader:nd}),S=p.clone();S.defines.HORIZONTAL_PASS=1;const b=new An;b.setAttribute("position",new Sn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const y=new It(b,p),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=En;let s=this.type;this.render=function(v,U,c){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||v.length===0)return;this.type===Va&&(Be("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=En);const m=e.getRenderTarget(),N=e.getActiveCubeFace(),P=e.getActiveMipmapLevel(),B=e.state;B.setBlending(wt),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const Q=s!==this.type;Q&&U.traverse(function(Z){Z.material&&(Array.isArray(Z.material)?Z.material.forEach(k=>k.needsUpdate=!0):Z.material.needsUpdate=!0)});for(let Z=0,k=v.length;Z<k;Z++){const Y=v[Z],W=Y.shadow;if(W===void 0){Be("WebGLShadowMap:",Y,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;l.copy(W.mapSize);const $=W.getFrameExtents();l.multiply($),a.copy(W.mapSize),(l.x>H||l.y>H)&&(l.x>H&&(a.x=Math.floor(H/$.x),l.x=a.x*$.x,W.mapSize.x=a.x),l.y>H&&(a.y=Math.floor(H/$.y),l.y=a.y*$.y,W.mapSize.y=a.y));const ce=e.state.buffers.depth.getReversed();if(W.camera._reversedDepth=ce,W.map===null||Q===!0){if(W.map!==null&&(W.map.depthTexture!==null&&(W.map.depthTexture.dispose(),W.map.depthTexture=null),W.map.dispose()),this.type===sn){if(Y.isPointLight){Be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}W.map=new Lt(l.x,l.y,{format:jt,type:Ht,minFilter:vt,magFilter:vt,generateMipmaps:!1}),W.map.texture.name=Y.name+".shadowMap",W.map.depthTexture=new fn(l.x,l.y,Bt),W.map.depthTexture.name=Y.name+".shadowMapDepth",W.map.depthTexture.format=Jt,W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=kt,W.map.depthTexture.magFilter=kt}else Y.isPointLight?(W.map=new Wr(l.x),W.map.depthTexture=new Wa(l.x,zt)):(W.map=new Lt(l.x,l.y),W.map.depthTexture=new fn(l.x,l.y,zt)),W.map.depthTexture.name=Y.name+".shadowMap",W.map.depthTexture.format=Jt,this.type===En?(W.map.depthTexture.compareFunction=ce?Qn:Jn,W.map.depthTexture.minFilter=vt,W.map.depthTexture.magFilter=vt):(W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=kt,W.map.depthTexture.magFilter=kt);W.camera.updateProjectionMatrix()}const ge=W.map.isWebGLCubeRenderTarget?6:1;for(let ve=0;ve<ge;ve++){if(W.map.isWebGLCubeRenderTarget)e.setRenderTarget(W.map,ve),e.clear();else{ve===0&&(e.setRenderTarget(W.map),e.clear());const xe=W.getViewport(ve);d.set(a.x*xe.x,a.y*xe.y,a.x*xe.z,a.y*xe.w),B.viewport(d)}if(Y.isPointLight){const xe=W.camera,Xe=W.matrix,rt=Y.distance||xe.far;rt!==xe.far&&(xe.far=rt,xe.updateProjectionMatrix()),an.setFromMatrixPosition(Y.matrixWorld),xe.position.copy(an),zn.copy(xe.position),zn.add(id[ve]),xe.up.copy(rd[ve]),xe.lookAt(zn),xe.updateMatrixWorld(),Xe.makeTranslation(-an.x,-an.y,-an.z),gr.multiplyMatrices(xe.projectionMatrix,xe.matrixWorldInverse),W._frustum.setFromProjectionMatrix(gr,xe.coordinateSystem,xe.reversedDepth)}else W.updateMatrices(Y);i=W.getFrustum(),h(U,c,W.camera,Y,this.type)}W.isPointLightShadow!==!0&&this.type===sn&&L(W,c),W.needsUpdate=!1}s=this.type,f.needsUpdate=!1,e.setRenderTarget(m,N,P)};function L(v,U){const c=n.update(y);p.defines.VSM_SAMPLES!==v.blurSamples&&(p.defines.VSM_SAMPLES=v.blurSamples,S.defines.VSM_SAMPLES=v.blurSamples,p.needsUpdate=!0,S.needsUpdate=!0),v.mapPass===null&&(v.mapPass=new Lt(l.x,l.y,{format:jt,type:Ht})),p.uniforms.shadow_pass.value=v.map.depthTexture,p.uniforms.resolution.value=v.mapSize,p.uniforms.radius.value=v.radius,e.setRenderTarget(v.mapPass),e.clear(),e.renderBufferDirect(U,null,c,p,y,null),S.uniforms.shadow_pass.value=v.mapPass.texture,S.uniforms.resolution.value=v.mapSize,S.uniforms.radius.value=v.radius,e.setRenderTarget(v.map),e.clear(),e.renderBufferDirect(U,null,c,S,y,null)}function F(v,U,c,m){let N=null;const P=c.isPointLight===!0?v.customDistanceMaterial:v.customDepthMaterial;if(P!==void 0)N=P;else if(N=c.isPointLight===!0?R:_,e.localClippingEnabled&&U.clipShadows===!0&&Array.isArray(U.clippingPlanes)&&U.clippingPlanes.length!==0||U.displacementMap&&U.displacementScale!==0||U.alphaMap&&U.alphaTest>0||U.map&&U.alphaTest>0||U.alphaToCoverage===!0){const B=N.uuid,Q=U.uuid;let Z=g[B];Z===void 0&&(Z={},g[B]=Z);let k=Z[Q];k===void 0&&(k=N.clone(),Z[Q]=k,U.addEventListener("dispose",A)),N=k}if(N.visible=U.visible,N.wireframe=U.wireframe,m===sn?N.side=U.shadowSide!==null?U.shadowSide:U.side:N.side=U.shadowSide!==null?U.shadowSide:C[U.side],N.alphaMap=U.alphaMap,N.alphaTest=U.alphaToCoverage===!0?.5:U.alphaTest,N.map=U.map,N.clipShadows=U.clipShadows,N.clippingPlanes=U.clippingPlanes,N.clipIntersection=U.clipIntersection,N.displacementMap=U.displacementMap,N.displacementScale=U.displacementScale,N.displacementBias=U.displacementBias,N.wireframeLinewidth=U.wireframeLinewidth,N.linewidth=U.linewidth,c.isPointLight===!0&&N.isMeshDistanceMaterial===!0){const B=e.properties.get(N);B.light=c}return N}function h(v,U,c,m,N){if(v.visible===!1)return;if(v.layers.test(U.layers)&&(v.isMesh||v.isLine||v.isPoints)&&(v.castShadow||v.receiveShadow&&N===sn)&&(!v.frustumCulled||i.intersectsObject(v))){v.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse,v.matrixWorld);const Q=n.update(v),Z=v.material;if(Array.isArray(Z)){const k=Q.groups;for(let Y=0,W=k.length;Y<W;Y++){const $=k[Y],ce=Z[$.materialIndex];if(ce&&ce.visible){const ge=F(v,ce,m,N);v.onBeforeShadow(e,v,U,c,Q,ge,$),e.renderBufferDirect(c,null,Q,ge,v,$),v.onAfterShadow(e,v,U,c,Q,ge,$)}}}else if(Z.visible){const k=F(v,Z,m,N);v.onBeforeShadow(e,v,U,c,Q,k,null),e.renderBufferDirect(c,null,Q,k,v,null),v.onAfterShadow(e,v,U,c,Q,k,null)}}const B=v.children;for(let Q=0,Z=B.length;Q<Z;Q++)h(B[Q],U,c,m,N)}function A(v){v.target.removeEventListener("dispose",A);for(const c in g){const m=g[c],N=v.target.uuid;N in m&&(m[N].dispose(),delete m[N])}}}function od(e,n){function t(){let E=!1;const ee=new mt;let z=null;const ae=new mt(0,0,0,0);return{setMask:function(de){z!==de&&!E&&(e.colorMask(de,de,de,de),z=de)},setLocked:function(de){E=de},setClear:function(de,q,_e,he,je){je===!0&&(de*=he,q*=he,_e*=he),ee.set(de,q,_e,he),ae.equals(ee)===!1&&(e.clearColor(de,q,_e,he),ae.copy(ee))},reset:function(){E=!1,z=null,ae.set(-1,0,0,0)}}}function i(){let E=!1,ee=!1,z=null,ae=null,de=null;return{setReversed:function(q){if(ee!==q){const _e=n.get("EXT_clip_control");q?_e.clipControlEXT(_e.LOWER_LEFT_EXT,_e.ZERO_TO_ONE_EXT):_e.clipControlEXT(_e.LOWER_LEFT_EXT,_e.NEGATIVE_ONE_TO_ONE_EXT),ee=q;const he=de;de=null,this.setClear(he)}},getReversed:function(){return ee},setTest:function(q){q?J(e.DEPTH_TEST):be(e.DEPTH_TEST)},setMask:function(q){z!==q&&!E&&(e.depthMask(q),z=q)},setFunc:function(q){if(ee&&(q=Eo[q]),ae!==q){switch(q){case no:e.depthFunc(e.NEVER);break;case to:e.depthFunc(e.ALWAYS);break;case eo:e.depthFunc(e.LESS);break;case di:e.depthFunc(e.LEQUAL);break;case ja:e.depthFunc(e.EQUAL);break;case Ja:e.depthFunc(e.GEQUAL);break;case Qa:e.depthFunc(e.GREATER);break;case $a:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}ae=q}},setLocked:function(q){E=q},setClear:function(q){de!==q&&(de=q,ee&&(q=1-q),e.clearDepth(q))},reset:function(){E=!1,z=null,ae=null,de=null,ee=!1}}}function l(){let E=!1,ee=null,z=null,ae=null,de=null,q=null,_e=null,he=null,je=null;return{setTest:function(Ye){E||(Ye?J(e.STENCIL_TEST):be(e.STENCIL_TEST))},setMask:function(Ye){ee!==Ye&&!E&&(e.stencilMask(Ye),ee=Ye)},setFunc:function(Ye,Mt,Tt){(z!==Ye||ae!==Mt||de!==Tt)&&(e.stencilFunc(Ye,Mt,Tt),z=Ye,ae=Mt,de=Tt)},setOp:function(Ye,Mt,Tt){(q!==Ye||_e!==Mt||he!==Tt)&&(e.stencilOp(Ye,Mt,Tt),q=Ye,_e=Mt,he=Tt)},setLocked:function(Ye){E=Ye},setClear:function(Ye){je!==Ye&&(e.clearStencil(Ye),je=Ye)},reset:function(){E=!1,ee=null,z=null,ae=null,de=null,q=null,_e=null,he=null,je=null}}}const a=new t,d=new i,_=new l,R=new WeakMap,g=new WeakMap;let H={},C={},p={},S=new WeakMap,b=[],y=null,f=!1,s=null,L=null,F=null,h=null,A=null,v=null,U=null,c=new $e(0,0,0),m=0,N=!1,P=null,B=null,Q=null,Z=null,k=null;const Y=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,$=0;const ce=e.getParameter(e.VERSION);ce.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(ce)[1]),W=$>=1):ce.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(ce)[1]),W=$>=2);let ge=null,ve={};const xe=e.getParameter(e.SCISSOR_BOX),Xe=e.getParameter(e.VIEWPORT),rt=new mt().fromArray(xe),He=new mt().fromArray(Xe);function K(E,ee,z,ae){const de=new Uint8Array(4),q=e.createTexture();e.bindTexture(E,q),e.texParameteri(E,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(E,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let _e=0;_e<z;_e++)E===e.TEXTURE_3D||E===e.TEXTURE_2D_ARRAY?e.texImage3D(ee,0,e.RGBA,1,1,ae,0,e.RGBA,e.UNSIGNED_BYTE,de):e.texImage2D(ee+_e,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,de);return q}const te={};te[e.TEXTURE_2D]=K(e.TEXTURE_2D,e.TEXTURE_2D,1),te[e.TEXTURE_CUBE_MAP]=K(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),te[e.TEXTURE_2D_ARRAY]=K(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),te[e.TEXTURE_3D]=K(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),d.setClear(1),_.setClear(0),J(e.DEPTH_TEST),d.setFunc(di),at(!1),st(Wi),J(e.CULL_FACE),Oe(wt);function J(E){H[E]!==!0&&(e.enable(E),H[E]=!0)}function be(E){H[E]!==!1&&(e.disable(E),H[E]=!1)}function Ce(E,ee){return p[E]!==ee?(e.bindFramebuffer(E,ee),p[E]=ee,E===e.DRAW_FRAMEBUFFER&&(p[e.FRAMEBUFFER]=ee),E===e.FRAMEBUFFER&&(p[e.DRAW_FRAMEBUFFER]=ee),!0):!1}function Ae(E,ee){let z=b,ae=!1;if(E){z=S.get(ee),z===void 0&&(z=[],S.set(ee,z));const de=E.textures;if(z.length!==de.length||z[0]!==e.COLOR_ATTACHMENT0){for(let q=0,_e=de.length;q<_e;q++)z[q]=e.COLOR_ATTACHMENT0+q;z.length=de.length,ae=!0}}else z[0]!==e.BACK&&(z[0]=e.BACK,ae=!0);ae&&e.drawBuffers(z)}function tt(E){return y!==E?(e.useProgram(E),y=E,!0):!1}const Ie={[nn]:e.FUNC_ADD,[pa]:e.FUNC_SUBTRACT,[ua]:e.FUNC_REVERSE_SUBTRACT};Ie[xo]=e.MIN,Ie[Mo]=e.MAX;const We={[Pa]:e.ZERO,[Ca]:e.ONE,[ba]:e.SRC_COLOR,[Ra]:e.SRC_ALPHA,[Aa]:e.SRC_ALPHA_SATURATE,[Ta]:e.DST_COLOR,[Ma]:e.DST_ALPHA,[xa]:e.ONE_MINUS_SRC_COLOR,[Ea]:e.ONE_MINUS_SRC_ALPHA,[Sa]:e.ONE_MINUS_DST_COLOR,[va]:e.ONE_MINUS_DST_ALPHA,[ga]:e.CONSTANT_COLOR,[_a]:e.ONE_MINUS_CONSTANT_COLOR,[ma]:e.CONSTANT_ALPHA,[ha]:e.ONE_MINUS_CONSTANT_ALPHA};function Oe(E,ee,z,ae,de,q,_e,he,je,Ye){if(E===wt){f===!0&&(be(e.BLEND),f=!1);return}if(f===!1&&(J(e.BLEND),f=!0),E!==ao){if(E!==s||Ye!==N){if((L!==nn||A!==nn)&&(e.blendEquation(e.FUNC_ADD),L=nn,A=nn),Ye)switch(E){case xn:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Xi:e.blendFunc(e.ONE,e.ONE);break;case zi:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case ki:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Ze("WebGLState: Invalid blending: ",E);break}else switch(E){case xn:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Xi:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case zi:Ze("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ki:Ze("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ze("WebGLState: Invalid blending: ",E);break}F=null,h=null,v=null,U=null,c.set(0,0,0),m=0,s=E,N=Ye}return}de=de||ee,q=q||z,_e=_e||ae,(ee!==L||de!==A)&&(e.blendEquationSeparate(Ie[ee],Ie[de]),L=ee,A=de),(z!==F||ae!==h||q!==v||_e!==U)&&(e.blendFuncSeparate(We[z],We[ae],We[q],We[_e]),F=z,h=ae,v=q,U=_e),(he.equals(c)===!1||je!==m)&&(e.blendColor(he.r,he.g,he.b,je),c.copy(he),m=je),s=E,N=!1}function ye(E,ee){E.side===Ut?be(e.CULL_FACE):J(e.CULL_FACE);let z=E.side===St;ee&&(z=!z),at(z),E.blending===xn&&E.transparent===!1?Oe(wt):Oe(E.blending,E.blendEquation,E.blendSrc,E.blendDst,E.blendEquationAlpha,E.blendSrcAlpha,E.blendDstAlpha,E.blendColor,E.blendAlpha,E.premultipliedAlpha),d.setFunc(E.depthFunc),d.setTest(E.depthTest),d.setMask(E.depthWrite),a.setMask(E.colorWrite);const ae=E.stencilWrite;_.setTest(ae),ae&&(_.setMask(E.stencilWriteMask),_.setFunc(E.stencilFunc,E.stencilRef,E.stencilFuncMask),_.setOp(E.stencilFail,E.stencilZFail,E.stencilZPass)),dt(E.polygonOffset,E.polygonOffsetFactor,E.polygonOffsetUnits),E.alphaToCoverage===!0?J(e.SAMPLE_ALPHA_TO_COVERAGE):be(e.SAMPLE_ALPHA_TO_COVERAGE)}function at(E){P!==E&&(E?e.frontFace(e.CW):e.frontFace(e.CCW),P=E)}function st(E){E!==io?(J(e.CULL_FACE),E!==B&&(E===Wi?e.cullFace(e.BACK):E===ro?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):be(e.CULL_FACE),B=E}function ft(E){E!==Q&&(W&&e.lineWidth(E),Q=E)}function dt(E,ee,z){E?(J(e.POLYGON_OFFSET_FILL),(Z!==ee||k!==z)&&(Z=ee,k=z,d.getReversed()&&(ee=-ee),e.polygonOffset(ee,z))):be(e.POLYGON_OFFSET_FILL)}function Je(E){E?J(e.SCISSOR_TEST):be(e.SCISSOR_TEST)}function ot(E){E===void 0&&(E=e.TEXTURE0+Y-1),ge!==E&&(e.activeTexture(E),ge=E)}function x(E,ee,z){z===void 0&&(ge===null?z=e.TEXTURE0+Y-1:z=ge);let ae=ve[z];ae===void 0&&(ae={type:void 0,texture:void 0},ve[z]=ae),(ae.type!==E||ae.texture!==ee)&&(ge!==z&&(e.activeTexture(z),ge=z),e.bindTexture(E,ee||te[E]),ae.type=E,ae.texture=ee)}function pt(){const E=ve[ge];E!==void 0&&E.type!==void 0&&(e.bindTexture(E.type,null),E.type=void 0,E.texture=void 0)}function Ge(){try{e.compressedTexImage2D(...arguments)}catch(E){Ze("WebGLState:",E)}}function u(){try{e.compressedTexImage3D(...arguments)}catch(E){Ze("WebGLState:",E)}}function r(){try{e.texSubImage2D(...arguments)}catch(E){Ze("WebGLState:",E)}}function T(){try{e.texSubImage3D(...arguments)}catch(E){Ze("WebGLState:",E)}}function I(){try{e.compressedTexSubImage2D(...arguments)}catch(E){Ze("WebGLState:",E)}}function G(){try{e.compressedTexSubImage3D(...arguments)}catch(E){Ze("WebGLState:",E)}}function j(){try{e.texStorage2D(...arguments)}catch(E){Ze("WebGLState:",E)}}function ne(){try{e.texStorage3D(...arguments)}catch(E){Ze("WebGLState:",E)}}function V(){try{e.texImage2D(...arguments)}catch(E){Ze("WebGLState:",E)}}function X(){try{e.texImage3D(...arguments)}catch(E){Ze("WebGLState:",E)}}function ie(E){return C[E]!==void 0?C[E]:e.getParameter(E)}function Se(E,ee){C[E]!==ee&&(e.pixelStorei(E,ee),C[E]=ee)}function oe(E){rt.equals(E)===!1&&(e.scissor(E.x,E.y,E.z,E.w),rt.copy(E))}function re(E){He.equals(E)===!1&&(e.viewport(E.x,E.y,E.z,E.w),He.copy(E))}function Te(E,ee){let z=g.get(ee);z===void 0&&(z=new WeakMap,g.set(ee,z));let ae=z.get(E);ae===void 0&&(ae=e.getUniformBlockIndex(ee,E.name),z.set(E,ae))}function Re(E,ee){const ae=g.get(ee).get(E);R.get(ee)!==ae&&(e.uniformBlockBinding(ee,ae,E.__bindingPointIndex),R.set(ee,ae))}function Pe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),d.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),H={},C={},ge=null,ve={},p={},S=new WeakMap,b=[],y=null,f=!1,s=null,L=null,F=null,h=null,A=null,v=null,U=null,c=new $e(0,0,0),m=0,N=!1,P=null,B=null,Q=null,Z=null,k=null,rt.set(0,0,e.canvas.width,e.canvas.height),He.set(0,0,e.canvas.width,e.canvas.height),a.reset(),d.reset(),_.reset()}return{buffers:{color:a,depth:d,stencil:_},enable:J,disable:be,bindFramebuffer:Ce,drawBuffers:Ae,useProgram:tt,setBlending:Oe,setMaterial:ye,setFlipSided:at,setCullFace:st,setLineWidth:ft,setPolygonOffset:dt,setScissorTest:Je,activeTexture:ot,bindTexture:x,unbindTexture:pt,compressedTexImage2D:Ge,compressedTexImage3D:u,texImage2D:V,texImage3D:X,pixelStorei:Se,getParameter:ie,updateUBOMapping:Te,uniformBlockBinding:Re,texStorage2D:j,texStorage3D:ne,texSubImage2D:r,texSubImage3D:T,compressedTexSubImage2D:I,compressedTexSubImage3D:G,scissor:oe,viewport:re,reset:Pe}}function sd(e,n,t,i,l,a,d){const _=n.has("WEBGL_multisampled_render_to_texture")?n.get("WEBGL_multisampled_render_to_texture"):null,R=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),g=new _t,H=new WeakMap,C=new Set;let p;const S=new WeakMap;let b=!1;try{b=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(u,r){return b?new OffscreenCanvas(u,r):mo("canvas")}function f(u,r,T){let I=1;const G=Ge(u);if((G.width>T||G.height>T)&&(I=T/Math.max(G.width,G.height)),I<1)if(typeof HTMLImageElement<"u"&&u instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&u instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&u instanceof ImageBitmap||typeof VideoFrame<"u"&&u instanceof VideoFrame){const j=Math.floor(I*G.width),ne=Math.floor(I*G.height);p===void 0&&(p=y(j,ne));const V=r?y(j,ne):p;return V.width=j,V.height=ne,V.getContext("2d").drawImage(u,0,0,j,ne),Be("WebGLRenderer: Texture has been resized from ("+G.width+"x"+G.height+") to ("+j+"x"+ne+")."),V}else return"data"in u&&Be("WebGLRenderer: Image in DataTexture is too big ("+G.width+"x"+G.height+")."),u;return u}function s(u){return u.generateMipmaps}function L(u){e.generateMipmap(u)}function F(u){return u.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:u.isWebGL3DRenderTarget?e.TEXTURE_3D:u.isWebGLArrayRenderTarget||u.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function h(u,r,T,I,G,j=!1){if(u!==null){if(e[u]!==void 0)return e[u];Be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+u+"'")}let ne;I&&(ne=n.get("EXT_texture_norm16"),ne||Be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let V=r;if(r===e.RED&&(T===e.FLOAT&&(V=e.R32F),T===e.HALF_FLOAT&&(V=e.R16F),T===e.UNSIGNED_BYTE&&(V=e.R8),T===e.UNSIGNED_SHORT&&ne&&(V=ne.R16_EXT),T===e.SHORT&&ne&&(V=ne.R16_SNORM_EXT)),r===e.RED_INTEGER&&(T===e.UNSIGNED_BYTE&&(V=e.R8UI),T===e.UNSIGNED_SHORT&&(V=e.R16UI),T===e.UNSIGNED_INT&&(V=e.R32UI),T===e.BYTE&&(V=e.R8I),T===e.SHORT&&(V=e.R16I),T===e.INT&&(V=e.R32I)),r===e.RG&&(T===e.FLOAT&&(V=e.RG32F),T===e.HALF_FLOAT&&(V=e.RG16F),T===e.UNSIGNED_BYTE&&(V=e.RG8),T===e.UNSIGNED_SHORT&&ne&&(V=ne.RG16_EXT),T===e.SHORT&&ne&&(V=ne.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(T===e.UNSIGNED_BYTE&&(V=e.RG8UI),T===e.UNSIGNED_SHORT&&(V=e.RG16UI),T===e.UNSIGNED_INT&&(V=e.RG32UI),T===e.BYTE&&(V=e.RG8I),T===e.SHORT&&(V=e.RG16I),T===e.INT&&(V=e.RG32I)),r===e.RGB_INTEGER&&(T===e.UNSIGNED_BYTE&&(V=e.RGB8UI),T===e.UNSIGNED_SHORT&&(V=e.RGB16UI),T===e.UNSIGNED_INT&&(V=e.RGB32UI),T===e.BYTE&&(V=e.RGB8I),T===e.SHORT&&(V=e.RGB16I),T===e.INT&&(V=e.RGB32I)),r===e.RGBA_INTEGER&&(T===e.UNSIGNED_BYTE&&(V=e.RGBA8UI),T===e.UNSIGNED_SHORT&&(V=e.RGBA16UI),T===e.UNSIGNED_INT&&(V=e.RGBA32UI),T===e.BYTE&&(V=e.RGBA8I),T===e.SHORT&&(V=e.RGBA16I),T===e.INT&&(V=e.RGBA32I)),r===e.RGB&&(T===e.UNSIGNED_SHORT&&ne&&(V=ne.RGB16_EXT),T===e.SHORT&&ne&&(V=ne.RGB16_SNORM_EXT),T===e.UNSIGNED_INT_5_9_9_9_REV&&(V=e.RGB9_E5),T===e.UNSIGNED_INT_10F_11F_11F_REV&&(V=e.R11F_G11F_B10F)),r===e.RGBA){const X=j?Br:Qe.getTransfer(G);T===e.FLOAT&&(V=e.RGBA32F),T===e.HALF_FLOAT&&(V=e.RGBA16F),T===e.UNSIGNED_BYTE&&(V=X===qe?e.SRGB8_ALPHA8:e.RGBA8),T===e.UNSIGNED_SHORT&&ne&&(V=ne.RGBA16_EXT),T===e.SHORT&&ne&&(V=ne.RGBA16_SNORM_EXT),T===e.UNSIGNED_SHORT_4_4_4_4&&(V=e.RGBA4),T===e.UNSIGNED_SHORT_5_5_5_1&&(V=e.RGB5_A1)}return(V===e.R16F||V===e.R32F||V===e.RG16F||V===e.RG32F||V===e.RGBA16F||V===e.RGBA32F)&&n.get("EXT_color_buffer_float"),V}function A(u,r){let T;return u?r===null||r===zt||r===dn?T=e.DEPTH24_STENCIL8:r===Bt?T=e.DEPTH32F_STENCIL8:r===Tn&&(T=e.DEPTH24_STENCIL8,Be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):r===null||r===zt||r===dn?T=e.DEPTH_COMPONENT24:r===Bt?T=e.DEPTH_COMPONENT32F:r===Tn&&(T=e.DEPTH_COMPONENT16),T}function v(u,r){return s(u)===!0||u.isFramebufferTexture&&u.minFilter!==kt&&u.minFilter!==vt?Math.log2(Math.max(r.width,r.height))+1:u.mipmaps!==void 0&&u.mipmaps.length>0?u.mipmaps.length:u.isCompressedTexture&&Array.isArray(u.image)?r.mipmaps.length:1}function U(u){const r=u.target;r.removeEventListener("dispose",U),m(r),r.isVideoTexture&&H.delete(r),r.isHTMLTexture&&C.delete(r)}function c(u){const r=u.target;r.removeEventListener("dispose",c),P(r)}function m(u){const r=i.get(u);if(r.__webglInit===void 0)return;const T=u.source,I=S.get(T);if(I){const G=I[r.__cacheKey];G.usedTimes--,G.usedTimes===0&&N(u),Object.keys(I).length===0&&S.delete(T)}i.remove(u)}function N(u){const r=i.get(u);e.deleteTexture(r.__webglTexture);const T=u.source,I=S.get(T);delete I[r.__cacheKey],d.memory.textures--}function P(u){const r=i.get(u);if(u.depthTexture&&(u.depthTexture.dispose(),i.remove(u.depthTexture)),u.isWebGLCubeRenderTarget)for(let I=0;I<6;I++){if(Array.isArray(r.__webglFramebuffer[I]))for(let G=0;G<r.__webglFramebuffer[I].length;G++)e.deleteFramebuffer(r.__webglFramebuffer[I][G]);else e.deleteFramebuffer(r.__webglFramebuffer[I]);r.__webglDepthbuffer&&e.deleteRenderbuffer(r.__webglDepthbuffer[I])}else{if(Array.isArray(r.__webglFramebuffer))for(let I=0;I<r.__webglFramebuffer.length;I++)e.deleteFramebuffer(r.__webglFramebuffer[I]);else e.deleteFramebuffer(r.__webglFramebuffer);if(r.__webglDepthbuffer&&e.deleteRenderbuffer(r.__webglDepthbuffer),r.__webglMultisampledFramebuffer&&e.deleteFramebuffer(r.__webglMultisampledFramebuffer),r.__webglColorRenderbuffer)for(let I=0;I<r.__webglColorRenderbuffer.length;I++)r.__webglColorRenderbuffer[I]&&e.deleteRenderbuffer(r.__webglColorRenderbuffer[I]);r.__webglDepthRenderbuffer&&e.deleteRenderbuffer(r.__webglDepthRenderbuffer)}const T=u.textures;for(let I=0,G=T.length;I<G;I++){const j=i.get(T[I]);j.__webglTexture&&(e.deleteTexture(j.__webglTexture),d.memory.textures--),i.remove(T[I])}i.remove(u)}let B=0;function Q(){B=0}function Z(){return B}function k(u){B=u}function Y(){const u=B;return u>=l.maxTextures&&Be("WebGLTextures: Trying to use "+u+" texture units while this GPU supports only "+l.maxTextures),B+=1,u}function W(u){const r=[];return r.push(u.wrapS),r.push(u.wrapT),r.push(u.wrapR||0),r.push(u.magFilter),r.push(u.minFilter),r.push(u.anisotropy),r.push(u.internalFormat),r.push(u.format),r.push(u.type),r.push(u.generateMipmaps),r.push(u.premultiplyAlpha),r.push(u.flipY),r.push(u.unpackAlignment),r.push(u.colorSpace),r.join()}function $(u,r){const T=i.get(u);if(u.isVideoTexture&&x(u),u.isRenderTargetTexture===!1&&u.isExternalTexture!==!0&&u.version>0&&T.__version!==u.version){const I=u.image;if(I===null)Be("WebGLRenderer: Texture marked for update but no image data found.");else if(I.complete===!1)Be("WebGLRenderer: Texture marked for update but image is incomplete");else{be(T,u,r);return}}else u.isExternalTexture&&(T.__webglTexture=u.sourceTexture?u.sourceTexture:null);t.bindTexture(e.TEXTURE_2D,T.__webglTexture,e.TEXTURE0+r)}function ce(u,r){const T=i.get(u);if(u.isRenderTargetTexture===!1&&u.version>0&&T.__version!==u.version){be(T,u,r);return}else u.isExternalTexture&&(T.__webglTexture=u.sourceTexture?u.sourceTexture:null);t.bindTexture(e.TEXTURE_2D_ARRAY,T.__webglTexture,e.TEXTURE0+r)}function ge(u,r){const T=i.get(u);if(u.isRenderTargetTexture===!1&&u.version>0&&T.__version!==u.version){be(T,u,r);return}t.bindTexture(e.TEXTURE_3D,T.__webglTexture,e.TEXTURE0+r)}function ve(u,r){const T=i.get(u);if(u.isCubeDepthTexture!==!0&&u.version>0&&T.__version!==u.version){Ce(T,u,r);return}t.bindTexture(e.TEXTURE_CUBE_MAP,T.__webglTexture,e.TEXTURE0+r)}const xe={[Ua]:e.REPEAT,[Xn]:e.CLAMP_TO_EDGE,[La]:e.MIRRORED_REPEAT},Xe={[kt]:e.NEAREST,[Da]:e.NEAREST_MIPMAP_NEAREST,[mn]:e.NEAREST_MIPMAP_LINEAR,[vt]:e.LINEAR,[wn]:e.LINEAR_MIPMAP_NEAREST,[Zt]:e.LINEAR_MIPMAP_LINEAR},rt={[Oa]:e.NEVER,[Fa]:e.ALWAYS,[ya]:e.LESS,[Jn]:e.LEQUAL,[Na]:e.EQUAL,[Qn]:e.GEQUAL,[Ia]:e.GREATER,[wa]:e.NOTEQUAL};function He(u,r){if(r.type===Bt&&n.has("OES_texture_float_linear")===!1&&(r.magFilter===vt||r.magFilter===wn||r.magFilter===mn||r.magFilter===Zt||r.minFilter===vt||r.minFilter===wn||r.minFilter===mn||r.minFilter===Zt)&&Be("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(u,e.TEXTURE_WRAP_S,xe[r.wrapS]),e.texParameteri(u,e.TEXTURE_WRAP_T,xe[r.wrapT]),(u===e.TEXTURE_3D||u===e.TEXTURE_2D_ARRAY)&&e.texParameteri(u,e.TEXTURE_WRAP_R,xe[r.wrapR]),e.texParameteri(u,e.TEXTURE_MAG_FILTER,Xe[r.magFilter]),e.texParameteri(u,e.TEXTURE_MIN_FILTER,Xe[r.minFilter]),r.compareFunction&&(e.texParameteri(u,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(u,e.TEXTURE_COMPARE_FUNC,rt[r.compareFunction])),n.has("EXT_texture_filter_anisotropic")===!0){if(r.magFilter===kt||r.minFilter!==mn&&r.minFilter!==Zt||r.type===Bt&&n.has("OES_texture_float_linear")===!1)return;if(r.anisotropy>1||i.get(r).__currentAnisotropy){const T=n.get("EXT_texture_filter_anisotropic");e.texParameterf(u,T.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,l.getMaxAnisotropy())),i.get(r).__currentAnisotropy=r.anisotropy}}}function K(u,r){let T=!1;u.__webglInit===void 0&&(u.__webglInit=!0,r.addEventListener("dispose",U));const I=r.source;let G=S.get(I);G===void 0&&(G={},S.set(I,G));const j=W(r);if(j!==u.__cacheKey){G[j]===void 0&&(G[j]={texture:e.createTexture(),usedTimes:0},d.memory.textures++,T=!0),G[j].usedTimes++;const ne=G[u.__cacheKey];ne!==void 0&&(G[u.__cacheKey].usedTimes--,ne.usedTimes===0&&N(r)),u.__cacheKey=j,u.__webglTexture=G[j].texture}return T}function te(u,r,T){return Math.floor(Math.floor(u/T)/r)}function J(u,r,T,I){const j=u.updateRanges;if(j.length===0)t.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,T,I,r.data);else{j.sort((Se,oe)=>Se.start-oe.start);let ne=0;for(let Se=1;Se<j.length;Se++){const oe=j[ne],re=j[Se],Te=oe.start+oe.count,Re=te(re.start,r.width,4),Pe=te(oe.start,r.width,4);re.start<=Te+1&&Re===Pe&&te(re.start+re.count-1,r.width,4)===Re?oe.count=Math.max(oe.count,re.start+re.count-oe.start):(++ne,j[ne]=re)}j.length=ne+1;const V=t.getParameter(e.UNPACK_ROW_LENGTH),X=t.getParameter(e.UNPACK_SKIP_PIXELS),ie=t.getParameter(e.UNPACK_SKIP_ROWS);t.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let Se=0,oe=j.length;Se<oe;Se++){const re=j[Se],Te=Math.floor(re.start/4),Re=Math.ceil(re.count/4),Pe=Te%r.width,E=Math.floor(Te/r.width),ee=Re,z=1;t.pixelStorei(e.UNPACK_SKIP_PIXELS,Pe),t.pixelStorei(e.UNPACK_SKIP_ROWS,E),t.texSubImage2D(e.TEXTURE_2D,0,Pe,E,ee,z,T,I,r.data)}u.clearUpdateRanges(),t.pixelStorei(e.UNPACK_ROW_LENGTH,V),t.pixelStorei(e.UNPACK_SKIP_PIXELS,X),t.pixelStorei(e.UNPACK_SKIP_ROWS,ie)}}function be(u,r,T){let I=e.TEXTURE_2D;(r.isDataArrayTexture||r.isCompressedArrayTexture)&&(I=e.TEXTURE_2D_ARRAY),r.isData3DTexture&&(I=e.TEXTURE_3D);const G=K(u,r),j=r.source;t.bindTexture(I,u.__webglTexture,e.TEXTURE0+T);const ne=i.get(j);if(j.version!==ne.__version||G===!0){if(t.activeTexture(e.TEXTURE0+T),(typeof ImageBitmap<"u"&&r.image instanceof ImageBitmap)===!1){const z=Qe.getPrimaries(Qe.workingColorSpace),ae=r.colorSpace===qt?null:Qe.getPrimaries(r.colorSpace),de=r.colorSpace===qt||z===ae?e.NONE:e.BROWSER_DEFAULT_WEBGL;t.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,r.flipY),t.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,r.premultiplyAlpha),t.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,de)}t.pixelStorei(e.UNPACK_ALIGNMENT,r.unpackAlignment);let X=f(r.image,!1,l.maxTextureSize);X=pt(r,X);const ie=a.convert(r.format,r.colorSpace),Se=a.convert(r.type);let oe=h(r.internalFormat,ie,Se,r.normalized,r.colorSpace,r.isVideoTexture);He(I,r);let re;const Te=r.mipmaps,Re=r.isVideoTexture!==!0,Pe=ne.__version===void 0||G===!0,E=j.dataReady,ee=v(r,X);if(r.isDepthTexture)oe=A(r.format===$t,r.type),Pe&&(Re?t.texStorage2D(e.TEXTURE_2D,1,oe,X.width,X.height):t.texImage2D(e.TEXTURE_2D,0,oe,X.width,X.height,0,ie,Se,null));else if(r.isDataTexture)if(Te.length>0){Re&&Pe&&t.texStorage2D(e.TEXTURE_2D,ee,oe,Te[0].width,Te[0].height);for(let z=0,ae=Te.length;z<ae;z++)re=Te[z],Re?E&&t.texSubImage2D(e.TEXTURE_2D,z,0,0,re.width,re.height,ie,Se,re.data):t.texImage2D(e.TEXTURE_2D,z,oe,re.width,re.height,0,ie,Se,re.data);r.generateMipmaps=!1}else Re?(Pe&&t.texStorage2D(e.TEXTURE_2D,ee,oe,X.width,X.height),E&&J(r,X,ie,Se)):t.texImage2D(e.TEXTURE_2D,0,oe,X.width,X.height,0,ie,Se,X.data);else if(r.isCompressedTexture)if(r.isCompressedArrayTexture){Re&&Pe&&t.texStorage3D(e.TEXTURE_2D_ARRAY,ee,oe,Te[0].width,Te[0].height,X.depth);for(let z=0,ae=Te.length;z<ae;z++)if(re=Te[z],r.format!==Dt)if(ie!==null)if(Re){if(E)if(r.layerUpdates.size>0){const de=Ki(re.width,re.height,r.format,r.type);for(const q of r.layerUpdates){const _e=re.data.subarray(q*de/re.data.BYTES_PER_ELEMENT,(q+1)*de/re.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,z,0,0,q,re.width,re.height,1,ie,_e)}r.clearLayerUpdates()}else t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,z,0,0,0,re.width,re.height,X.depth,ie,re.data)}else t.compressedTexImage3D(e.TEXTURE_2D_ARRAY,z,oe,re.width,re.height,X.depth,0,re.data,0,0);else Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Re?E&&t.texSubImage3D(e.TEXTURE_2D_ARRAY,z,0,0,0,re.width,re.height,X.depth,ie,Se,re.data):t.texImage3D(e.TEXTURE_2D_ARRAY,z,oe,re.width,re.height,X.depth,0,ie,Se,re.data)}else{Re&&Pe&&t.texStorage2D(e.TEXTURE_2D,ee,oe,Te[0].width,Te[0].height);for(let z=0,ae=Te.length;z<ae;z++)re=Te[z],r.format!==Dt?ie!==null?Re?E&&t.compressedTexSubImage2D(e.TEXTURE_2D,z,0,0,re.width,re.height,ie,re.data):t.compressedTexImage2D(e.TEXTURE_2D,z,oe,re.width,re.height,0,re.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Re?E&&t.texSubImage2D(e.TEXTURE_2D,z,0,0,re.width,re.height,ie,Se,re.data):t.texImage2D(e.TEXTURE_2D,z,oe,re.width,re.height,0,ie,Se,re.data)}else if(r.isDataArrayTexture)if(Re){if(Pe&&t.texStorage3D(e.TEXTURE_2D_ARRAY,ee,oe,X.width,X.height,X.depth),E)if(r.layerUpdates.size>0){const z=Ki(X.width,X.height,r.format,r.type);for(const ae of r.layerUpdates){const de=X.data.subarray(ae*z/X.data.BYTES_PER_ELEMENT,(ae+1)*z/X.data.BYTES_PER_ELEMENT);t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,ae,X.width,X.height,1,ie,Se,de)}r.clearLayerUpdates()}else t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,X.width,X.height,X.depth,ie,Se,X.data)}else t.texImage3D(e.TEXTURE_2D_ARRAY,0,oe,X.width,X.height,X.depth,0,ie,Se,X.data);else if(r.isData3DTexture)Re?(Pe&&t.texStorage3D(e.TEXTURE_3D,ee,oe,X.width,X.height,X.depth),E&&t.texSubImage3D(e.TEXTURE_3D,0,0,0,0,X.width,X.height,X.depth,ie,Se,X.data)):t.texImage3D(e.TEXTURE_3D,0,oe,X.width,X.height,X.depth,0,ie,Se,X.data);else if(r.isFramebufferTexture){if(Pe)if(Re)t.texStorage2D(e.TEXTURE_2D,ee,oe,X.width,X.height);else{let z=X.width,ae=X.height;for(let de=0;de<ee;de++)t.texImage2D(e.TEXTURE_2D,de,oe,z,ae,0,ie,Se,null),z>>=1,ae>>=1}}else if(r.isHTMLTexture){if("texElementImage2D"in e){const z=e.canvas;if(z.hasAttribute("layoutsubtree")||z.setAttribute("layoutsubtree","true"),X.parentNode!==z){z.appendChild(X),C.add(r),z.onpaint=ae=>{const de=ae.changedElements;for(const q of C)de.includes(q.image)&&(q.needsUpdate=!0)},z.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,X);else{const de=e.RGBA,q=e.RGBA,_e=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,de,q,_e,X)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(Te.length>0){if(Re&&Pe){const z=Ge(Te[0]);t.texStorage2D(e.TEXTURE_2D,ee,oe,z.width,z.height)}for(let z=0,ae=Te.length;z<ae;z++)re=Te[z],Re?E&&t.texSubImage2D(e.TEXTURE_2D,z,0,0,ie,Se,re):t.texImage2D(e.TEXTURE_2D,z,oe,ie,Se,re);r.generateMipmaps=!1}else if(Re){if(Pe){const z=Ge(X);t.texStorage2D(e.TEXTURE_2D,ee,oe,z.width,z.height)}E&&t.texSubImage2D(e.TEXTURE_2D,0,0,0,ie,Se,X)}else t.texImage2D(e.TEXTURE_2D,0,oe,ie,Se,X);s(r)&&L(I),ne.__version=j.version,r.onUpdate&&r.onUpdate(r)}u.__version=r.version}function Ce(u,r,T){if(r.image.length!==6)return;const I=K(u,r),G=r.source;t.bindTexture(e.TEXTURE_CUBE_MAP,u.__webglTexture,e.TEXTURE0+T);const j=i.get(G);if(G.version!==j.__version||I===!0){t.activeTexture(e.TEXTURE0+T);const ne=Qe.getPrimaries(Qe.workingColorSpace),V=r.colorSpace===qt?null:Qe.getPrimaries(r.colorSpace),X=r.colorSpace===qt||ne===V?e.NONE:e.BROWSER_DEFAULT_WEBGL;t.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,r.flipY),t.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,r.premultiplyAlpha),t.pixelStorei(e.UNPACK_ALIGNMENT,r.unpackAlignment),t.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,X);const ie=r.isCompressedTexture||r.image[0].isCompressedTexture,Se=r.image[0]&&r.image[0].isDataTexture,oe=[];for(let q=0;q<6;q++)!ie&&!Se?oe[q]=f(r.image[q],!0,l.maxCubemapSize):oe[q]=Se?r.image[q].image:r.image[q],oe[q]=pt(r,oe[q]);const re=oe[0],Te=a.convert(r.format,r.colorSpace),Re=a.convert(r.type),Pe=h(r.internalFormat,Te,Re,r.normalized,r.colorSpace),E=r.isVideoTexture!==!0,ee=j.__version===void 0||I===!0,z=G.dataReady;let ae=v(r,re);He(e.TEXTURE_CUBE_MAP,r);let de;if(ie){E&&ee&&t.texStorage2D(e.TEXTURE_CUBE_MAP,ae,Pe,re.width,re.height);for(let q=0;q<6;q++){de=oe[q].mipmaps;for(let _e=0;_e<de.length;_e++){const he=de[_e];r.format!==Dt?Te!==null?E?z&&t.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,_e,0,0,he.width,he.height,Te,he.data):t.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,_e,Pe,he.width,he.height,0,he.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):E?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,_e,0,0,he.width,he.height,Te,Re,he.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,_e,Pe,he.width,he.height,0,Te,Re,he.data)}}}else{if(de=r.mipmaps,E&&ee){de.length>0&&ae++;const q=Ge(oe[0]);t.texStorage2D(e.TEXTURE_CUBE_MAP,ae,Pe,q.width,q.height)}for(let q=0;q<6;q++)if(Se){E?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,0,0,oe[q].width,oe[q].height,Te,Re,oe[q].data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,Pe,oe[q].width,oe[q].height,0,Te,Re,oe[q].data);for(let _e=0;_e<de.length;_e++){const je=de[_e].image[q].image;E?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,_e+1,0,0,je.width,je.height,Te,Re,je.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,_e+1,Pe,je.width,je.height,0,Te,Re,je.data)}}else{E?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,0,0,Te,Re,oe[q]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,0,Pe,Te,Re,oe[q]);for(let _e=0;_e<de.length;_e++){const he=de[_e];E?z&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,_e+1,0,0,Te,Re,he.image[q]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+q,_e+1,Pe,Te,Re,he.image[q])}}}s(r)&&L(e.TEXTURE_CUBE_MAP),j.__version=G.version,r.onUpdate&&r.onUpdate(r)}u.__version=r.version}function Ae(u,r,T,I,G,j){const ne=a.convert(T.format,T.colorSpace),V=a.convert(T.type),X=h(T.internalFormat,ne,V,T.normalized,T.colorSpace),ie=i.get(r),Se=i.get(T);if(Se.__renderTarget=r,!ie.__hasExternalTextures){const oe=Math.max(1,r.width>>j),re=Math.max(1,r.height>>j);G===e.TEXTURE_3D||G===e.TEXTURE_2D_ARRAY?t.texImage3D(G,j,X,oe,re,r.depth,0,ne,V,null):t.texImage2D(G,j,X,oe,re,0,ne,V,null)}t.bindFramebuffer(e.FRAMEBUFFER,u),ot(r)?_.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,I,G,Se.__webglTexture,0,Je(r)):(G===e.TEXTURE_2D||G>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&G<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,I,G,Se.__webglTexture,j),t.bindFramebuffer(e.FRAMEBUFFER,null)}function tt(u,r,T){if(e.bindRenderbuffer(e.RENDERBUFFER,u),r.depthBuffer){const I=r.depthTexture,G=I&&I.isDepthTexture?I.type:null,j=A(r.stencilBuffer,G),ne=r.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ot(r)?_.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Je(r),j,r.width,r.height):T?e.renderbufferStorageMultisample(e.RENDERBUFFER,Je(r),j,r.width,r.height):e.renderbufferStorage(e.RENDERBUFFER,j,r.width,r.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,ne,e.RENDERBUFFER,u)}else{const I=r.textures;for(let G=0;G<I.length;G++){const j=I[G],ne=a.convert(j.format,j.colorSpace),V=a.convert(j.type),X=h(j.internalFormat,ne,V,j.normalized,j.colorSpace);ot(r)?_.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Je(r),X,r.width,r.height):T?e.renderbufferStorageMultisample(e.RENDERBUFFER,Je(r),X,r.width,r.height):e.renderbufferStorage(e.RENDERBUFFER,X,r.width,r.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Ie(u,r,T){const I=r.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(e.FRAMEBUFFER,u),!(r.depthTexture&&r.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const G=i.get(r.depthTexture);if(G.__renderTarget=r,(!G.__webglTexture||r.depthTexture.image.width!==r.width||r.depthTexture.image.height!==r.height)&&(r.depthTexture.image.width=r.width,r.depthTexture.image.height=r.height,r.depthTexture.needsUpdate=!0),I){if(G.__webglInit===void 0&&(G.__webglInit=!0,r.depthTexture.addEventListener("dispose",U)),G.__webglTexture===void 0){G.__webglTexture=e.createTexture(),t.bindTexture(e.TEXTURE_CUBE_MAP,G.__webglTexture),He(e.TEXTURE_CUBE_MAP,r.depthTexture);const ie=a.convert(r.depthTexture.format),Se=a.convert(r.depthTexture.type);let oe;r.depthTexture.format===Jt?oe=e.DEPTH_COMPONENT24:r.depthTexture.format===$t&&(oe=e.DEPTH24_STENCIL8);for(let re=0;re<6;re++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,oe,r.width,r.height,0,ie,Se,null)}}else $(r.depthTexture,0);const j=G.__webglTexture,ne=Je(r),V=I?e.TEXTURE_CUBE_MAP_POSITIVE_X+T:e.TEXTURE_2D,X=r.depthTexture.format===$t?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(r.depthTexture.format===Jt)ot(r)?_.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,X,V,j,0,ne):e.framebufferTexture2D(e.FRAMEBUFFER,X,V,j,0);else if(r.depthTexture.format===$t)ot(r)?_.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,X,V,j,0,ne):e.framebufferTexture2D(e.FRAMEBUFFER,X,V,j,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function We(u){const r=i.get(u),T=u.isWebGLCubeRenderTarget===!0;if(r.__boundDepthTexture!==u.depthTexture){const I=u.depthTexture;if(r.__depthDisposeCallback&&r.__depthDisposeCallback(),I){const G=()=>{delete r.__boundDepthTexture,delete r.__depthDisposeCallback,I.removeEventListener("dispose",G)};I.addEventListener("dispose",G),r.__depthDisposeCallback=G}r.__boundDepthTexture=I}if(u.depthTexture&&!r.__autoAllocateDepthBuffer)if(T)for(let I=0;I<6;I++)Ie(r.__webglFramebuffer[I],u,I);else{const I=u.texture.mipmaps;I&&I.length>0?Ie(r.__webglFramebuffer[0],u,0):Ie(r.__webglFramebuffer,u,0)}else if(T){r.__webglDepthbuffer=[];for(let I=0;I<6;I++)if(t.bindFramebuffer(e.FRAMEBUFFER,r.__webglFramebuffer[I]),r.__webglDepthbuffer[I]===void 0)r.__webglDepthbuffer[I]=e.createRenderbuffer(),tt(r.__webglDepthbuffer[I],u,!1);else{const G=u.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,j=r.__webglDepthbuffer[I];e.bindRenderbuffer(e.RENDERBUFFER,j),e.framebufferRenderbuffer(e.FRAMEBUFFER,G,e.RENDERBUFFER,j)}}else{const I=u.texture.mipmaps;if(I&&I.length>0?t.bindFramebuffer(e.FRAMEBUFFER,r.__webglFramebuffer[0]):t.bindFramebuffer(e.FRAMEBUFFER,r.__webglFramebuffer),r.__webglDepthbuffer===void 0)r.__webglDepthbuffer=e.createRenderbuffer(),tt(r.__webglDepthbuffer,u,!1);else{const G=u.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,j=r.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,j),e.framebufferRenderbuffer(e.FRAMEBUFFER,G,e.RENDERBUFFER,j)}}t.bindFramebuffer(e.FRAMEBUFFER,null)}function Oe(u,r,T){const I=i.get(u);r!==void 0&&Ae(I.__webglFramebuffer,u,u.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),T!==void 0&&We(u)}function ye(u){const r=u.texture,T=i.get(u),I=i.get(r);u.addEventListener("dispose",c);const G=u.textures,j=u.isWebGLCubeRenderTarget===!0,ne=G.length>1;if(ne||(I.__webglTexture===void 0&&(I.__webglTexture=e.createTexture()),I.__version=r.version,d.memory.textures++),j){T.__webglFramebuffer=[];for(let V=0;V<6;V++)if(r.mipmaps&&r.mipmaps.length>0){T.__webglFramebuffer[V]=[];for(let X=0;X<r.mipmaps.length;X++)T.__webglFramebuffer[V][X]=e.createFramebuffer()}else T.__webglFramebuffer[V]=e.createFramebuffer()}else{if(r.mipmaps&&r.mipmaps.length>0){T.__webglFramebuffer=[];for(let V=0;V<r.mipmaps.length;V++)T.__webglFramebuffer[V]=e.createFramebuffer()}else T.__webglFramebuffer=e.createFramebuffer();if(ne)for(let V=0,X=G.length;V<X;V++){const ie=i.get(G[V]);ie.__webglTexture===void 0&&(ie.__webglTexture=e.createTexture(),d.memory.textures++)}if(u.samples>0&&ot(u)===!1){T.__webglMultisampledFramebuffer=e.createFramebuffer(),T.__webglColorRenderbuffer=[],t.bindFramebuffer(e.FRAMEBUFFER,T.__webglMultisampledFramebuffer);for(let V=0;V<G.length;V++){const X=G[V];T.__webglColorRenderbuffer[V]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,T.__webglColorRenderbuffer[V]);const ie=a.convert(X.format,X.colorSpace),Se=a.convert(X.type),oe=h(X.internalFormat,ie,Se,X.normalized,X.colorSpace,u.isXRRenderTarget===!0),re=Je(u);e.renderbufferStorageMultisample(e.RENDERBUFFER,re,oe,u.width,u.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+V,e.RENDERBUFFER,T.__webglColorRenderbuffer[V])}e.bindRenderbuffer(e.RENDERBUFFER,null),u.depthBuffer&&(T.__webglDepthRenderbuffer=e.createRenderbuffer(),tt(T.__webglDepthRenderbuffer,u,!0)),t.bindFramebuffer(e.FRAMEBUFFER,null)}}if(j){t.bindTexture(e.TEXTURE_CUBE_MAP,I.__webglTexture),He(e.TEXTURE_CUBE_MAP,r);for(let V=0;V<6;V++)if(r.mipmaps&&r.mipmaps.length>0)for(let X=0;X<r.mipmaps.length;X++)Ae(T.__webglFramebuffer[V][X],u,r,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+V,X);else Ae(T.__webglFramebuffer[V],u,r,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+V,0);s(r)&&L(e.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ne){for(let V=0,X=G.length;V<X;V++){const ie=G[V],Se=i.get(ie);let oe=e.TEXTURE_2D;(u.isWebGL3DRenderTarget||u.isWebGLArrayRenderTarget)&&(oe=u.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(oe,Se.__webglTexture),He(oe,ie),Ae(T.__webglFramebuffer,u,ie,e.COLOR_ATTACHMENT0+V,oe,0),s(ie)&&L(oe)}t.unbindTexture()}else{let V=e.TEXTURE_2D;if((u.isWebGL3DRenderTarget||u.isWebGLArrayRenderTarget)&&(V=u.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(V,I.__webglTexture),He(V,r),r.mipmaps&&r.mipmaps.length>0)for(let X=0;X<r.mipmaps.length;X++)Ae(T.__webglFramebuffer[X],u,r,e.COLOR_ATTACHMENT0,V,X);else Ae(T.__webglFramebuffer,u,r,e.COLOR_ATTACHMENT0,V,0);s(r)&&L(V),t.unbindTexture()}u.depthBuffer&&We(u)}function at(u){const r=u.textures;for(let T=0,I=r.length;T<I;T++){const G=r[T];if(s(G)){const j=F(u),ne=i.get(G).__webglTexture;t.bindTexture(j,ne),L(j),t.unbindTexture()}}}const st=[],ft=[];function dt(u){if(u.samples>0){if(ot(u)===!1){const r=u.textures,T=u.width,I=u.height;let G=e.COLOR_BUFFER_BIT;const j=u.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ne=i.get(u),V=r.length>1;if(V)for(let ie=0;ie<r.length;ie++)t.bindFramebuffer(e.FRAMEBUFFER,ne.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.RENDERBUFFER,null),t.bindFramebuffer(e.FRAMEBUFFER,ne.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.TEXTURE_2D,null,0);t.bindFramebuffer(e.READ_FRAMEBUFFER,ne.__webglMultisampledFramebuffer);const X=u.texture.mipmaps;X&&X.length>0?t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ne.__webglFramebuffer[0]):t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ne.__webglFramebuffer);for(let ie=0;ie<r.length;ie++){if(u.resolveDepthBuffer&&(u.depthBuffer&&(G|=e.DEPTH_BUFFER_BIT),u.stencilBuffer&&u.resolveStencilBuffer&&(G|=e.STENCIL_BUFFER_BIT)),V){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,ne.__webglColorRenderbuffer[ie]);const Se=i.get(r[ie]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Se,0)}e.blitFramebuffer(0,0,T,I,0,0,T,I,G,e.NEAREST),R===!0&&(st.length=0,ft.length=0,st.push(e.COLOR_ATTACHMENT0+ie),u.depthBuffer&&u.resolveDepthBuffer===!1&&(st.push(j),ft.push(j),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,ft)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,st))}if(t.bindFramebuffer(e.READ_FRAMEBUFFER,null),t.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),V)for(let ie=0;ie<r.length;ie++){t.bindFramebuffer(e.FRAMEBUFFER,ne.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.RENDERBUFFER,ne.__webglColorRenderbuffer[ie]);const Se=i.get(r[ie]).__webglTexture;t.bindFramebuffer(e.FRAMEBUFFER,ne.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.TEXTURE_2D,Se,0)}t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ne.__webglMultisampledFramebuffer)}else if(u.depthBuffer&&u.resolveDepthBuffer===!1&&R){const r=u.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[r])}}}function Je(u){return Math.min(l.maxSamples,u.samples)}function ot(u){const r=i.get(u);return u.samples>0&&n.has("WEBGL_multisampled_render_to_texture")===!0&&r.__useRenderToTexture!==!1}function x(u){const r=d.render.frame;H.get(u)!==r&&(H.set(u,r),u.update())}function pt(u,r){const T=u.colorSpace,I=u.format,G=u.type;return u.isCompressedTexture===!0||u.isVideoTexture===!0||T!==Gr&&T!==qt&&(Qe.getTransfer(T)===qe?(I!==Dt||G!==Ct)&&Be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ze("WebGLTextures: Unsupported texture color space:",T)),r}function Ge(u){return typeof HTMLImageElement<"u"&&u instanceof HTMLImageElement?(g.width=u.naturalWidth||u.width,g.height=u.naturalHeight||u.height):typeof VideoFrame<"u"&&u instanceof VideoFrame?(g.width=u.displayWidth,g.height=u.displayHeight):(g.width=u.width,g.height=u.height),g}this.allocateTextureUnit=Y,this.resetTextureUnits=Q,this.getTextureUnits=Z,this.setTextureUnits=k,this.setTexture2D=$,this.setTexture2DArray=ce,this.setTexture3D=ge,this.setTextureCube=ve,this.rebindTextures=Oe,this.setupRenderTarget=ye,this.updateRenderTargetMipmap=at,this.updateMultisampleRenderTarget=dt,this.setupDepthRenderbuffer=We,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=ot,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function ld(e,n){function t(i,l=qt){let a;const d=Qe.getTransfer(l);if(i===Ct)return e.UNSIGNED_BYTE;if(i===Tr)return e.UNSIGNED_SHORT_4_4_4_4;if(i===Ar)return e.UNSIGNED_SHORT_5_5_5_1;if(i===ka)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===za)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===Xa)return e.BYTE;if(i===Ya)return e.SHORT;if(i===Tn)return e.UNSIGNED_SHORT;if(i===Cr)return e.INT;if(i===zt)return e.UNSIGNED_INT;if(i===Bt)return e.FLOAT;if(i===Ht)return e.HALF_FLOAT;if(i===Ka)return e.ALPHA;if(i===qa)return e.RGB;if(i===Dt)return e.RGBA;if(i===Jt)return e.DEPTH_COMPONENT;if(i===$t)return e.DEPTH_STENCIL;if(i===Za)return e.RED;if(i===Mr)return e.RED_INTEGER;if(i===jt)return e.RG;if(i===xr)return e.RG_INTEGER;if(i===Er)return e.RGBA_INTEGER;if(i===In||i===Nn||i===yn||i===Fn)if(d===qe)if(a=n.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(i===In)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Nn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===yn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Fn)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=n.get("WEBGL_compressed_texture_s3tc"),a!==null){if(i===In)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Nn)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===yn)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Fn)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ui||i===pi||i===hi||i===mi)if(a=n.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(i===ui)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===pi)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===hi)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===mi)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===_i||i===gi||i===vi||i===Si||i===Ei||i===Yn||i===xi)if(a=n.get("WEBGL_compressed_texture_etc"),a!==null){if(i===_i||i===gi)return d===qe?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(i===vi)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC;if(i===Si)return a.COMPRESSED_R11_EAC;if(i===Ei)return a.COMPRESSED_SIGNED_R11_EAC;if(i===Yn)return a.COMPRESSED_RG11_EAC;if(i===xi)return a.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Mi||i===Ti||i===Ai||i===Ri||i===bi||i===Ci||i===Pi||i===Li||i===Ui||i===Di||i===wi||i===Ii||i===Ni||i===yi)if(a=n.get("WEBGL_compressed_texture_astc"),a!==null){if(i===Mi)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ti)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ai)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ri)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===bi)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ci)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Pi)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Li)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ui)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Di)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===wi)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ii)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ni)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===yi)return d===qe?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Fi||i===Oi||i===Bi)if(a=n.get("EXT_texture_compression_bptc"),a!==null){if(i===Fi)return d===qe?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Oi)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Bi)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Gi||i===Hi||i===Kn||i===Vi)if(a=n.get("EXT_texture_compression_rgtc"),a!==null){if(i===Gi)return a.COMPRESSED_RED_RGTC1_EXT;if(i===Hi)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Kn)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Vi)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===dn?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:t}}const cd=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fd=`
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

}`;class dd{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(n,t){if(this.texture===null){const i=new Rr(n.texture);(n.depthNear!==t.depthNear||n.depthFar!==t.depthFar)&&(this.depthNear=n.depthNear,this.depthFar=n.depthFar),this.texture=i}}getMesh(n){if(this.texture!==null&&this.mesh===null){const t=n.cameras[0].viewport,i=new Nt({vertexShader:cd,fragmentShader:fd,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new It(new br(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ud extends sa{constructor(n,t){super();const i=this;let l=null,a=1,d=null,_="local-floor",R=1,g=null,H=null,C=null,p=null,S=null,b=null;const y=typeof XRWebGLBinding<"u",f=new dd,s={},L=t.getContextAttributes();let F=null,h=null;const A=[],v=[],U=new _t;let c=null;const m=new vn;m.viewport=new mt;const N=new vn;N.viewport=new mt;const P=[m,N],B=new la;let Q=null,Z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let te=A[K];return te===void 0&&(te=new Dn,A[K]=te),te.getTargetRaySpace()},this.getControllerGrip=function(K){let te=A[K];return te===void 0&&(te=new Dn,A[K]=te),te.getGripSpace()},this.getHand=function(K){let te=A[K];return te===void 0&&(te=new Dn,A[K]=te),te.getHandSpace()};function k(K){const te=v.indexOf(K.inputSource);if(te===-1)return;const J=A[te];J!==void 0&&(J.update(K.inputSource,K.frame,g||d),J.dispatchEvent({type:K.type,data:K.inputSource}))}function Y(){l.removeEventListener("select",k),l.removeEventListener("selectstart",k),l.removeEventListener("selectend",k),l.removeEventListener("squeeze",k),l.removeEventListener("squeezestart",k),l.removeEventListener("squeezeend",k),l.removeEventListener("end",Y),l.removeEventListener("inputsourceschange",W);for(let K=0;K<A.length;K++){const te=v[K];te!==null&&(v[K]=null,A[K].disconnect(te))}Q=null,Z=null,f.reset();for(const K in s)delete s[K];n.setRenderTarget(F),S=null,p=null,C=null,l=null,h=null,He.stop(),i.isPresenting=!1,n.setPixelRatio(c),n.setSize(U.width,U.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){a=K,i.isPresenting===!0&&Be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){_=K,i.isPresenting===!0&&Be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return g||d},this.setReferenceSpace=function(K){g=K},this.getBaseLayer=function(){return p!==null?p:S},this.getBinding=function(){return C===null&&y&&(C=new XRWebGLBinding(l,t)),C},this.getFrame=function(){return b},this.getSession=function(){return l},this.setSession=async function(K){if(l=K,l!==null){if(F=n.getRenderTarget(),l.addEventListener("select",k),l.addEventListener("selectstart",k),l.addEventListener("selectend",k),l.addEventListener("squeeze",k),l.addEventListener("squeezestart",k),l.addEventListener("squeezeend",k),l.addEventListener("end",Y),l.addEventListener("inputsourceschange",W),L.xrCompatible!==!0&&await t.makeXRCompatible(),c=n.getPixelRatio(),n.getSize(U),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let J=null,be=null,Ce=null;L.depth&&(Ce=L.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,J=L.stencil?$t:Jt,be=L.stencil?dn:zt);const Ae={colorFormat:t.RGBA8,depthFormat:Ce,scaleFactor:a};C=this.getBinding(),p=C.createProjectionLayer(Ae),l.updateRenderState({layers:[p]}),n.setPixelRatio(1),n.setSize(p.textureWidth,p.textureHeight,!1),h=new Lt(p.textureWidth,p.textureHeight,{format:Dt,type:Ct,depthTexture:new fn(p.textureWidth,p.textureHeight,be,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:L.stencil,colorSpace:n.outputColorSpace,samples:L.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}else{const J={antialias:L.antialias,alpha:!0,depth:L.depth,stencil:L.stencil,framebufferScaleFactor:a};S=new XRWebGLLayer(l,t,J),l.updateRenderState({baseLayer:S}),n.setPixelRatio(1),n.setSize(S.framebufferWidth,S.framebufferHeight,!1),h=new Lt(S.framebufferWidth,S.framebufferHeight,{format:Dt,type:Ct,colorSpace:n.outputColorSpace,stencilBuffer:L.stencil,resolveDepthBuffer:S.ignoreDepthValues===!1,resolveStencilBuffer:S.ignoreDepthValues===!1})}h.isXRRenderTarget=!0,this.setFoveation(R),g=null,d=await l.requestReferenceSpace(_),He.setContext(l),He.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function W(K){for(let te=0;te<K.removed.length;te++){const J=K.removed[te],be=v.indexOf(J);be>=0&&(v[be]=null,A[be].disconnect(J))}for(let te=0;te<K.added.length;te++){const J=K.added[te];let be=v.indexOf(J);if(be===-1){for(let Ae=0;Ae<A.length;Ae++)if(Ae>=v.length){v.push(J),be=Ae;break}else if(v[Ae]===null){v[Ae]=J,be=Ae;break}if(be===-1)break}const Ce=A[be];Ce&&Ce.connect(J)}}const $=new De,ce=new De;function ge(K,te,J){$.setFromMatrixPosition(te.matrixWorld),ce.setFromMatrixPosition(J.matrixWorld);const be=$.distanceTo(ce),Ce=te.projectionMatrix.elements,Ae=J.projectionMatrix.elements,tt=Ce[14]/(Ce[10]-1),Ie=Ce[14]/(Ce[10]+1),We=(Ce[9]+1)/Ce[5],Oe=(Ce[9]-1)/Ce[5],ye=(Ce[8]-1)/Ce[0],at=(Ae[8]+1)/Ae[0],st=tt*ye,ft=tt*at,dt=be/(-ye+at),Je=dt*-ye;if(te.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Je),K.translateZ(dt),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),Ce[10]===-1)K.projectionMatrix.copy(te.projectionMatrix),K.projectionMatrixInverse.copy(te.projectionMatrixInverse);else{const ot=tt+dt,x=Ie+dt,pt=st-Je,Ge=ft+(be-Je),u=We*Ie/x*ot,r=Oe*Ie/x*ot;K.projectionMatrix.makePerspective(pt,Ge,u,r,ot,x),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function ve(K,te){te===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(te.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(l===null)return;let te=K.near,J=K.far;f.texture!==null&&(f.depthNear>0&&(te=f.depthNear),f.depthFar>0&&(J=f.depthFar)),B.near=N.near=m.near=te,B.far=N.far=m.far=J,(Q!==B.near||Z!==B.far)&&(l.updateRenderState({depthNear:B.near,depthFar:B.far}),Q=B.near,Z=B.far),B.layers.mask=K.layers.mask|6,m.layers.mask=B.layers.mask&-5,N.layers.mask=B.layers.mask&-3;const be=K.parent,Ce=B.cameras;ve(B,be);for(let Ae=0;Ae<Ce.length;Ae++)ve(Ce[Ae],be);Ce.length===2?ge(B,m,N):B.projectionMatrix.copy(m.projectionMatrix),xe(K,B,be)};function xe(K,te,J){J===null?K.matrix.copy(te.matrixWorld):(K.matrix.copy(J.matrixWorld),K.matrix.invert(),K.matrix.multiply(te.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(te.projectionMatrix),K.projectionMatrixInverse.copy(te.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=ca*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(p===null&&S===null))return R},this.setFoveation=function(K){R=K,p!==null&&(p.fixedFoveation=K),S!==null&&S.fixedFoveation!==void 0&&(S.fixedFoveation=K)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(B)},this.getCameraTexture=function(K){return s[K]};let Xe=null;function rt(K,te){if(H=te.getViewerPose(g||d),b=te,H!==null){const J=H.views;S!==null&&(n.setRenderTargetFramebuffer(h,S.framebuffer),n.setRenderTarget(h));let be=!1;J.length!==B.cameras.length&&(B.cameras.length=0,be=!0);for(let Ie=0;Ie<J.length;Ie++){const We=J[Ie];let Oe=null;if(S!==null)Oe=S.getViewport(We);else{const at=C.getViewSubImage(p,We);Oe=at.viewport,Ie===0&&(n.setRenderTargetTextures(h,at.colorTexture,at.depthStencilTexture),n.setRenderTarget(h))}let ye=P[Ie];ye===void 0&&(ye=new vn,ye.layers.enable(Ie),ye.viewport=new mt,P[Ie]=ye),ye.matrix.fromArray(We.transform.matrix),ye.matrix.decompose(ye.position,ye.quaternion,ye.scale),ye.projectionMatrix.fromArray(We.projectionMatrix),ye.projectionMatrixInverse.copy(ye.projectionMatrix).invert(),ye.viewport.set(Oe.x,Oe.y,Oe.width,Oe.height),Ie===0&&(B.matrix.copy(ye.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),be===!0&&B.cameras.push(ye)}const Ce=l.enabledFeatures;if(Ce&&Ce.includes("depth-sensing")&&l.depthUsage=="gpu-optimized"&&y){C=i.getBinding();const Ie=C.getDepthInformation(J[0]);Ie&&Ie.isValid&&Ie.texture&&f.init(Ie,l.renderState)}if(Ce&&Ce.includes("camera-access")&&y){n.state.unbindTexture(),C=i.getBinding();for(let Ie=0;Ie<J.length;Ie++){const We=J[Ie].camera;if(We){let Oe=s[We];Oe||(Oe=new Rr,s[We]=Oe);const ye=C.getCameraImage(We);Oe.sourceTexture=ye}}}}for(let J=0;J<A.length;J++){const be=v[J],Ce=A[J];be!==null&&Ce!==void 0&&Ce.update(be,te,g||d)}Xe&&Xe(K,te),te.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:te}),b=null}const He=new Hr;He.setAnimationLoop(rt),this.setAnimationLoop=function(K){Xe=K},this.dispose=function(){}}}const pd=new Qt,Kr=new Ne;Kr.set(-1,0,0,0,1,0,0,0,1);function hd(e,n){function t(f,s){f.matrixAutoUpdate===!0&&f.updateMatrix(),s.value.copy(f.matrix)}function i(f,s){s.color.getRGB(f.fogColor.value,Lr(e)),s.isFog?(f.fogNear.value=s.near,f.fogFar.value=s.far):s.isFogExp2&&(f.fogDensity.value=s.density)}function l(f,s,L,F,h){s.isNodeMaterial?s.uniformsNeedUpdate=!1:s.isMeshBasicMaterial?a(f,s):s.isMeshLambertMaterial?(a(f,s),s.envMap&&(f.envMapIntensity.value=s.envMapIntensity)):s.isMeshToonMaterial?(a(f,s),C(f,s)):s.isMeshPhongMaterial?(a(f,s),H(f,s),s.envMap&&(f.envMapIntensity.value=s.envMapIntensity)):s.isMeshStandardMaterial?(a(f,s),p(f,s),s.isMeshPhysicalMaterial&&S(f,s,h)):s.isMeshMatcapMaterial?(a(f,s),b(f,s)):s.isMeshDepthMaterial?a(f,s):s.isMeshDistanceMaterial?(a(f,s),y(f,s)):s.isMeshNormalMaterial?a(f,s):s.isLineBasicMaterial?(d(f,s),s.isLineDashedMaterial&&_(f,s)):s.isPointsMaterial?R(f,s,L,F):s.isSpriteMaterial?g(f,s):s.isShadowMaterial?(f.color.value.copy(s.color),f.opacity.value=s.opacity):s.isShaderMaterial&&(s.uniformsNeedUpdate=!1)}function a(f,s){f.opacity.value=s.opacity,s.color&&f.diffuse.value.copy(s.color),s.emissive&&f.emissive.value.copy(s.emissive).multiplyScalar(s.emissiveIntensity),s.map&&(f.map.value=s.map,t(s.map,f.mapTransform)),s.alphaMap&&(f.alphaMap.value=s.alphaMap,t(s.alphaMap,f.alphaMapTransform)),s.bumpMap&&(f.bumpMap.value=s.bumpMap,t(s.bumpMap,f.bumpMapTransform),f.bumpScale.value=s.bumpScale,s.side===St&&(f.bumpScale.value*=-1)),s.normalMap&&(f.normalMap.value=s.normalMap,t(s.normalMap,f.normalMapTransform),f.normalScale.value.copy(s.normalScale),s.side===St&&f.normalScale.value.negate()),s.displacementMap&&(f.displacementMap.value=s.displacementMap,t(s.displacementMap,f.displacementMapTransform),f.displacementScale.value=s.displacementScale,f.displacementBias.value=s.displacementBias),s.emissiveMap&&(f.emissiveMap.value=s.emissiveMap,t(s.emissiveMap,f.emissiveMapTransform)),s.specularMap&&(f.specularMap.value=s.specularMap,t(s.specularMap,f.specularMapTransform)),s.alphaTest>0&&(f.alphaTest.value=s.alphaTest);const L=n.get(s),F=L.envMap,h=L.envMapRotation;F&&(f.envMap.value=F,f.envMapRotation.value.setFromMatrix4(pd.makeRotationFromEuler(h)).transpose(),F.isCubeTexture&&F.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(Kr),f.reflectivity.value=s.reflectivity,f.ior.value=s.ior,f.refractionRatio.value=s.refractionRatio),s.lightMap&&(f.lightMap.value=s.lightMap,f.lightMapIntensity.value=s.lightMapIntensity,t(s.lightMap,f.lightMapTransform)),s.aoMap&&(f.aoMap.value=s.aoMap,f.aoMapIntensity.value=s.aoMapIntensity,t(s.aoMap,f.aoMapTransform))}function d(f,s){f.diffuse.value.copy(s.color),f.opacity.value=s.opacity,s.map&&(f.map.value=s.map,t(s.map,f.mapTransform))}function _(f,s){f.dashSize.value=s.dashSize,f.totalSize.value=s.dashSize+s.gapSize,f.scale.value=s.scale}function R(f,s,L,F){f.diffuse.value.copy(s.color),f.opacity.value=s.opacity,f.size.value=s.size*L,f.scale.value=F*.5,s.map&&(f.map.value=s.map,t(s.map,f.uvTransform)),s.alphaMap&&(f.alphaMap.value=s.alphaMap,t(s.alphaMap,f.alphaMapTransform)),s.alphaTest>0&&(f.alphaTest.value=s.alphaTest)}function g(f,s){f.diffuse.value.copy(s.color),f.opacity.value=s.opacity,f.rotation.value=s.rotation,s.map&&(f.map.value=s.map,t(s.map,f.mapTransform)),s.alphaMap&&(f.alphaMap.value=s.alphaMap,t(s.alphaMap,f.alphaMapTransform)),s.alphaTest>0&&(f.alphaTest.value=s.alphaTest)}function H(f,s){f.specular.value.copy(s.specular),f.shininess.value=Math.max(s.shininess,1e-4)}function C(f,s){s.gradientMap&&(f.gradientMap.value=s.gradientMap)}function p(f,s){f.metalness.value=s.metalness,s.metalnessMap&&(f.metalnessMap.value=s.metalnessMap,t(s.metalnessMap,f.metalnessMapTransform)),f.roughness.value=s.roughness,s.roughnessMap&&(f.roughnessMap.value=s.roughnessMap,t(s.roughnessMap,f.roughnessMapTransform)),s.envMap&&(f.envMapIntensity.value=s.envMapIntensity)}function S(f,s,L){f.ior.value=s.ior,s.sheen>0&&(f.sheenColor.value.copy(s.sheenColor).multiplyScalar(s.sheen),f.sheenRoughness.value=s.sheenRoughness,s.sheenColorMap&&(f.sheenColorMap.value=s.sheenColorMap,t(s.sheenColorMap,f.sheenColorMapTransform)),s.sheenRoughnessMap&&(f.sheenRoughnessMap.value=s.sheenRoughnessMap,t(s.sheenRoughnessMap,f.sheenRoughnessMapTransform))),s.clearcoat>0&&(f.clearcoat.value=s.clearcoat,f.clearcoatRoughness.value=s.clearcoatRoughness,s.clearcoatMap&&(f.clearcoatMap.value=s.clearcoatMap,t(s.clearcoatMap,f.clearcoatMapTransform)),s.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=s.clearcoatRoughnessMap,t(s.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),s.clearcoatNormalMap&&(f.clearcoatNormalMap.value=s.clearcoatNormalMap,t(s.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(s.clearcoatNormalScale),s.side===St&&f.clearcoatNormalScale.value.negate())),s.dispersion>0&&(f.dispersion.value=s.dispersion),s.iridescence>0&&(f.iridescence.value=s.iridescence,f.iridescenceIOR.value=s.iridescenceIOR,f.iridescenceThicknessMinimum.value=s.iridescenceThicknessRange[0],f.iridescenceThicknessMaximum.value=s.iridescenceThicknessRange[1],s.iridescenceMap&&(f.iridescenceMap.value=s.iridescenceMap,t(s.iridescenceMap,f.iridescenceMapTransform)),s.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=s.iridescenceThicknessMap,t(s.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),s.transmission>0&&(f.transmission.value=s.transmission,f.transmissionSamplerMap.value=L.texture,f.transmissionSamplerSize.value.set(L.width,L.height),s.transmissionMap&&(f.transmissionMap.value=s.transmissionMap,t(s.transmissionMap,f.transmissionMapTransform)),f.thickness.value=s.thickness,s.thicknessMap&&(f.thicknessMap.value=s.thicknessMap,t(s.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=s.attenuationDistance,f.attenuationColor.value.copy(s.attenuationColor)),s.anisotropy>0&&(f.anisotropyVector.value.set(s.anisotropy*Math.cos(s.anisotropyRotation),s.anisotropy*Math.sin(s.anisotropyRotation)),s.anisotropyMap&&(f.anisotropyMap.value=s.anisotropyMap,t(s.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=s.specularIntensity,f.specularColor.value.copy(s.specularColor),s.specularColorMap&&(f.specularColorMap.value=s.specularColorMap,t(s.specularColorMap,f.specularColorMapTransform)),s.specularIntensityMap&&(f.specularIntensityMap.value=s.specularIntensityMap,t(s.specularIntensityMap,f.specularIntensityMapTransform))}function b(f,s){s.matcap&&(f.matcap.value=s.matcap)}function y(f,s){const L=n.get(s).light;f.referencePosition.value.setFromMatrixPosition(L.matrixWorld),f.nearDistance.value=L.shadow.camera.near,f.farDistance.value=L.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:l}}function md(e,n,t,i){let l={},a={},d=[];const _=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function R(h,A){const v=A.program;i.uniformBlockBinding(h,v)}function g(h,A){let v=l[h.id];v===void 0&&(f(h),v=H(h),l[h.id]=v,h.addEventListener("dispose",L));const U=A.program;i.updateUBOMapping(h,U);const c=n.render.frame;a[h.id]!==c&&(p(h),a[h.id]=c)}function H(h){const A=C();h.__bindingPointIndex=A;const v=e.createBuffer(),U=h.__size,c=h.usage;return e.bindBuffer(e.UNIFORM_BUFFER,v),e.bufferData(e.UNIFORM_BUFFER,U,c),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,A,v),v}function C(){for(let h=0;h<_;h++)if(d.indexOf(h)===-1)return d.push(h),h;return Ze("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(h){const A=l[h.id],v=h.uniforms,U=h.__cache;e.bindBuffer(e.UNIFORM_BUFFER,A);for(let c=0,m=v.length;c<m;c++){const N=v[c];if(Array.isArray(N))for(let P=0,B=N.length;P<B;P++)S(N[P],c,P,U);else S(N,c,0,U)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function S(h,A,v,U){if(y(h,A,v,U)===!0){const c=h.__offset,m=h.value;if(Array.isArray(m)){let N=0;for(let P=0;P<m.length;P++){const B=m[P],Q=s(B);b(B,h.__data,N),typeof B!="number"&&typeof B!="boolean"&&!B.isMatrix3&&!ArrayBuffer.isView(B)&&(N+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}}else b(m,h.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,c,h.__data)}}function b(h,A,v){typeof h=="number"||typeof h=="boolean"?A[0]=h:h.isMatrix3?(A[0]=h.elements[0],A[1]=h.elements[1],A[2]=h.elements[2],A[3]=0,A[4]=h.elements[3],A[5]=h.elements[4],A[6]=h.elements[5],A[7]=0,A[8]=h.elements[6],A[9]=h.elements[7],A[10]=h.elements[8],A[11]=0):ArrayBuffer.isView(h)?A.set(new h.constructor(h.buffer,h.byteOffset,A.length)):h.toArray(A,v)}function y(h,A,v,U){const c=h.value,m=A+"_"+v;if(U[m]===void 0)return typeof c=="number"||typeof c=="boolean"?U[m]=c:ArrayBuffer.isView(c)?U[m]=c.slice():U[m]=c.clone(),!0;{const N=U[m];if(typeof c=="number"||typeof c=="boolean"){if(N!==c)return U[m]=c,!0}else{if(ArrayBuffer.isView(c))return!0;if(N.equals(c)===!1)return N.copy(c),!0}}return!1}function f(h){const A=h.uniforms;let v=0;const U=16;for(let m=0,N=A.length;m<N;m++){const P=Array.isArray(A[m])?A[m]:[A[m]];for(let B=0,Q=P.length;B<Q;B++){const Z=P[B],k=Array.isArray(Z.value)?Z.value:[Z.value];for(let Y=0,W=k.length;Y<W;Y++){const $=k[Y],ce=s($),ge=v%U,ve=ge%ce.boundary,xe=ge+ve;v+=ve,xe!==0&&U-xe<ce.storage&&(v+=U-xe),Z.__data=new Float32Array(ce.storage/Float32Array.BYTES_PER_ELEMENT),Z.__offset=v,v+=ce.storage}}}const c=v%U;return c>0&&(v+=U-c),h.__size=v,h.__cache={},this}function s(h){const A={boundary:0,storage:0};return typeof h=="number"||typeof h=="boolean"?(A.boundary=4,A.storage=4):h.isVector2?(A.boundary=8,A.storage=8):h.isVector3||h.isColor?(A.boundary=16,A.storage=12):h.isVector4?(A.boundary=16,A.storage=16):h.isMatrix3?(A.boundary=48,A.storage=48):h.isMatrix4?(A.boundary=64,A.storage=64):h.isTexture?Be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(h)?(A.boundary=16,A.storage=h.byteLength):Be("WebGLRenderer: Unsupported uniform value type.",h),A}function L(h){const A=h.target;A.removeEventListener("dispose",L);const v=d.indexOf(A.__bindingPointIndex);d.splice(v,1),e.deleteBuffer(l[A.id]),delete l[A.id],delete a[A.id]}function F(){for(const h in l)e.deleteBuffer(l[h]);d=[],l={},a={}}return{bind:R,update:g,dispose:F}}const _d=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Rt=null;function gd(){return Rt===null&&(Rt=new fa(_d,16,16,jt,Ht),Rt.name="DFG_LUT",Rt.minFilter=vt,Rt.magFilter=vt,Rt.wrapS=Xn,Rt.wrapT=Xn,Rt.generateMipmaps=!1,Rt.needsUpdate=!0),Rt}class Sd{constructor(n={}){const{canvas:t=na(),context:i=null,depth:l=!0,stencil:a=!1,alpha:d=!1,antialias:_=!1,premultipliedAlpha:R=!0,preserveDrawingBuffer:g=!1,powerPreference:H="default",failIfMajorPerformanceCaveat:C=!1,reversedDepthBuffer:p=!1,outputBufferType:S=Ct}=n;this.isWebGLRenderer=!0;let b;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");b=i.getContextAttributes().alpha}else b=d;const y=S,f=new Set([Er,xr,Mr]),s=new Set([Ct,zt,Tn,dn,Tr,Ar]),L=new Uint32Array(4),F=new Int32Array(4),h=new De;let A=null,v=null;const U=[],c=[];let m=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Pt,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const N=this;let P=!1,B=null,Q=null,Z=null,k=null;this._outputColorSpace=ia;let Y=0,W=0,$=null,ce=-1,ge=null;const ve=new mt,xe=new mt;let Xe=null;const rt=new $e(0);let He=0,K=t.width,te=t.height,J=1,be=null,Ce=null;const Ae=new mt(0,0,K,te),tt=new mt(0,0,K,te);let Ie=!1;const We=new vr;let Oe=!1,ye=!1;const at=new Qt,st=new De,ft=new mt,dt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Je=!1;function ot(){return $===null?J:1}let x=i;function pt(o,M){return t.getContext(o,M)}try{const o={alpha:!0,depth:l,stencil:a,antialias:_,premultipliedAlpha:R,preserveDrawingBuffer:g,powerPreference:H,failIfMajorPerformanceCaveat:C};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${ra}`),t.addEventListener("webglcontextlost",je,!1),t.addEventListener("webglcontextrestored",Ye,!1),t.addEventListener("webglcontextcreationerror",Mt,!1),x===null){const M="webgl2";if(x=pt(M,o),x===null)throw pt(M)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}}catch(o){throw Ze("WebGLRenderer: "+o.message),o}let Ge,u,r,T,I,G,j,ne,V,X,ie,Se,oe,re,Te,Re,Pe,E,ee,z,ae,de,q;function _e(){Ge=new _c(x),Ge.init(),ae=new ld(x,Ge),u=new lc(x,Ge,n,ae),r=new od(x,Ge),u.reversedDepthBuffer&&p&&r.buffers.depth.setReversed(!0),Q=x.createFramebuffer(),Z=x.createFramebuffer(),k=x.createFramebuffer(),T=new Sc(x),I=new Yf,G=new sd(x,Ge,r,I,u,ae,T),j=new mc(N),ne=new To(x),de=new oc(x,ne),V=new gc(x,ne,T,de),X=new xc(x,V,ne,de,T),E=new Ec(x,u,G),Te=new cc(I),ie=new Xf(N,j,Ge,u,de,Te),Se=new hd(N,I),oe=new qf,re=new ed(Ge),Pe=new ac(N,j,r,X,b,R),Re=new ad(N,X,u),q=new md(x,T,u,r),ee=new sc(x,Ge,T),z=new vc(x,Ge,T),T.programs=ie.programs,N.capabilities=u,N.extensions=Ge,N.properties=I,N.renderLists=oe,N.shadowMap=Re,N.state=r,N.info=T}_e(),y!==Ct&&(m=new Tc(y,t.width,t.height,_,l,a));const he=new ud(N,x);this.xr=he,this.getContext=function(){return x},this.getContextAttributes=function(){return x.getContextAttributes()},this.forceContextLoss=function(){const o=Ge.get("WEBGL_lose_context");o&&o.loseContext()},this.forceContextRestore=function(){const o=Ge.get("WEBGL_lose_context");o&&o.restoreContext()},this.getPixelRatio=function(){return J},this.setPixelRatio=function(o){o!==void 0&&(J=o,this.setSize(K,te,!1))},this.getSize=function(o){return o.set(K,te)},this.setSize=function(o,M,O=!0){if(he.isPresenting){Be("WebGLRenderer: Can't change size while VR device is presenting.");return}K=o,te=M,t.width=Math.floor(o*J),t.height=Math.floor(M*J),O===!0&&(t.style.width=o+"px",t.style.height=M+"px"),m!==null&&m.setSize(t.width,t.height),this.setViewport(0,0,o,M)},this.getDrawingBufferSize=function(o){return o.set(K*J,te*J).floor()},this.setDrawingBufferSize=function(o,M,O){K=o,te=M,J=O,t.width=Math.floor(o*O),t.height=Math.floor(M*O),this.setViewport(0,0,o,M)},this.setEffects=function(o){if(y===Ct){Ze("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(o){for(let M=0;M<o.length;M++)if(o[M].isOutputPass===!0){Be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}m.setEffects(o||[])},this.getCurrentViewport=function(o){return o.copy(ve)},this.getViewport=function(o){return o.copy(Ae)},this.setViewport=function(o,M,O,D){o.isVector4?Ae.set(o.x,o.y,o.z,o.w):Ae.set(o,M,O,D),r.viewport(ve.copy(Ae).multiplyScalar(J).round())},this.getScissor=function(o){return o.copy(tt)},this.setScissor=function(o,M,O,D){o.isVector4?tt.set(o.x,o.y,o.z,o.w):tt.set(o,M,O,D),r.scissor(xe.copy(tt).multiplyScalar(J).round())},this.getScissorTest=function(){return Ie},this.setScissorTest=function(o){r.setScissorTest(Ie=o)},this.setOpaqueSort=function(o){be=o},this.setTransparentSort=function(o){Ce=o},this.getClearColor=function(o){return o.copy(Pe.getClearColor())},this.setClearColor=function(){Pe.setClearColor(...arguments)},this.getClearAlpha=function(){return Pe.getClearAlpha()},this.setClearAlpha=function(){Pe.setClearAlpha(...arguments)},this.clear=function(o=!0,M=!0,O=!0){let D=0;if(o){let w=!1;if($!==null){const fe=$.texture.format;w=f.has(fe)}if(w){const fe=$.texture.type,pe=s.has(fe),le=Pe.getClearColor(),me=Pe.getClearAlpha(),Ee=le.r,Le=le.g,we=le.b;pe?(L[0]=Ee,L[1]=Le,L[2]=we,L[3]=me,x.clearBufferuiv(x.COLOR,0,L)):(F[0]=Ee,F[1]=Le,F[2]=we,F[3]=me,x.clearBufferiv(x.COLOR,0,F))}else D|=x.COLOR_BUFFER_BIT}M&&(D|=x.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),O&&(D|=x.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D!==0&&x.clear(D)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(o){o.setRenderer(this),B=o},this.dispose=function(){t.removeEventListener("webglcontextlost",je,!1),t.removeEventListener("webglcontextrestored",Ye,!1),t.removeEventListener("webglcontextcreationerror",Mt,!1),Pe.dispose(),oe.dispose(),re.dispose(),I.dispose(),j.dispose(),X.dispose(),de.dispose(),q.dispose(),ie.dispose(),he.dispose(),he.removeEventListener("sessionstart",ei),he.removeEventListener("sessionend",ti),Vt.stop()};function je(o){o.preventDefault(),li("WebGLRenderer: Context Lost."),P=!0}function Ye(){li("WebGLRenderer: Context Restored."),P=!1;const o=T.autoReset,M=Re.enabled,O=Re.autoUpdate,D=Re.needsUpdate,w=Re.type;_e(),T.autoReset=o,Re.enabled=M,Re.autoUpdate=O,Re.needsUpdate=D,Re.type=w}function Mt(o){Ze("WebGLRenderer: A WebGL context could not be created. Reason: ",o.statusMessage)}function Tt(o){const M=o.target;M.removeEventListener("dispose",Tt),Zr(M)}function Zr(o){$r(o),I.remove(o)}function $r(o){const M=I.get(o).programs;M!==void 0&&(M.forEach(function(O){ie.releaseProgram(O)}),o.isShaderMaterial&&ie.releaseShaderCache(o))}this.renderBufferDirect=function(o,M,O,D,w,fe){M===null&&(M=dt);const pe=w.isMesh&&w.matrixWorld.determinantAffine()<0,le=jr(o,M,O,D,w);r.setMaterial(D,pe);let me=O.index,Ee=1;if(D.wireframe===!0){if(me=V.getWireframeAttribute(O),me===void 0)return;Ee=2}const Le=O.drawRange,we=O.attributes.position;let Me=Le.start*Ee,Ve=(Le.start+Le.count)*Ee;fe!==null&&(Me=Math.max(Me,fe.start*Ee),Ve=Math.min(Ve,(fe.start+fe.count)*Ee)),me!==null?(Me=Math.max(Me,0),Ve=Math.min(Ve,me.count)):we!=null&&(Me=Math.max(Me,0),Ve=Math.min(Ve,we.count));const nt=Ve-Me;if(nt<0||nt===1/0)return;de.setup(w,D,le,O,me);let et,ke=ee;if(me!==null&&(et=ne.get(me),ke=z,ke.setIndex(et)),w.isMesh)D.wireframe===!0?(r.setLineWidth(D.wireframeLinewidth*ot()),ke.setMode(x.LINES)):ke.setMode(x.TRIANGLES);else if(w.isLine){let ut=D.linewidth;ut===void 0&&(ut=1),r.setLineWidth(ut*ot()),w.isLineSegments?ke.setMode(x.LINES):w.isLineLoop?ke.setMode(x.LINE_LOOP):ke.setMode(x.LINE_STRIP)}else w.isPoints?ke.setMode(x.POINTS):w.isSprite&&ke.setMode(x.TRIANGLES);if(w.isBatchedMesh)if(Ge.get("WEBGL_multi_draw"))ke.renderMultiDraw(w._multiDrawStarts,w._multiDrawCounts,w._multiDrawCount);else{const ut=w._multiDrawStarts,ue=w._multiDrawCounts,gt=w._multiDrawCount,Fe=me?ne.get(me).bytesPerElement:1,Et=I.get(D).currentProgram.getUniforms();for(let At=0;At<gt;At++)Et.setValue(x,"_gl_DrawID",At),ke.render(ut[At]/Fe,ue[At])}else if(w.isInstancedMesh)ke.renderInstances(Me,nt,w.count);else if(O.isInstancedBufferGeometry){const ut=O._maxInstanceCount!==void 0?O._maxInstanceCount:1/0,ue=Math.min(O.instanceCount,ut);ke.renderInstances(Me,nt,ue)}else ke.render(Me,nt)};function jn(o,M,O){o.transparent===!0&&o.side===Ut&&o.forceSinglePass===!1?(o.side=St,o.needsUpdate=!0,hn(o,M,O),o.side=cn,o.needsUpdate=!0,hn(o,M,O),o.side=Ut):hn(o,M,O)}this.compile=function(o,M,O=null){O===null&&(O=o),v=re.get(O),v.init(M),c.push(v),O.traverseVisible(function(w){w.isLight&&w.layers.test(M.layers)&&(v.pushLight(w),w.castShadow&&v.pushShadow(w))}),o!==O&&o.traverseVisible(function(w){w.isLight&&w.layers.test(M.layers)&&(v.pushLight(w),w.castShadow&&v.pushShadow(w))}),v.setupLights();const D=new Set;return o.traverse(function(w){if(!(w.isMesh||w.isPoints||w.isLine||w.isSprite))return;const fe=w.material;if(fe)if(Array.isArray(fe))for(let pe=0;pe<fe.length;pe++){const le=fe[pe];jn(le,O,w),D.add(le)}else jn(fe,O,w),D.add(fe)}),v=c.pop(),D},this.compileAsync=function(o,M,O=null){const D=this.compile(o,M,O);return new Promise(w=>{function fe(){if(D.forEach(function(pe){I.get(pe).currentProgram.isReady()&&D.delete(pe)}),D.size===0){w(o);return}setTimeout(fe,10)}Ge.get("KHR_parallel_shader_compile")!==null?fe():setTimeout(fe,10)})};let Ln=null;function Qr(o){Ln&&Ln(o)}function ei(){Vt.stop()}function ti(){Vt.start()}const Vt=new Hr;Vt.setAnimationLoop(Qr),typeof self<"u"&&Vt.setContext(self),this.setAnimationLoop=function(o){Ln=o,he.setAnimationLoop(o),o===null?Vt.stop():Vt.start()},he.addEventListener("sessionstart",ei),he.addEventListener("sessionend",ti),this.render=function(o,M){if(M!==void 0&&M.isCamera!==!0){Ze("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;B!==null&&B.renderStart(o,M);const O=he.enabled===!0&&he.isPresenting===!0,D=m!==null&&($===null||O)&&m.begin(N,$);if(o.matrixWorldAutoUpdate===!0&&o.updateMatrixWorld(),M.parent===null&&M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(m===null||m.isCompositing()===!1)&&(he.cameraAutoUpdate===!0&&he.updateCamera(M),M=he.getCamera()),o.isScene===!0&&o.onBeforeRender(N,o,M,$),v=re.get(o,c.length),v.init(M),v.state.textureUnits=G.getTextureUnits(),c.push(v),at.multiplyMatrices(M.projectionMatrix,M.matrixWorldInverse),We.setFromProjectionMatrix(at,ci,M.reversedDepth),ye=this.localClippingEnabled,Oe=Te.init(this.clippingPlanes,ye),A=oe.get(o,U.length),A.init(),U.push(A),he.enabled===!0&&he.isPresenting===!0){const pe=N.xr.getDepthSensingMesh();pe!==null&&Un(pe,M,-1/0,N.sortObjects)}Un(o,M,0,N.sortObjects),A.finish(),N.sortObjects===!0&&A.sort(be,Ce,M.reversedDepth),Je=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,Je&&Pe.addToRenderList(A,o),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Oe===!0&&Te.beginShadows();const w=v.state.shadowsArray;if(Re.render(w,o,M),Oe===!0&&Te.endShadows(),(D&&m.hasRenderPass())===!1){const pe=A.opaque,le=A.transmissive;if(v.setupLights(),M.isArrayCamera){const me=M.cameras;if(le.length>0)for(let Ee=0,Le=me.length;Ee<Le;Ee++){const we=me[Ee];ii(pe,le,o,we)}Je&&Pe.render(o);for(let Ee=0,Le=me.length;Ee<Le;Ee++){const we=me[Ee];ni(A,o,we,we.viewport)}}else le.length>0&&ii(pe,le,o,M),Je&&Pe.render(o),ni(A,o,M)}$!==null&&W===0&&(G.updateMultisampleRenderTarget($),G.updateRenderTargetMipmap($)),D&&m.end(N),o.isScene===!0&&o.onAfterRender(N,o,M),de.resetDefaultState(),ce=-1,ge=null,c.pop(),c.length>0?(v=c[c.length-1],G.setTextureUnits(v.state.textureUnits),Oe===!0&&Te.setGlobalState(N.clippingPlanes,v.state.camera)):v=null,U.pop(),U.length>0?A=U[U.length-1]:A=null,B!==null&&B.renderEnd()};function Un(o,M,O,D){if(o.visible===!1)return;if(o.layers.test(M.layers)){if(o.isGroup)O=o.renderOrder;else if(o.isLOD)o.autoUpdate===!0&&o.update(M);else if(o.isLightProbeGrid)v.pushLightProbeGrid(o);else if(o.isLight)v.pushLight(o),o.castShadow&&v.pushShadow(o);else if(o.isSprite){if(!o.frustumCulled||We.intersectsSprite(o)){D&&ft.setFromMatrixPosition(o.matrixWorld).applyMatrix4(at);const pe=X.update(o),le=o.material;le.visible&&A.push(o,pe,le,O,ft.z,null)}}else if((o.isMesh||o.isLine||o.isPoints)&&(!o.frustumCulled||We.intersectsObject(o))){const pe=X.update(o),le=o.material;if(D&&(o.boundingSphere!==void 0?(o.boundingSphere===null&&o.computeBoundingSphere(),ft.copy(o.boundingSphere.center)):(pe.boundingSphere===null&&pe.computeBoundingSphere(),ft.copy(pe.boundingSphere.center)),ft.applyMatrix4(o.matrixWorld).applyMatrix4(at)),Array.isArray(le)){const me=pe.groups;for(let Ee=0,Le=me.length;Ee<Le;Ee++){const we=me[Ee],Me=le[we.materialIndex];Me&&Me.visible&&A.push(o,pe,Me,O,ft.z,we)}}else le.visible&&A.push(o,pe,le,O,ft.z,null)}}const fe=o.children;for(let pe=0,le=fe.length;pe<le;pe++)Un(fe[pe],M,O,D)}function ni(o,M,O,D){const{opaque:w,transmissive:fe,transparent:pe}=o;v.setupLightsView(O),Oe===!0&&Te.setGlobalState(N.clippingPlanes,O),D&&r.viewport(ve.copy(D)),w.length>0&&pn(w,M,O),fe.length>0&&pn(fe,M,O),pe.length>0&&pn(pe,M,O),r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),r.setPolygonOffset(!1)}function ii(o,M,O,D){if((O.isScene===!0?O.overrideMaterial:null)!==null)return;if(v.state.transmissionRenderTarget[D.id]===void 0){const Me=Ge.has("EXT_color_buffer_half_float")||Ge.has("EXT_color_buffer_float");v.state.transmissionRenderTarget[D.id]=new Lt(1,1,{generateMipmaps:!0,type:Me?Ht:Ct,minFilter:Zt,samples:Math.max(4,u.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Qe.workingColorSpace})}const fe=v.state.transmissionRenderTarget[D.id],pe=D.viewport||ve;fe.setSize(pe.z*N.transmissionResolutionScale,pe.w*N.transmissionResolutionScale);const le=N.getRenderTarget(),me=N.getActiveCubeFace(),Ee=N.getActiveMipmapLevel();N.setRenderTarget(fe),N.getClearColor(rt),He=N.getClearAlpha(),He<1&&N.setClearColor(16777215,.5),N.clear(),Je&&Pe.render(O);const Le=N.toneMapping;N.toneMapping=Pt;const we=D.viewport;if(D.viewport!==void 0&&(D.viewport=void 0),v.setupLightsView(D),Oe===!0&&Te.setGlobalState(N.clippingPlanes,D),pn(o,O,D),G.updateMultisampleRenderTarget(fe),G.updateRenderTargetMipmap(fe),Ge.has("WEBGL_multisampled_render_to_texture")===!1){let Me=!1;for(let Ve=0,nt=M.length;Ve<nt;Ve++){const et=M[Ve],{object:ke,geometry:ut,material:ue,group:gt}=et;if(ue.side===Ut&&ke.layers.test(D.layers)){const Fe=ue.side;ue.side=St,ue.needsUpdate=!0,ri(ke,O,D,ut,ue,gt),ue.side=Fe,ue.needsUpdate=!0,Me=!0}}Me===!0&&(G.updateMultisampleRenderTarget(fe),G.updateRenderTargetMipmap(fe))}N.setRenderTarget(le,me,Ee),N.setClearColor(rt,He),we!==void 0&&(D.viewport=we),N.toneMapping=Le}function pn(o,M,O){const D=M.isScene===!0?M.overrideMaterial:null;for(let w=0,fe=o.length;w<fe;w++){const pe=o[w],{object:le,geometry:me,group:Ee}=pe;let Le=pe.material;Le.allowOverride===!0&&D!==null&&(Le=D),le.layers.test(O.layers)&&ri(le,M,O,me,Le,Ee)}}function ri(o,M,O,D,w,fe){o.onBeforeRender(N,M,O,D,w,fe),o.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,o.matrixWorld),o.normalMatrix.getNormalMatrix(o.modelViewMatrix),w.onBeforeRender(N,M,O,D,o,fe),w.transparent===!0&&w.side===Ut&&w.forceSinglePass===!1?(w.side=St,w.needsUpdate=!0,N.renderBufferDirect(O,M,D,w,o,fe),w.side=cn,w.needsUpdate=!0,N.renderBufferDirect(O,M,D,w,o,fe),w.side=Ut):N.renderBufferDirect(O,M,D,w,o,fe),o.onAfterRender(N,M,O,D,w,fe)}function hn(o,M,O){M.isScene!==!0&&(M=dt);const D=I.get(o),w=v.state.lights,fe=v.state.shadowsArray,pe=w.state.version,le=ie.getParameters(o,w.state,fe,M,O,v.state.lightProbeGridArray),me=ie.getProgramCacheKey(le);let Ee=D.programs;D.environment=o.isMeshStandardMaterial||o.isMeshLambertMaterial||o.isMeshPhongMaterial?M.environment:null,D.fog=M.fog;const Le=o.isMeshStandardMaterial||o.isMeshLambertMaterial&&!o.envMap||o.isMeshPhongMaterial&&!o.envMap;D.envMap=j.get(o.envMap||D.environment,Le),D.envMapRotation=D.environment!==null&&o.envMap===null?M.environmentRotation:o.envMapRotation,Ee===void 0&&(o.addEventListener("dispose",Tt),Ee=new Map,D.programs=Ee);let we=Ee.get(me);if(we!==void 0){if(D.currentProgram===we&&D.lightsStateVersion===pe)return oi(o,le),we}else le.uniforms=ie.getUniforms(o),B!==null&&o.isNodeMaterial&&B.build(o,O,le),o.onBeforeCompile(le,N),we=ie.acquireProgram(le,me),Ee.set(me,we),D.uniforms=le.uniforms;const Me=D.uniforms;return(!o.isShaderMaterial&&!o.isRawShaderMaterial||o.clipping===!0)&&(Me.clippingPlanes=Te.uniform),oi(o,le),D.needsLights=ta(o),D.lightsStateVersion=pe,D.needsLights&&(Me.ambientLightColor.value=w.state.ambient,Me.lightProbe.value=w.state.probe,Me.directionalLights.value=w.state.directional,Me.directionalLightShadows.value=w.state.directionalShadow,Me.spotLights.value=w.state.spot,Me.spotLightShadows.value=w.state.spotShadow,Me.rectAreaLights.value=w.state.rectArea,Me.ltc_1.value=w.state.rectAreaLTC1,Me.ltc_2.value=w.state.rectAreaLTC2,Me.pointLights.value=w.state.point,Me.pointLightShadows.value=w.state.pointShadow,Me.hemisphereLights.value=w.state.hemi,Me.directionalShadowMatrix.value=w.state.directionalShadowMatrix,Me.spotLightMatrix.value=w.state.spotLightMatrix,Me.spotLightMap.value=w.state.spotLightMap,Me.pointShadowMatrix.value=w.state.pointShadowMatrix),D.lightProbeGrid=v.state.lightProbeGridArray.length>0,D.currentProgram=we,D.uniformsList=null,we}function ai(o){if(o.uniformsList===null){const M=o.currentProgram.getUniforms();o.uniformsList=Mn.seqWithValue(M.seq,o.uniforms)}return o.uniformsList}function oi(o,M){const O=I.get(o);O.outputColorSpace=M.outputColorSpace,O.batching=M.batching,O.batchingColor=M.batchingColor,O.instancing=M.instancing,O.instancingColor=M.instancingColor,O.instancingMorph=M.instancingMorph,O.skinning=M.skinning,O.morphTargets=M.morphTargets,O.morphNormals=M.morphNormals,O.morphColors=M.morphColors,O.morphTargetsCount=M.morphTargetsCount,O.numClippingPlanes=M.numClippingPlanes,O.numIntersection=M.numClipIntersection,O.vertexAlphas=M.vertexAlphas,O.vertexTangents=M.vertexTangents,O.toneMapping=M.toneMapping}function Jr(o,M){if(o.length===0)return null;if(o.length===1)return o[0].texture!==null?o[0]:null;h.setFromMatrixPosition(M.matrixWorld);for(let O=0,D=o.length;O<D;O++){const w=o[O];if(w.texture!==null&&w.boundingBox.containsPoint(h))return w}return null}function jr(o,M,O,D,w){M.isScene!==!0&&(M=dt),G.resetTextureUnits();const fe=M.fog,pe=D.isMeshStandardMaterial||D.isMeshLambertMaterial||D.isMeshPhongMaterial?M.environment:null,le=$===null?N.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:Qe.workingColorSpace,me=D.isMeshStandardMaterial||D.isMeshLambertMaterial&&!D.envMap||D.isMeshPhongMaterial&&!D.envMap,Ee=j.get(D.envMap||pe,me),Le=D.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,we=!!O.attributes.tangent&&(!!D.normalMap||D.anisotropy>0),Me=!!O.morphAttributes.position,Ve=!!O.morphAttributes.normal,nt=!!O.morphAttributes.color;let et=Pt;D.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(et=N.toneMapping);const ke=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,ut=ke!==void 0?ke.length:0,ue=I.get(D),gt=v.state.lights;if(Oe===!0&&(ye===!0||o!==ge)){const Ke=o===ge&&D.id===ce;Te.setState(D,o,Ke)}let Fe=!1;D.version===ue.__version?(ue.needsLights&&ue.lightsStateVersion!==gt.state.version||ue.outputColorSpace!==le||w.isBatchedMesh&&ue.batching===!1||!w.isBatchedMesh&&ue.batching===!0||w.isBatchedMesh&&ue.batchingColor===!0&&w.colorTexture===null||w.isBatchedMesh&&ue.batchingColor===!1&&w.colorTexture!==null||w.isInstancedMesh&&ue.instancing===!1||!w.isInstancedMesh&&ue.instancing===!0||w.isSkinnedMesh&&ue.skinning===!1||!w.isSkinnedMesh&&ue.skinning===!0||w.isInstancedMesh&&ue.instancingColor===!0&&w.instanceColor===null||w.isInstancedMesh&&ue.instancingColor===!1&&w.instanceColor!==null||w.isInstancedMesh&&ue.instancingMorph===!0&&w.morphTexture===null||w.isInstancedMesh&&ue.instancingMorph===!1&&w.morphTexture!==null||ue.envMap!==Ee||D.fog===!0&&ue.fog!==fe||ue.numClippingPlanes!==void 0&&(ue.numClippingPlanes!==Te.numPlanes||ue.numIntersection!==Te.numIntersection)||ue.vertexAlphas!==Le||ue.vertexTangents!==we||ue.morphTargets!==Me||ue.morphNormals!==Ve||ue.morphColors!==nt||ue.toneMapping!==et||ue.morphTargetsCount!==ut||!!ue.lightProbeGrid!=v.state.lightProbeGridArray.length>0)&&(Fe=!0):(Fe=!0,ue.__version=D.version);let Et=ue.currentProgram;Fe===!0&&(Et=hn(D,M,w),B&&D.isNodeMaterial&&B.onUpdateProgram(D,Et,ue));let At=!1,yt=!1,Xt=!1;const ze=Et.getUniforms(),it=ue.uniforms;if(r.useProgram(Et.program)&&(At=!0,yt=!0,Xt=!0),D.id!==ce&&(ce=D.id,yt=!0),ue.needsLights){const Ke=Jr(v.state.lightProbeGridArray,w);ue.lightProbeGrid!==Ke&&(ue.lightProbeGrid=Ke,yt=!0)}if(At||ge!==o){r.buffers.depth.getReversed()&&o.reversedDepth!==!0&&(o._reversedDepth=!0,o.updateProjectionMatrix()),ze.setValue(x,"projectionMatrix",o.projectionMatrix),ze.setValue(x,"viewMatrix",o.matrixWorldInverse);const Ot=ze.map.cameraPosition;Ot!==void 0&&Ot.setValue(x,st.setFromMatrixPosition(o.matrixWorld)),u.logarithmicDepthBuffer&&ze.setValue(x,"logDepthBufFC",2/(Math.log(o.far+1)/Math.LN2)),(D.isMeshPhongMaterial||D.isMeshToonMaterial||D.isMeshLambertMaterial||D.isMeshBasicMaterial||D.isMeshStandardMaterial||D.isShaderMaterial)&&ze.setValue(x,"isOrthographic",o.isOrthographicCamera===!0),ge!==o&&(ge=o,yt=!0,Xt=!0)}if(ue.needsLights&&(gt.state.directionalShadowMap.length>0&&ze.setValue(x,"directionalShadowMap",gt.state.directionalShadowMap,G),gt.state.spotShadowMap.length>0&&ze.setValue(x,"spotShadowMap",gt.state.spotShadowMap,G),gt.state.pointShadowMap.length>0&&ze.setValue(x,"pointShadowMap",gt.state.pointShadowMap,G)),w.isSkinnedMesh){ze.setOptional(x,w,"bindMatrix"),ze.setOptional(x,w,"bindMatrixInverse");const Ke=w.skeleton;Ke&&(Ke.boneTexture===null&&Ke.computeBoneTexture(),ze.setValue(x,"boneTexture",Ke.boneTexture,G))}w.isBatchedMesh&&(ze.setOptional(x,w,"batchingTexture"),ze.setValue(x,"batchingTexture",w._matricesTexture,G),ze.setOptional(x,w,"batchingIdTexture"),ze.setValue(x,"batchingIdTexture",w._indirectTexture,G),ze.setOptional(x,w,"batchingColorTexture"),w._colorsTexture!==null&&ze.setValue(x,"batchingColorTexture",w._colorsTexture,G));const Ft=O.morphAttributes;if((Ft.position!==void 0||Ft.normal!==void 0||Ft.color!==void 0)&&E.update(w,O,Et),(yt||ue.receiveShadow!==w.receiveShadow)&&(ue.receiveShadow=w.receiveShadow,ze.setValue(x,"receiveShadow",w.receiveShadow)),(D.isMeshStandardMaterial||D.isMeshLambertMaterial||D.isMeshPhongMaterial)&&D.envMap===null&&M.environment!==null&&(it.envMapIntensity.value=M.environmentIntensity),it.dfgLUT!==void 0&&(it.dfgLUT.value=gd()),yt){if(ze.setValue(x,"toneMappingExposure",N.toneMappingExposure),ue.needsLights&&ea(it,Xt),fe&&D.fog===!0&&Se.refreshFogUniforms(it,fe),Se.refreshMaterialUniforms(it,D,J,te,v.state.transmissionRenderTarget[o.id]),ue.needsLights&&ue.lightProbeGrid){const Ke=ue.lightProbeGrid;it.probesSH.value=Ke.texture,it.probesMin.value.copy(Ke.boundingBox.min),it.probesMax.value.copy(Ke.boundingBox.max),it.probesResolution.value.copy(Ke.resolution)}Mn.upload(x,ai(ue),it,G)}if(D.isShaderMaterial&&D.uniformsNeedUpdate===!0&&(Mn.upload(x,ai(ue),it,G),D.uniformsNeedUpdate=!1),D.isSpriteMaterial&&ze.setValue(x,"center",w.center),ze.setValue(x,"modelViewMatrix",w.modelViewMatrix),ze.setValue(x,"normalMatrix",w.normalMatrix),ze.setValue(x,"modelMatrix",w.matrixWorld),D.uniformsGroups!==void 0){const Ke=D.uniformsGroups;for(let Ot=0,Yt=Ke.length;Ot<Yt;Ot++){const si=Ke[Ot];q.update(si,Et),q.bind(si,Et)}}return Et}function ea(o,M){o.ambientLightColor.needsUpdate=M,o.lightProbe.needsUpdate=M,o.directionalLights.needsUpdate=M,o.directionalLightShadows.needsUpdate=M,o.pointLights.needsUpdate=M,o.pointLightShadows.needsUpdate=M,o.spotLights.needsUpdate=M,o.spotLightShadows.needsUpdate=M,o.rectAreaLights.needsUpdate=M,o.hemisphereLights.needsUpdate=M}function ta(o){return o.isMeshLambertMaterial||o.isMeshToonMaterial||o.isMeshPhongMaterial||o.isMeshStandardMaterial||o.isShadowMaterial||o.isShaderMaterial&&o.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return W},this.getRenderTarget=function(){return $},this.setRenderTargetTextures=function(o,M,O){const D=I.get(o);D.__autoAllocateDepthBuffer=o.resolveDepthBuffer===!1,D.__autoAllocateDepthBuffer===!1&&(D.__useRenderToTexture=!1),I.get(o.texture).__webglTexture=M,I.get(o.depthTexture).__webglTexture=D.__autoAllocateDepthBuffer?void 0:O,D.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(o,M){const O=I.get(o);O.__webglFramebuffer=M,O.__useDefaultFramebuffer=M===void 0},this.setRenderTarget=function(o,M=0,O=0){$=o,Y=M,W=O;let D=null,w=!1,fe=!1;if(o){const le=I.get(o);if(le.__useDefaultFramebuffer!==void 0){r.bindFramebuffer(x.FRAMEBUFFER,le.__webglFramebuffer),ve.copy(o.viewport),xe.copy(o.scissor),Xe=o.scissorTest,r.viewport(ve),r.scissor(xe),r.setScissorTest(Xe),ce=-1;return}else if(le.__webglFramebuffer===void 0)G.setupRenderTarget(o);else if(le.__hasExternalTextures)G.rebindTextures(o,I.get(o.texture).__webglTexture,I.get(o.depthTexture).__webglTexture);else if(o.depthBuffer){const Le=o.depthTexture;if(le.__boundDepthTexture!==Le){if(Le!==null&&I.has(Le)&&(o.width!==Le.image.width||o.height!==Le.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");G.setupDepthRenderbuffer(o)}}const me=o.texture;(me.isData3DTexture||me.isDataArrayTexture||me.isCompressedArrayTexture)&&(fe=!0);const Ee=I.get(o).__webglFramebuffer;o.isWebGLCubeRenderTarget?(Array.isArray(Ee[M])?D=Ee[M][O]:D=Ee[M],w=!0):o.samples>0&&G.useMultisampledRTT(o)===!1?D=I.get(o).__webglMultisampledFramebuffer:Array.isArray(Ee)?D=Ee[O]:D=Ee,ve.copy(o.viewport),xe.copy(o.scissor),Xe=o.scissorTest}else ve.copy(Ae).multiplyScalar(J).floor(),xe.copy(tt).multiplyScalar(J).floor(),Xe=Ie;if(O!==0&&(D=Q),r.bindFramebuffer(x.FRAMEBUFFER,D)&&r.drawBuffers(o,D),r.viewport(ve),r.scissor(xe),r.setScissorTest(Xe),w){const le=I.get(o.texture);x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_CUBE_MAP_POSITIVE_X+M,le.__webglTexture,O)}else if(fe){const le=M;for(let me=0;me<o.textures.length;me++){const Ee=I.get(o.textures[me]);x.framebufferTextureLayer(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0+me,Ee.__webglTexture,O,le)}}else if(o!==null&&O!==0){const le=I.get(o.texture);x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,le.__webglTexture,O)}ce=-1},this.readRenderTargetPixels=function(o,M,O,D,w,fe,pe,le=0){if(!(o&&o.isWebGLRenderTarget)){Ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let me=I.get(o).__webglFramebuffer;if(o.isWebGLCubeRenderTarget&&pe!==void 0&&(me=me[pe]),me){r.bindFramebuffer(x.FRAMEBUFFER,me);try{const Ee=o.textures[le],Le=Ee.format,we=Ee.type;if(o.textures.length>1&&x.readBuffer(x.COLOR_ATTACHMENT0+le),!u.textureFormatReadable(Le)){Ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!u.textureTypeReadable(we)){Ze("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}M>=0&&M<=o.width-D&&O>=0&&O<=o.height-w&&x.readPixels(M,O,D,w,ae.convert(Le),ae.convert(we),fe)}finally{const Ee=$!==null?I.get($).__webglFramebuffer:null;r.bindFramebuffer(x.FRAMEBUFFER,Ee)}}},this.readRenderTargetPixelsAsync=async function(o,M,O,D,w,fe,pe,le=0){if(!(o&&o.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let me=I.get(o).__webglFramebuffer;if(o.isWebGLCubeRenderTarget&&pe!==void 0&&(me=me[pe]),me)if(M>=0&&M<=o.width-D&&O>=0&&O<=o.height-w){r.bindFramebuffer(x.FRAMEBUFFER,me);const Ee=o.textures[le],Le=Ee.format,we=Ee.type;if(o.textures.length>1&&x.readBuffer(x.COLOR_ATTACHMENT0+le),!u.textureFormatReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!u.textureTypeReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Me=x.createBuffer();x.bindBuffer(x.PIXEL_PACK_BUFFER,Me),x.bufferData(x.PIXEL_PACK_BUFFER,fe.byteLength,x.STREAM_READ),x.readPixels(M,O,D,w,ae.convert(Le),ae.convert(we),0);const Ve=$!==null?I.get($).__webglFramebuffer:null;r.bindFramebuffer(x.FRAMEBUFFER,Ve);const nt=x.fenceSync(x.SYNC_GPU_COMMANDS_COMPLETE,0);return x.flush(),await aa(x,nt,4),x.bindBuffer(x.PIXEL_PACK_BUFFER,Me),x.getBufferSubData(x.PIXEL_PACK_BUFFER,0,fe),x.deleteBuffer(Me),x.deleteSync(nt),fe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(o,M=null,O=0){const D=Math.pow(2,-O),w=Math.floor(o.image.width*D),fe=Math.floor(o.image.height*D),pe=M!==null?M.x:0,le=M!==null?M.y:0;G.setTexture2D(o,0),x.copyTexSubImage2D(x.TEXTURE_2D,O,0,0,pe,le,w,fe),r.unbindTexture()},this.copyTextureToTexture=function(o,M,O=null,D=null,w=0,fe=0){let pe,le,me,Ee,Le,we,Me,Ve,nt;const et=o.isCompressedTexture?o.mipmaps[fe]:o.image;if(O!==null)pe=O.max.x-O.min.x,le=O.max.y-O.min.y,me=O.isBox3?O.max.z-O.min.z:1,Ee=O.min.x,Le=O.min.y,we=O.isBox3?O.min.z:0;else{const it=Math.pow(2,-w);pe=Math.floor(et.width*it),le=Math.floor(et.height*it),o.isDataArrayTexture?me=et.depth:o.isData3DTexture?me=Math.floor(et.depth*it):me=1,Ee=0,Le=0,we=0}D!==null?(Me=D.x,Ve=D.y,nt=D.z):(Me=0,Ve=0,nt=0);const ke=ae.convert(M.format),ut=ae.convert(M.type);let ue;M.isData3DTexture?(G.setTexture3D(M,0),ue=x.TEXTURE_3D):M.isDataArrayTexture||M.isCompressedArrayTexture?(G.setTexture2DArray(M,0),ue=x.TEXTURE_2D_ARRAY):(G.setTexture2D(M,0),ue=x.TEXTURE_2D),r.activeTexture(x.TEXTURE0),r.pixelStorei(x.UNPACK_FLIP_Y_WEBGL,M.flipY),r.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),r.pixelStorei(x.UNPACK_ALIGNMENT,M.unpackAlignment);const gt=r.getParameter(x.UNPACK_ROW_LENGTH),Fe=r.getParameter(x.UNPACK_IMAGE_HEIGHT),Et=r.getParameter(x.UNPACK_SKIP_PIXELS),At=r.getParameter(x.UNPACK_SKIP_ROWS),yt=r.getParameter(x.UNPACK_SKIP_IMAGES);r.pixelStorei(x.UNPACK_ROW_LENGTH,et.width),r.pixelStorei(x.UNPACK_IMAGE_HEIGHT,et.height),r.pixelStorei(x.UNPACK_SKIP_PIXELS,Ee),r.pixelStorei(x.UNPACK_SKIP_ROWS,Le),r.pixelStorei(x.UNPACK_SKIP_IMAGES,we);const Xt=o.isDataArrayTexture||o.isData3DTexture,ze=M.isDataArrayTexture||M.isData3DTexture;if(o.isDepthTexture){const it=I.get(o),Ft=I.get(M),Ke=I.get(it.__renderTarget),Ot=I.get(Ft.__renderTarget);r.bindFramebuffer(x.READ_FRAMEBUFFER,Ke.__webglFramebuffer),r.bindFramebuffer(x.DRAW_FRAMEBUFFER,Ot.__webglFramebuffer);for(let Yt=0;Yt<me;Yt++)Xt&&(x.framebufferTextureLayer(x.READ_FRAMEBUFFER,x.COLOR_ATTACHMENT0,I.get(o).__webglTexture,w,we+Yt),x.framebufferTextureLayer(x.DRAW_FRAMEBUFFER,x.COLOR_ATTACHMENT0,I.get(M).__webglTexture,fe,nt+Yt)),x.blitFramebuffer(Ee,Le,pe,le,Me,Ve,pe,le,x.DEPTH_BUFFER_BIT,x.NEAREST);r.bindFramebuffer(x.READ_FRAMEBUFFER,null),r.bindFramebuffer(x.DRAW_FRAMEBUFFER,null)}else if(w!==0||o.isRenderTargetTexture||I.has(o)){const it=I.get(o),Ft=I.get(M);r.bindFramebuffer(x.READ_FRAMEBUFFER,Z),r.bindFramebuffer(x.DRAW_FRAMEBUFFER,k);for(let Ke=0;Ke<me;Ke++)Xt?x.framebufferTextureLayer(x.READ_FRAMEBUFFER,x.COLOR_ATTACHMENT0,it.__webglTexture,w,we+Ke):x.framebufferTexture2D(x.READ_FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,it.__webglTexture,w),ze?x.framebufferTextureLayer(x.DRAW_FRAMEBUFFER,x.COLOR_ATTACHMENT0,Ft.__webglTexture,fe,nt+Ke):x.framebufferTexture2D(x.DRAW_FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,Ft.__webglTexture,fe),w!==0?x.blitFramebuffer(Ee,Le,pe,le,Me,Ve,pe,le,x.COLOR_BUFFER_BIT,x.NEAREST):ze?x.copyTexSubImage3D(ue,fe,Me,Ve,nt+Ke,Ee,Le,pe,le):x.copyTexSubImage2D(ue,fe,Me,Ve,Ee,Le,pe,le);r.bindFramebuffer(x.READ_FRAMEBUFFER,null),r.bindFramebuffer(x.DRAW_FRAMEBUFFER,null)}else ze?o.isDataTexture||o.isData3DTexture?x.texSubImage3D(ue,fe,Me,Ve,nt,pe,le,me,ke,ut,et.data):M.isCompressedArrayTexture?x.compressedTexSubImage3D(ue,fe,Me,Ve,nt,pe,le,me,ke,et.data):x.texSubImage3D(ue,fe,Me,Ve,nt,pe,le,me,ke,ut,et):o.isDataTexture?x.texSubImage2D(x.TEXTURE_2D,fe,Me,Ve,pe,le,ke,ut,et.data):o.isCompressedTexture?x.compressedTexSubImage2D(x.TEXTURE_2D,fe,Me,Ve,et.width,et.height,ke,et.data):x.texSubImage2D(x.TEXTURE_2D,fe,Me,Ve,pe,le,ke,ut,et);r.pixelStorei(x.UNPACK_ROW_LENGTH,gt),r.pixelStorei(x.UNPACK_IMAGE_HEIGHT,Fe),r.pixelStorei(x.UNPACK_SKIP_PIXELS,Et),r.pixelStorei(x.UNPACK_SKIP_ROWS,At),r.pixelStorei(x.UNPACK_SKIP_IMAGES,yt),fe===0&&M.generateMipmaps&&x.generateMipmap(ue),r.unbindTexture()},this.initRenderTarget=function(o){I.get(o).__webglFramebuffer===void 0&&G.setupRenderTarget(o)},this.initTexture=function(o){o.isCubeTexture?G.setTextureCube(o,0):o.isData3DTexture?G.setTexture3D(o,0):o.isDataArrayTexture||o.isCompressedArrayTexture?G.setTexture2DArray(o,0):G.setTexture2D(o,0),r.unbindTexture()},this.resetState=function(){Y=0,W=0,$=null,r.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ci}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(n){this._outputColorSpace=n;const t=this.getContext();t.drawingBufferColorSpace=Qe._getDrawingBufferColorSpace(n),t.unpackColorSpace=Qe._getUnpackColorSpace()}}const on=new De;function xt(e,n,t,i,l,a){const d=2*Math.PI*l/4,_=Math.max(a-2*l,0),R=Math.PI/4;on.copy(n),on[i]=0,on.normalize();const g=.5*d/(d+_),H=1-on.angleTo(e)/R;return Math.sign(on[t])===1?H*g:_/(d+_)+g+g*(1-H)}class qr extends bn{constructor(n=1,t=1,i=1,l=2,a=.1){const d=l*2+1;if(a=Math.min(n/2,t/2,i/2,a),super(1,1,1,d,d,d),this.type="RoundedBoxGeometry",this.parameters={width:n,height:t,depth:i,segments:l,radius:a},d===1)return;const _=this.toNonIndexed();this.index=null,this.attributes.position=_.attributes.position,this.attributes.normal=_.attributes.normal,this.attributes.uv=_.attributes.uv;const R=new De,g=new De,H=new De(n,t,i).divideScalar(2).subScalar(a),C=this.attributes.position.array,p=this.attributes.normal.array,S=this.attributes.uv.array,b=C.length/6,y=new De,f=.5/d;for(let s=0,L=0;s<C.length;s+=3,L+=2)switch(R.fromArray(C,s),g.copy(R),g.x-=Math.sign(g.x)*f,g.y-=Math.sign(g.y)*f,g.z-=Math.sign(g.z)*f,g.normalize(),C[s+0]=H.x*Math.sign(R.x)+g.x*a,C[s+1]=H.y*Math.sign(R.y)+g.y*a,C[s+2]=H.z*Math.sign(R.z)+g.z*a,p[s+0]=g.x,p[s+1]=g.y,p[s+2]=g.z,Math.floor(s/b)){case 0:y.set(1,0,0),S[L+0]=xt(y,g,"z","y",a,i),S[L+1]=1-xt(y,g,"y","z",a,t);break;case 1:y.set(-1,0,0),S[L+0]=1-xt(y,g,"z","y",a,i),S[L+1]=1-xt(y,g,"y","z",a,t);break;case 2:y.set(0,1,0),S[L+0]=1-xt(y,g,"x","z",a,n),S[L+1]=xt(y,g,"z","x",a,i);break;case 3:y.set(0,-1,0),S[L+0]=1-xt(y,g,"x","z",a,n),S[L+1]=1-xt(y,g,"z","x",a,i);break;case 4:y.set(0,0,1),S[L+0]=1-xt(y,g,"x","y",a,n),S[L+1]=1-xt(y,g,"y","x",a,t);break;case 5:y.set(0,0,-1),S[L+0]=xt(y,g,"x","y",a,n),S[L+1]=1-xt(y,g,"y","x",a,t);break}}static fromJSON(n){return new qr(n.width,n.height,n.depth,n.segments,n.radius)}}export{qr as R,Sd as W};
