/* glsl.js — 着色器源码
   SIM : Transform Feedback 物理模拟（临界阻尼弹簧 + 旋度漂移 + 指针拨动 + 两段式消散/凝结）
   DRAW: 点精灵渲染（速度抑制 + 按粒子错峰星尘消散/凝结透明度）
   BG  : 深曜石工作室暗场渐变与微弱胶片颗粒（静谧克制，不抢主体） */

export const TEX_W = 256;

const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
vec3 drift(vec3 p){
  return vec3(
    snoise(p),
    snoise(p+vec3(31.4,-17.2,9.7)),
    snoise(p+vec3(-12.9,44.1,-27.3))
  );
}`;

export const SIM_VS = /* glsl */`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aVel;
layout(location=2) in vec4 aRand;
uniform highp sampler2D uShapes;
uniform int uRows;
uniform int uFrom, uTo;
uniform float uSpinFrom, uSpinTo, uWaveFrom, uWaveTo;
uniform mat3 uRotFrom, uRotTo;
uniform vec3 uOffFrom, uOffTo;
uniform float uSwitch, uDissolve, uSnap, uTime, uDt, uNoise;
uniform vec3 uMouse, uMouseVel;
uniform float uMouseOn, uMouseR;
uniform vec4 uShock;
out vec3 vPos;
out vec3 vVel;
${NOISE}
vec3 shapePoint(int s){
  int id=gl_VertexID;
  return texelFetch(uShapes, ivec2(id % ${TEX_W}, s*uRows + id / ${TEX_W}), 0).xyz;
}
vec3 place(int s, float spin, mat3 rot, vec3 off, float wave){
  vec3 p=shapePoint(s);
  float a=uTime*spin, c=cos(a), sn=sin(a);
  p=vec3(c*p.x+sn*p.z, p.y, -sn*p.x+c*p.z);
  p.y+=wave*sin(p.x*0.9+uTime*0.9)*cos(p.z*0.7+uTime*0.6);
  return rot*p+off;
}
void main(){
  vec3 targetTo = place(uTo, uSpinTo, uRotTo, uOffTo, uWaveTo);

  /* 中点隐身重排：所有粒子此时已淡出至透明，直接就近落入新形状邻域 */
  if(uSnap > 0.5){
    vec3 spread = (aRand.xyz - 0.5) * vec3(0.32, 0.28, 0.42);
    vPos = targetTo + spread;
    vVel = vec3(0.0);
    return;
  }

  vec3 p = aPos, v = aVel;
  if(uSwitch < uDissolve){
    /* 第一阶段：原地温和散开消散，避免粒子跨屏乱飞 */
    vec3 targetFrom = place(uFrom, uSpinFrom, uRotFrom, uOffFrom, uWaveFrom);
    vec3 expand = (aRand.xyz - 0.5) * 0.35;
    vec3 f = (targetFrom + expand - p) * 2.5 + drift(p * 0.35 + vec3(0.0, 0.0, uTime * 0.1)) * (uNoise * 1.4);
    v += f * uDt;
    v *= exp(-uDt * 4.2);
    p += v * uDt;
    vPos = p; vVel = v;
    return;
  }

  /* 正常态 & 第二阶段：临界阻尼弹簧平滑落位 */
  float stiff = mix(7.5, 11.5, aRand.y);
  vec3 f = (targetTo - p) * stiff;
  f += drift(p * 0.28 + vec3(0.0, 0.0, uTime * 0.045)) * uNoise;

  /* 指针轻柔拨动 */
  vec3 d = p - uMouse;
  float r2 = dot(d.xy, d.xy);
  float fall = exp(-r2 / (uMouseR * uMouseR));
  vec2 dir = d.xy * inversesqrt(r2 + 1e-4);
  f.xy += dir * fall * uMouseOn * 10.0;
  f += uMouseVel * fall * uMouseOn * 0.14;

  /* 点击涟漪 */
  if(uShock.w >= 0.0){
    float R = uShock.w * 4.6;
    vec3 sd = p - uShock.xyz;
    float dd = length(sd);
    float ring = exp(-pow((dd - R) * 1.7, 2.0)) * exp(-uShock.w * 1.9);
    f += sd / (dd + 1e-3) * ring * 34.0;
  }

  v += f * uDt;
  v *= exp(-uDt * 2.0 * sqrt(stiff) * 1.06);
  p += v * uDt;
  vPos = p; vVel = v;
}`;

export const SIM_FS = /* glsl */`#version 300 es
precision highp float;
out vec4 o;
void main(){ o=vec4(0.0); }`;

export const DRAW_VS = /* glsl */`#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aVel;
layout(location=2) in vec4 aRand;
uniform mat4 uProj, uView;
uniform float uSize, uTime, uIntensity, uSwitch, uDissolve, uSettle, uFade, uScrollFade;
out vec3 vColor;
void main(){
  vec4 mv=uView*vec4(aPos,1.0);
  gl_Position=uProj*mv;
  float depth=max(-mv.z,0.1);
  float speed=length(aVel);
  gl_PointSize=clamp(uSize*(0.55+aRand.w*0.85)*(10.0/depth),1.0,22.0);

  vec3 ivory=vec3(0.92,0.88,0.80);
  vec3 gold=vec3(0.95,0.68,0.34);
  vec3 slate=vec3(0.56,0.72,0.88);
  vec3 c=mix(ivory,gold,step(0.86,aRand.y)*0.55+smoothstep(0.8,3.2,speed)*0.18);
  c=mix(c,slate,step(0.975,aRand.y)*0.5);

  /* 按粒子错峰的星尘两段式消散/凝结：uSwitch == uDissolve 时保证全部透明 */
  float outAlpha=1.0-smoothstep(aRand.x*0.14, uDissolve-0.02, uSwitch);
  float inAlpha=smoothstep(uDissolve+aRand.x*0.18, uSettle, uSwitch);
  float transitAlpha=mix(outAlpha, inAlpha, step(uDissolve, uSwitch));

  float moving=smoothstep(0.25,2.2,speed);
  float alpha=mix(1.0,0.22,moving)*transitAlpha;

  float tw=0.86+0.14*sin(uTime*(0.7+aRand.z*1.3)+aRand.x*50.0);
  float fog=smoothstep(40.0,6.0,depth);
  vec2 ndc=gl_Position.xy/max(gl_Position.w,1e-3);
  float vig=1.0-smoothstep(0.7,1.45,length(ndc*vec2(0.9,1.0)));
  vColor=c*(0.42+0.58*aRand.w)*tw*fog*vig*alpha*uIntensity*uFade*uScrollFade;
}`;

export const DRAW_FS = /* glsl */`#version 300 es
precision highp float;
in vec3 vColor;
out vec4 o;
void main(){
  vec2 q=gl_PointCoord*2.0-1.0;
  float r=dot(q,q);
  if(r>1.0) discard;
  o=vec4(vColor*exp(-r*3.4),1.0);
}`;

export const QUAD_VS = /* glsl */`#version 300 es
out vec2 vUv;
void main(){
  vec2 p=vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2));
  vUv=p;
  gl_Position=vec4(p*2.0-1.0,0.0,1.0);
}`;

export const BG_FS = /* glsl */`#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 uv=vUv;
  float asp=uRes.x/uRes.y;
  /* 深曜石工作室暗场：保持空间景深，无跟随鼠标乱飞的光斑 */
  vec3 col=vec3(0.024,0.027,0.038);
  col+=vec3(0.044,0.029,0.013)*smoothstep(1.05,0.0,length((uv-vec2(0.5,0.36))*vec2(asp*0.8,1.0)))*0.72;
  col+=vec3(0.011,0.022,0.038)*smoothstep(0.95,0.0,length((uv-vec2(0.88,0.92))*vec2(asp,1.0)));
  vec2 c=uv-0.5;
  col*=mix(0.68,1.0,smoothstep(0.98,0.22,length(c*vec2(asp*0.75,1.0))));
  col+=(hash(gl_FragCoord.xy+fract(uTime*5.0)*211.0)-0.5)*0.012;
  o=vec4(col,1.0);
}`;
