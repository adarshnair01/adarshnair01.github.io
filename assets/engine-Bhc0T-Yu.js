import{l as G,m as O,P as N,B as U,n as s,a as j,V as X,S as Y,p as D,o as I,b as C}from"./three.module-Dj96X9wC.js";const J=`
attribute vec3 aFrom; attribute vec3 aTo; attribute vec3 aColFrom; attribute vec3 aColTo; attribute float aRand;
attribute float aPartFrom; attribute float aPartTo;
uniform float uMorph, uTime, uSize, uRepel, uAspect, uFocus, uFocusMix;
uniform vec3 uAccent, uSoft;
uniform vec2 uMouse;
varying vec3 vColor; varying float vA;
float ease(float t){ return t < 0.5 ? 4.0*t*t*t : 1.0 - pow(-2.0*t + 2.0, 3.0) / 2.0; }
void main(){
  float m = ease(clamp(uMorph * 1.35 - aRand * 0.35, 0.0, 1.0));
  vec3 p = mix(aFrom, aTo, m);
  vec3 bend = vec3(sin(aRand*41.0), cos(aRand*23.0), sin(aRand*13.0));
  p += bend * sin(m * 3.14159) * 0.55;
  p += 0.03 * (1.0 - uFocusMix * 0.85) * vec3(sin(uTime*0.6 + aRand*30.0), cos(uTime*0.5 + aRand*17.0), sin(uTime*0.4 + aRand*9.0));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vec2 ndc = gl_Position.xy / gl_Position.w;
  vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
  float dl = length(d);
  ndc += (dl > 0.0001 ? d / dl : vec2(0.0)) / vec2(uAspect, 1.0) * smoothstep(uRepel, 0.0, dl) * uRepel * 0.35;
  gl_Position.xy = ndc * gl_Position.w;
  vColor = mix(aColFrom, aColTo, m);
  vA = 0.55 + aRand * 0.45;
  // Highlighted parts (the cities on the journey map): the focused one swells and pulses.
  float part = uMorph > 0.5 ? aPartTo : aPartFrom;
  float city = step(-0.5, part) * uFocusMix;
  float hit = (abs(part - uFocus) < 0.5 ? 1.0 : 0.0) * city;
  vColor = mix(vColor, uSoft, city * (1.0 - hit));
  vColor = mix(vColor, uAccent, hit);
  vA = mix(vA, 1.0, city);
  float grow = 1.0 + city * 0.35 + hit * (1.1 + 0.25 * sin(uTime * 4.0 + aRand * 6.0));
  float vary = mix(0.7 + aRand * 0.7, 0.95 + aRand * 0.15, uFocusMix);
  gl_PointSize = max(1.5, uSize * vary * grow / -mv.z);
}`,K=`
varying vec3 vColor; varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vColor, vA * smoothstep(0.5, 0.32, d));
  #include <colorspace_fragment>
}`;function Z(L,a,{reduce:p=!1,phone:P=!1}={}){const m=a[0].pos.length/3,v=new G({canvas:L,antialias:!1,alpha:!0,powerPreference:"high-performance"});v.setPixelRatio(Math.min(devicePixelRatio||1,P?1.5:2)),v.setClearColor(0,0);const R=new O,r=new N(45,1,.05,60);r.position.set(0,0,6.4);const o=new U,S=new Float32Array(m);for(let e=0;e<m;e++)S[e]=Math.random();o.setAttribute("position",new s(new Float32Array(m*3),3)),o.setAttribute("aFrom",new s(a[0].pos.slice(),3)),o.setAttribute("aTo",new s(a[0].pos.slice(),3)),o.setAttribute("aColFrom",new s(a[0].col.slice(),3)),o.setAttribute("aColTo",new s(a[0].col.slice(),3)),o.setAttribute("aRand",new s(S,1));const B=new Float32Array(m).fill(-1),d=e=>e.part||B;o.setAttribute("aPartFrom",new s(d(a[0]).slice(),1)),o.setAttribute("aPartTo",new s(d(a[0]).slice(),1));const n={uMorph:{value:0},uTime:{value:0},uSize:{value:P?26:30},uRepel:{value:.16},uAspect:{value:1},uMouse:{value:new X(9,9)},uFocus:{value:-1},uFocusMix:{value:0},uAccent:{value:new j("#ff5f3d")},uSoft:{value:new j("#ffb59f")}},H=new Y({vertexShader:J,fragmentShader:K,uniforms:n,transparent:!0,depthWrite:!1,blending:D}),u=new I(o,H);u.frustumCulled=!1,R.add(u);let w=[-1,-1],y=0,F=0,g=6.4;const z=(e,t)=>{w[0]===e&&w[1]===t||(w=[e,t],o.attributes.aFrom.array.set(a[e].pos),o.attributes.aTo.array.set(a[t].pos),o.attributes.aColFrom.array.set(a[e].col),o.attributes.aColTo.array.set(a[t].col),o.attributes.aPartFrom.array.set(d(a[e])),o.attributes.aPartTo.array.set(d(a[t])),["aFrom","aTo","aColFrom","aColTo","aPartFrom","aPartTo"].forEach(i=>o.attributes[i].needsUpdate=!0))};z(0,1);const _=()=>{const e=innerWidth,t=innerHeight;v.setSize(e,t,!1),r.aspect=e/t,n.uAspect.value=e/t;const i=e/t>1.1;y=i?-e*.22:0,F=i?0:t*.2,r.setViewOffset(e,t,y,F,e,t),g=i?6.4:6.4+(1-e/t)*4.2,r.position.z=g,r.updateProjectionMatrix()};_(),addEventListener("resize",_),addEventListener("pointermove",e=>{n.uMouse.value.set((e.clientX+y)/innerWidth*2-1,-((e.clientY+F)/innerHeight)*2+1)}),document.addEventListener("pointerleave",()=>n.uMouse.value.set(9,9));let f=!0;const k=performance.now();let x=0,b=0,l=0,A=!1;const h=new C,E=new C;let M=0,V=0;const T=()=>{if(!f)return;const e=(performance.now()-k)/1e3;n.uTime.value=p?0:e;const t=n.uMouse.value,i=Math.abs(t.x)>2?0:t.x,q=Math.abs(t.y)>2?0:t.y;x+=((p?0:Math.sin(e*.2)*.18+i*.25)-x)*.05,b+=((p?0:q*.12)-b)*.05;const W=1-l*.7;u.rotation.y=x*W,u.rotation.x=-b*W,l+=((A?1:0)-l)*.08,n.uFocusMix.value=l,h.lerp(E,.06),M+=(V-M)*.06,r.position.x=h.x*.3*l,r.position.y=h.y*.3*l,r.position.z=g-M*l,v.render(R,r),requestAnimationFrame(T)};requestAnimationFrame(T),document.addEventListener("visibilitychange",()=>{const e=f;f=!document.hidden,f&&!e&&requestAnimationFrame(T)});const c=new C;return{focus(e,t){A=e>=0,e>=0&&(n.uFocus.value=e),t&&E.set(t[0],t[1],0),V=A?.6:0},project(e){return c.set(e[0],e[1],e[2]||0),u.localToWorld(c),c.project(r),[(c.x+1)/2*innerWidth,(1-c.y)/2*innerHeight]},setScroll(e,t,i){z(e,t),n.uMorph.value=i}}}export{Z as createStage};
