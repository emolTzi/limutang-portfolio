/* glsl.js — 着色器源码
   SIM : Transform Feedback 物理模拟（弹簧 → 目标形状 + 旋度噪声 + 指针排斥 + 冲击波）
   DRAW: 点精灵渲染；「运动中的粒子变淡、形变期间大部分粒子隐去」都在这里实现
   BG  : 全屏背景（暗场渐变 + 暗角 + 胶片颗粒） */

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
/* 低成本伪旋度场：3 次噪声采样，足够做「呼吸感」漂移 */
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
uniform float uSwitch, uTime, uDt, uNoise;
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
  /* 每个粒子错峰出发，形成柔和的「波次」过渡 */
  float k=smoothstep(0.0,1.0,clamp((uSwitch-aRand.x*1.1)/1.5,0.0,1.0));
  vec3 target=mix(place(uFrom,uSpinFrom,uRotFrom,uOffFrom,uWaveFrom), place(uTo,uSpinTo,uRotTo,uOffTo,uWaveTo), k);
  vec3 p=aPos, v=aVel;
  /* 临界阻尼弹簧：不过冲、不抖动 */
  float stiff=mix(4.0,7.0,aRand.y);
  vec3 f=(target-p)*stiff;
  f+=drift(p*0.3+vec3(0.0,0.0,uTime*0.05))*uNoise;
  /* 指针：轻柔排斥 + 少量拖曳 */
  vec3 d=p-uMouse;
  float r2=dot(d.xy,d.xy);
  float fall=exp(-r2/(uMouseR*uMouseR));
  vec2 dir=d.xy*inversesqrt(r2+1e-4);
  f.xy+=dir*fall*uMouseOn*11.0;
  f+=uMouseVel*fall*uMouseOn*0.18;
  /* 点击冲击波：一圈缓慢扩散的涟漪 */
  if(uShock.w>=0.0){
    float R=uShock.w*5.0;
    vec3 sd=p-uShock.xyz;
    float dd=length(sd);
    float ring=exp(-pow((dd-R)*1.6,2.0))*exp(-uShock.w*1.8);
    f+=sd/(dd+1e-3)*ring*42.0;
  }
  v+=f*uDt;
  v*=exp(-uDt*2.0*sqrt(stiff)*1.05);
  p+=v*uDt;
  vPos=p; vVel=v;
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
uniform float uSize, uTime, uIntensity, uTransit, uFade;
out vec3 vColor;
void main(){
  vec4 mv=uView*vec4(aPos,1.0);
  gl_Position=uProj*mv;
  float depth=max(-mv.z,0.1);
  float speed=length(aVel);
  gl_PointSize=clamp(uSize*(0.6+aRand.w*0.9)*(10.0/depth),1.0,24.0);

  vec3 ivory=vec3(0.92,0.88,0.80);
  vec3 gold=vec3(0.98,0.72,0.40);
  vec3 cyan=vec3(0.55,0.80,0.98);
  vec3 c=mix(ivory,gold,step(0.84,aRand.y)*0.6+smoothstep(0.6,3.0,speed)*0.25);
  c=mix(c,cyan,step(0.975,aRand.y)*0.6);

  /* —— 降低晃眼感的三道闸 ——
     1) 速度越快越透明：飞行中的粒子几乎看不见，只在落位后显现
     2) 形变期间（uTransit≈1）只保留约 35% 的粒子可见，其余淡出
     3) 全局淡入 uFade（首屏载入） */
  float moving=smoothstep(0.15,1.6,speed);
  float alpha=mix(1.0,0.12,moving);
  float keep=step(0.65,aRand.z);
  alpha*=mix(1.0,mix(0.0,0.55,keep),uTransit);

  float tw=0.82+0.18*sin(uTime*(0.8+aRand.z*1.6)+aRand.x*50.0);
  float fog=smoothstep(40.0,6.0,depth);
  vec2 ndc=gl_Position.xy/max(gl_Position.w,1e-3);
  float vig=1.0-smoothstep(0.65,1.45,length(ndc*vec2(0.9,1.0)));
  vColor=c*(0.30+0.5*aRand.w)*tw*fog*vig*alpha*uIntensity*uFade;
}`;

export const DRAW_FS = /* glsl */`#version 300 es
precision highp float;
in vec3 vColor;
out vec4 o;
void main(){
  vec2 q=gl_PointCoord*2.0-1.0;
  float r=dot(q,q);
  if(r>1.0) discard;
  o=vec4(vColor*exp(-r*3.2),1.0);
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
uniform vec2 uMouse;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 uv=vUv;
  float asp=uRes.x/uRes.y;
  vec3 col=vec3(0.022,0.025,0.035);
  col+=vec3(0.075,0.045,0.016)*smoothstep(1.0,0.0,length((uv-vec2(0.5,-0.15))*vec2(asp,1.0)))*0.8;
  col+=vec3(0.012,0.032,0.055)*smoothstep(0.9,0.0,length((uv-vec2(0.92,1.08))*vec2(asp,1.0)));
  col+=vec3(0.05,0.035,0.018)*smoothstep(0.45,0.0,length((uv-uMouse)*vec2(asp,1.0)))*0.5;
  vec2 c=uv-0.5;
  col*=mix(0.6,1.0,smoothstep(0.95,0.25,length(c*vec2(asp*0.75,1.0))));
  col+=(hash(gl_FragCoord.xy+fract(uTime*7.0)*311.0)-0.5)*0.018;
  o=vec4(col,1.0);
}`;
