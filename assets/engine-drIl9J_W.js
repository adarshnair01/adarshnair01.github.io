import{M as qe,O as $e,B as Ue,F as De,S as U,U as ee,V as T,W as $,H as J,N as Je,C as Ze,a as Q,b as y,A as ze,c as et,R as tt,d as it,e as st,L as at,f as ot,g as rt,h as lt,i as nt,j as ut,k as ht,l as ft,m as ct,P as mt,n as ce,o as pt,G as dt}from"./three.module-Dj96X9wC.js";import{c as gt,g as vt,v as wt,a as Tt,t as xt,r as bt,n as Mt,b as _t,d as Ct,e as St,C as Be,T as Y}from"./main-vBX4OHaC.js";import"./preload-helper-DD1OZmLC.js";const Z={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class O{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Ft=new $e(-1,1,1,-1,0,1);class Pt extends Ue{constructor(){super(),this.setAttribute("position",new De([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new De([0,2,0,0,2,0],2))}}const Rt=new Pt;class pe{constructor(e){this._mesh=new qe(Rt,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Ft)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class yt extends O{constructor(e,s="tDiffuse"){super(),this.textureID=s,this.uniforms=null,this.material=null,e instanceof U?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ee.clone(e.uniforms),this.material=new U({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new pe(this.material)}render(e,s,t){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=t.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(s),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class Ne extends O{constructor(e,s){super(),this.scene=e,this.camera=s,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,s,t){const o=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let r,d;this.inverse?(r=0,d=1):(r=1,d=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),i.buffers.stencil.setFunc(o.ALWAYS,r,4294967295),i.buffers.stencil.setClear(d),i.buffers.stencil.setLocked(!0),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(s),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(o.EQUAL,1,4294967295),i.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),i.buffers.stencil.setLocked(!0)}}class At extends O{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class Et{constructor(e,s){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),s===void 0){const t=e.getSize(new T);this._width=t.width,this._height=t.height,s=new $(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:J}),s.texture.name="EffectComposer.rt1"}else this._width=s.width,this._height=s.height;this.renderTarget1=s,this.renderTarget2=s.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new yt(Z),this.copyPass.material.blending=Je,this.clock=new Ze}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,s){this.passes.splice(s,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const s=this.passes.indexOf(e);s!==-1&&this.passes.splice(s,1)}isLastEnabledPass(e){for(let s=e+1;s<this.passes.length;s++)if(this.passes[s].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const s=this.renderer.getRenderTarget();let t=!1;for(let o=0,i=this.passes.length;o<i;o++){const r=this.passes[o];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,t),r.needsSwap){if(t){const d=this.renderer.getContext(),h=this.renderer.state.buffers.stencil;h.setFunc(d.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),h.setFunc(d.EQUAL,1,4294967295)}this.swapBuffers()}Ne!==void 0&&(r instanceof Ne?t=!0:r instanceof At&&(t=!1))}}this.renderer.setRenderTarget(s)}reset(e){if(e===void 0){const s=this.renderer.getSize(new T);this._pixelRatio=this.renderer.getPixelRatio(),this._width=s.width,this._height=s.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,s){this._width=e,this._height=s;const t=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(t,o),this.renderTarget2.setSize(t,o);for(let i=0;i<this.passes.length;i++)this.passes[i].setSize(t,o)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Dt extends O{constructor(e,s,t=null,o=null,i=null){super(),this.scene=e,this.camera=s,this.overrideMaterial=t,this.clearColor=o,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Q}render(e,s,t){const o=e.autoClear;e.autoClear=!1;let i,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:t),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=o}}const Bt={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Q(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class L extends O{constructor(e,s=1,t,o){super(),this.strength=s,this.radius=t,this.threshold=o,this.resolution=e!==void 0?new T(e.x,e.y):new T(256,256),this.clearColor=new Q(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new $(i,r,{type:J}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let _=0;_<this.nMips;_++){const P=new $(i,r,{type:J});P.texture.name="UnrealBloomPass.h"+_,P.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(P);const f=new $(i,r,{type:J});f.texture.name="UnrealBloomPass.v"+_,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),i=Math.round(i/2),r=Math.round(r/2)}const d=Bt;this.highPassUniforms=ee.clone(d.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new U({uniforms:this.highPassUniforms,vertexShader:d.vertexShader,fragmentShader:d.fragmentShader}),this.separableBlurMaterials=[];const h=[3,5,7,9,11];i=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let _=0;_<this.nMips;_++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(h[_])),this.separableBlurMaterials[_].uniforms.invSize.value=new T(1/i,1/r),i=Math.round(i/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=s,this.compositeMaterial.uniforms.bloomRadius.value=.1;const k=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=k,this.bloomTintColors=[new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=ee.clone(Z.uniforms),this.blendMaterial=new U({uniforms:this.copyUniforms,vertexShader:Z.vertexShader,fragmentShader:Z.fragmentShader,blending:ze,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Q,this._oldClearAlpha=1,this._basic=new et,this._fsQuad=new pe(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,s){let t=Math.round(e/2),o=Math.round(s/2);this.renderTargetBright.setSize(t,o);for(let i=0;i<this.nMips;i++)this.renderTargetsHorizontal[i].setSize(t,o),this.renderTargetsVertical[i].setSize(t,o),this.separableBlurMaterials[i].uniforms.invSize.value=new T(1/t,1/o),t=Math.round(t/2),o=Math.round(o/2)}render(e,s,t,o,i){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),i&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=t.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=t.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let d=this.renderTargetBright;for(let h=0;h<this.nMips;h++)this._fsQuad.material=this.separableBlurMaterials[h],this.separableBlurMaterials[h].uniforms.colorTexture.value=d.texture,this.separableBlurMaterials[h].uniforms.direction.value=L.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[h]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[h].uniforms.colorTexture.value=this.renderTargetsHorizontal[h].texture,this.separableBlurMaterials[h].uniforms.direction.value=L.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[h]),e.clear(),this._fsQuad.render(e),d=this.renderTargetsVertical[h];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,i&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=r}_getSeparableBlurMaterial(e){const s=[];for(let t=0;t<e;t++)s.push(.39894*Math.exp(-.5*t*t/(e*e))/e);return new U({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new T(.5,.5)},direction:{value:new T(.5,.5)},gaussianCoefficients:{value:s}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}_getCompositeMaterial(e){return new U({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}L.BlurDirectionX=new T(1,0);L.BlurDirectionY=new T(0,1);const q={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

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

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class Nt extends O{constructor(){super(),this.uniforms=ee.clone(q.uniforms),this.material=new tt({name:q.name,uniforms:this.uniforms,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader}),this._fsQuad=new pe(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,s,t){this.uniforms.tDiffuse.value=t.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},it.getTransfer(this._outputColorSpace)===st&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===at?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===ot?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===rt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===lt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===nt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ut?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ht&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(s),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}const Ut=`
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec3 aColFrom;
attribute vec3 aColTo;
attribute vec3 aFlowFrom;
attribute vec3 aFlowTo;
attribute float aPartFrom;
attribute float aPartTo;
attribute float aRand;
uniform float uMorph, uTime, uSwirl, uSize, uScale, uFocus, uFocusMix, uFlow, uDim, uIdle, uGain;
uniform vec2 uMouse;
uniform float uRepel, uAspect;
varying vec3 vColor;
varying float vFade;

float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

void main() {
    // Each point leaves a little later than the one before, so a morph reads as flow.
    float m = ease(clamp(uMorph * 1.35 - aRand * 0.35, 0.0, 1.0));
    vec3 from = aFrom;
    if (uSwirl > 0.0) {
        float r = length(from.xy);
        float a = uSwirl * (uTime * 0.9 + 1.4 / (0.35 + r));
        float c = cos(a), s = sin(a);
        from.xy = mat2(c, -s, s, c) * from.xy * (0.72 + 0.28 * (1.0 - uSwirl));
    }
    vec3 p = mix(from, aTo, m);
    // Travel on a curve, not a straight line.
    vec3 bend = vec3(sin(aRand * 41.0), cos(aRand * 23.0), sin(aRand * 13.0));
    p += bend * sin(m * 3.14159) * 0.45;
    // Streaming points move along their segment, over and over.
    vec3 flow = mix(aFlowFrom, aFlowTo, m);
    p += flow * (fract(uTime * 0.22 * uFlow + aRand * 7.31) - 0.5) * step(0.001, uFlow);
    // A slow idle drift keeps the field alive.
    p += uIdle * 0.025 * vec3(sin(uTime * 0.6 + aRand * 30.0), cos(uTime * 0.5 + aRand * 17.0), sin(uTime * 0.4 + aRand * 9.0));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Part out of the way of the cursor (in screen space).
    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
    float dl = length(d);
    float push = smoothstep(uRepel, 0.0, dl) * uRepel * 0.3;
    ndc += (dl > 0.0001 ? d / dl : vec2(0.0)) / vec2(uAspect, 1.0) * push;
    gl_Position.xy = ndc * gl_Position.w;

    float part = uMorph > 0.5 ? aPartTo : aPartFrom;
    float hit = abs(part - uFocus) < 0.5 ? 1.0 : 0.0;
    float bright = mix(1.0, mix(0.35, 1.6, hit), uFocusMix);

    vColor = mix(aColFrom, aColTo, m) * bright * uDim * uGain;
    vFade = 1.0;
    gl_PointSize = max(1.5, uSize * uScale * (0.65 + aRand * 0.8) * (0.85 + hit * uFocusMix * 0.35) / -mv.z);
}
`,zt=`
varying vec3 vColor;
varying float vFade;
void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * (0.35 + 0.65 * a) * vFade);
}
`,w={hero:{cam:[0,0,6.2],shift:.07,lift:.15,liftNarrow:.27,shiftNarrow:-.12,zNarrow:2.05,tilt:1},about:{cam:[.9,.2,6.6],shift:.21,tilt:.3},ai:{cam:[1.6,.8,7.4],shift:.21,tilt:.3},work:{cam:[0,1.3,5.2],shift:.2,dim:.75,tilt:.2},experience:{cam:[.2,1.3,6.2],shift:.17,lift:.08,tilt:.3},credentials:{cam:[0,4.3,5.4],shift:.21,tilt:.25},built:{cam:[0,.5,6.6],shift:0,tilt:.2},contact:{cam:[0,0,3.4],shift:0,lift:.24,tilt:.4}},It=u=>u<=0?0:u>=1?1:u*u*(3-2*u),me=u=>u<=0?0:u>=1?1:u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;function Vt(u,{order:e,groups:s,reduced:t=!1,onHover:o,onIntro:i}={}){const r=window.innerWidth,d=(navigator.hardwareConcurrency||8)<=4||navigator.connection?.saveData===!0,h=new URLSearchParams(window.location.search),k=h.get("stage"),_=h.get("bloom")==="on",P=["desktop","tablet","phone","low"].includes(k)?k:d?"low":r>=1024?"desktop":r>=640?"tablet":"phone",f={desktop:6e3,tablet:4e3,phone:2500,low:1500}[P],te=Math.min(window.devicePixelRatio||1,P==="desktop"?2:1.5);let H=P==="desktop"||P==="tablet";const z=new ft({canvas:u,antialias:!1,alpha:!0,powerPreference:"high-performance"});z.setPixelRatio(te),z.setClearColor(new Q(461069),0);const ie=new ct,C=new mt(45,1,.05,60);C.position.set(0,0,6.2);const Ie=window.innerWidth/window.innerHeight<.9,de={noise:St(f),name:Ct(f,{narrow:Ie}),hero:_t(f,s),about:Mt(f),ai:bt(f),work:xt(f),experience:Tt(f),credentials:wt(f),built:vt(f),contact:gt(f)},G=new Ue,A=(l,n)=>{const v=new ce(new Float32Array(f*n),n);return G.setAttribute(l,v),v},R={from:A("aFrom",3),to:A("aTo",3),colFrom:A("aColFrom",3),colTo:A("aColTo",3),flowFrom:A("aFlowFrom",3),flowTo:A("aFlowTo",3),partFrom:A("aPartFrom",1),partTo:A("aPartTo",1)};G.setAttribute("position",new ce(new Float32Array(f*3),3));const ge=new Float32Array(f);for(let l=0;l<f;l+=1)ge[l]=l*2654435761%4294967296/4294967296;G.setAttribute("aRand",new ce(ge,1));const g={uMorph:{value:0},uTime:{value:0},uSwirl:{value:0},uSize:{value:.03},uScale:{value:1},uFocus:{value:-1},uFocusMix:{value:0},uFlow:{value:t?0:1},uGain:{value:1.45},uDim:{value:1},uIdle:{value:t?0:1},uMouse:{value:new T(9,9)},uRepel:{value:.2},uAspect:{value:1}},ve=new U({vertexShader:Ut,fragmentShader:zt,uniforms:g,transparent:!0,depthWrite:!1,depthTest:!1,blending:ze}),we=new pt(G,ve);we.frustumCulled=!1;const I=new dt;I.add(we),ie.add(I);let se="";function Le(l,n){const v=`${l}|${n}`;if(v===se)return;se=v;const E=de[l],S=de[n];R.from.array.set(E.pos),R.to.array.set(S.pos),R.colFrom.array.set(E.col),R.colTo.array.set(S.col),R.flowFrom.array.set(E.flow),R.flowTo.array.set(S.flow),R.partFrom.array.set(E.part),R.partTo.array.set(S.part),Object.values(R).forEach(D=>{D.needsUpdate=!0})}let b=null,V=null;function Oe(){b=new Et(z),b.addPass(new Dt(ie,C)),V=new L(new T(256,256),.5,.55,.3),b.addPass(V),b.addPass(new Nt)}H&&Oe();let m=1,c=1,ae=0,oe=0;function re(){m=window.innerWidth,c=window.innerHeight,z.setSize(m,c,!1),C.aspect=m/c,C.updateProjectionMatrix(),g.uAspect.value=m/c,g.uRepel.value=90/(c/2),g.uScale.value=c*te/2/Math.tan(C.fov*Math.PI/360),b&&(b.setPixelRatio(te),b.setSize(m,c),V.resolution.set(m/2,c/2))}re(),window.addEventListener("resize",re);const W=()=>m/c>1.15&&m>=900,a={pair:[0,1],morph:0,pointer:new T(0,0),pointerSmooth:new T(0,0),pointerIn:!1,focus:{},focusId:-1,focusMix:0,introT:t?99:0,introDone:t,hover:-1,orbit:0,step:0},Te=l=>{a.pointer.set(l.clientX/m*2-1,-(l.clientY/c)*2+1),a.pointerIn=!0},xe=()=>{a.pointerIn=!1};t||(window.addEventListener("pointermove",Te,{passive:!0}),document.addEventListener("pointerleave",xe));const be=new y,Me=new y,_e=new y,M=new y;let le=performance.now(),ne=0,Ce=!0,j=0;function Se(l,n){const v=w[l].cam;if(n.set(v[0],v[1],v[2]),l==="work"){const E=Y.from+.5+a.step*((Y.to-Y.from-1)/(Y.stages-1));n.x=E*.55}return W()||(n.z*=m/c<.7?w[l].zNarrow||1.55:1.2),n}function Fe(l){if(ne=requestAnimationFrame(Fe),!Ce)return;const n=Math.min(.05,(l-le)/1e3);le=l,g.uTime.value+=n,window.__stageFps=.9*(window.__stageFps||60)+.1/Math.max(n,.001),b&&!_&&n>1/38?(j+=n,j>2&&(b=null,H=!1)):j=Math.max(0,j-n*.5);const[v,E]=a.pair;let S=e[v],D=e[E],B=a.morph;if(t&&(B=B>.5?1:0),g.uSwirl.value=0,!a.introDone)if(v!==0||B>.02)a.introDone=!0,i?.(99);else{a.introT+=n;const p=a.introT;i?.(p),p<2.2?(S="noise",D="name",B=me((p-.7)/1.5),g.uSwirl.value=1-It(p/2.2)):(S="name",D="hero",B=me((p-3.4)/1.6)),p>5.2&&(a.introDone=!0,i?.(99))}Le(S,D),g.uMorph.value=B;const F=w[S]?S:"hero",N=w[D]?D:"hero";Se(F,Me),Se(N,_e);const x=me(B);be.lerpVectors(Me,_e,x),C.position.lerp(be,t?1:.12),C.lookAt(0,0,0);const ue=p=>W()?w[p].shift:w[p].shiftNarrow||0,Ge=ue(F)+(ue(N)-ue(F))*x;ae+=(Ge-ae)*.12;const Re=p=>W()?w[p].lift||0:w[p].liftNarrow??(w[p].lift||0)*1.3,Ve=Re(F)*(1-x)+Re(N)*x;oe+=(Ve-oe)*.12,C.setViewOffset(m,c,-ae*m,oe*c,m,c),a.pointerSmooth.lerp(a.pointerIn?a.pointer:M.set(0,0,0),.06);const ye=w[F].tilt+(w[N].tilt-w[F].tilt)*x,K=F==="hero"?1-x:N==="hero"?x:0;a.orbit+=n*(Math.PI*2/60);const Qe=(F==="built"?1-x:0)+(N==="built"?x:0);I.rotation.y=t?0:a.pointerSmooth.x*.55*ye+Math.sin(g.uTime.value*.18)*.25*K+a.orbit*Qe,I.rotation.x=t?0:-a.pointerSmooth.y*.2*ye,g.uMouse.value.copy(a.pointerIn&&!t?a.pointer:M.set(9,9,0));const ke=W()?.9:.5,He=(w[F].dim??1)*(1-x)+(w[N].dim??1)*x;g.uDim.value=(K+(1-K)*ke)*He;let X=-1;if(K>.8&&a.introDone&&a.pointerIn&&!t){let p=140;Be.forEach((fe,We)=>{M.set(fe.at[0],fe.at[1],fe.at[2]),I.localToWorld(M),M.project(C);const je=(M.x+1)/2*m,Ke=(1-M.y)/2*c,Xe=(a.pointer.x+1)/2*m,Ye=(1-a.pointer.y)/2*c,Ee=Math.hypot(je-Xe,Ke-Ye);Ee<p&&(p=Ee,X=We)})}X!==a.hover&&(a.hover=X,o?.(X));const Ae=B>.5?D:S,he=Ae==="hero"?a.hover:a.focus[Ae]??-1;he>=0&&(a.focusId=he),a.focusMix+=((he>=0?1:0)-a.focusMix)*(t?1:.12),g.uFocus.value=a.focusId,g.uFocusMix.value=a.focusMix,V&&(V.strength=.45+((F==="contact"?1-x:0)+(N==="contact"?x:0))*.45),g.uGain.value=b&&H?1:1.45,b&&H?b.render(n):z.render(ie,C)}ne=requestAnimationFrame(Fe);const Pe=()=>{Ce=!document.hidden,le=performance.now()};return document.addEventListener("visibilitychange",Pe),{tier:P,setScroll(l,n,v){a.pair=[l,n],a.morph=v},setFocus(l,n){a.focus[l]=n},setStep(l){a.step=l},projectCluster(l){const n=Be[l];return M.set(n.at[0],n.at[1],n.at[2]),I.localToWorld(M),M.project(C),{x:(M.x+1)/2*m,y:(1-M.y)/2*c}},replay(){a.introT=0,a.introDone=!1,se=""},dispose(){cancelAnimationFrame(ne),window.removeEventListener("resize",re),window.removeEventListener("pointermove",Te),document.removeEventListener("pointerleave",xe),document.removeEventListener("visibilitychange",Pe),G.dispose(),ve.dispose(),z.dispose()}}}export{Vt as createStage};
