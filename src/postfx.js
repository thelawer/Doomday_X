// Lightweight HDR bloom, ACES filmic tone mapping, and dynamic speed composite.
import * as T from 'three'

export function createPostFX(renderer) {
  const halfFloat = renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float')
  const type = halfFloat ? T.HalfFloatType : T.UnsignedByteType
  const opts = { type, minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: true, stencilBuffer: false }
  const bOpts = { type, minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: false, stencilBuffer: false }

  const hdrRT = new T.WebGLRenderTarget(1, 1, opts)
  hdrRT.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const bloomA = new T.WebGLRenderTarget(1, 1, bOpts)
  const bloomB = new T.WebGLRenderTarget(1, 1, bOpts)
  const quadGeo = new T.PlaneGeometry(2, 2)
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const extractMat = new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { tSrc: { value: hdrRT.texture }, texel: { value: new T.Vector2() }, threshold: { value: 0.94 } },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      uniform sampler2D tSrc;uniform vec2 texel;uniform float threshold;varying vec2 vUv;
      vec3 pick(vec2 uv){
        vec3 c=texture2D(tSrc,uv).rgb;
        float b=max(c.r,max(c.g,c.b));
        float soft=clamp((b-threshold+.14)/.28,0.,1.);
        float contrib=max(b-threshold,0.)+soft*soft*.055;
        return c*(contrib/max(b,.0001));
      }
      void main(){
        vec3 s=pick(vUv)*.46+pick(vUv+vec2(texel.x,0.))*.135+pick(vUv-vec2(texel.x,0.))*.135+pick(vUv+vec2(0.,texel.y))*.135+pick(vUv-vec2(0.,texel.y))*.135;
        gl_FragColor=vec4(min(s,vec3(3.4)),1.);
      }`
  })

  const blurMat = new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { tSrc: { value: null }, dir: { value: new T.Vector2() } },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      uniform sampler2D tSrc;uniform vec2 dir;varying vec2 vUv;
      void main(){
        vec3 c=texture2D(tSrc,vUv).rgb*.227027;
        c+=(texture2D(tSrc,vUv+dir*1.3846).rgb+texture2D(tSrc,vUv-dir*1.3846).rgb)*.316216;
        c+=(texture2D(tSrc,vUv+dir*3.2308).rgb+texture2D(tSrc,vUv-dir*3.2308).rgb)*.070270;
        gl_FragColor=vec4(c,1.);
      }`
  })

  const projectedHit = new T.Vector3()
  const compMat = new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: {
      tScene: { value: hdrRT.texture },
      tDepth: { value: hdrRT.depthTexture },
      texel: { value: new T.Vector2() },
      cameraRange: { value: new T.Vector2() },
      occlusionStep: { value: new T.Vector2() },
      tBloom: { value: bloomA.texture },
      bloomStrength: { value: 0.24 },
      exposure: { value: 1.08 },
      vignette: { value: 0.24 },
      warp: { value: 0.0 },
      hitPulse: { value: 0.0 },
      shock: { value: new T.Vector4() },
      shockTint: { value: new T.Color() },
      darkness: { value: 0.0 },
      mirrorFX: { value: 0.0 },
      timeFX: { value: 0.0 },
      clarity: { value: 0.30 }
    },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      uniform sampler2D tScene,tBloom,tDepth;
      uniform vec2 texel,cameraRange,occlusionStep;
      uniform vec4 shock;
      uniform vec3 shockTint;
      varying vec2 vUv;
      float viewZ(vec2 uv){
        float d=texture2D(tDepth,uv).r;
        return cameraRange.x*cameraRange.y/mix(cameraRange.y,cameraRange.x,d);
      }
      float cavity(float z,vec2 uv,vec2 offset){
        vec2 delta=z-vec2(viewZ(uv-offset),viewZ(uv+offset));
        vec2 nearSurface=smoothstep(vec2(.001),vec2(.013),delta)*(1.-smoothstep(vec2(.065),vec2(.23),delta));
        // Opposing samples reject planes tilted toward the camera.
        return dot(nearSurface,vec2(.5))*smoothstep(.001,.015,delta.x+delta.y);
      }
      uniform float bloomStrength,exposure,vignette,warp,hitPulse,darkness,mirrorFX,timeFX,clarity;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){
        vec2 cUv=vUv-.5;
        vec2 uv=vUv;
        float rim=0.;
        if(shock.w>.001){
          vec2 aspect=vec2(texel.y/texel.x,1.);
          vec2 radial=(vUv-shock.xy)*aspect;
          float d=length(radial),age=shock.z;
          float radius=.035+.42*(1.-(1.-age)*(1.-age));
          float dist=(d-radius)/(.027+.031*age);
          float pulse=shock.w*(1.-age)*(1.-age);
          float ring=1.-smoothstep(.0,1.,abs(dist));
          uv=clamp(vUv-radial/(max(.002,d)*aspect)*ring*.0045*pulse,0.,1.);
          rim=pulse*(.48*ring*ring+.19*(1.-smoothstep(.0,.14,d)));
        }
        float r2=dot(cUv,cUv);
        float chroma=(warp*.004+hitPulse*.003)*r2;
        vec2 dir=cUv*chroma;
        vec3 col;
        if(chroma>.0002){
          col.r=texture2D(tScene,clamp(uv+dir,0.,1.)).r;
          col.g=texture2D(tScene,uv).g;
          col.b=texture2D(tScene,clamp(uv-dir,0.,1.)).b;
        }else{
          col=texture2D(tScene,uv).rgb;
        }
        if(clarity>.01){
          vec3 ring=(texture2D(tScene,uv+vec2(texel.x,0.)).rgb+texture2D(tScene,uv-vec2(texel.x,0.)).rgb
                    +texture2D(tScene,uv+vec2(0.,texel.y)).rgb+texture2D(tScene,uv-vec2(0.,texel.y)).rgb)*.25;
          // Limit sharpening at bright silhouettes to prevent dark edge halos.
          vec3 detail=col-ring;
          vec3 limit=min(vec3(.12),.38*max(col,vec3(.024)));
          col+=clamp(detail,-limit,limit)*clarity;
        }
        if(occlusionStep.y>0.){
          float z=viewZ(uv);
          if(z<cameraRange.y*.97){
            vec2 s=occlusionStep*clamp(5./z,.72,2.);
            float shade=cavity(z,uv,vec2(s.x,0.))+cavity(z,uv,vec2(0.,s.y))
                       +cavity(z,uv,s*1.32)+cavity(z,uv,s*vec2(-1.32,1.32));
            col*=1.-min(.48,.28*shade);
          }
        }
        if(darkness>.001){
          float lum=dot(col,vec3(.299,.587,.114));
          col=mix(col,col*(.18+.66*smoothstep(.45,1.28,lum)),clamp(darkness,0.,1.));
        }
        if(timeFX>.001){
          float edge=smoothstep(.16,.74,length(cUv));
          float lumT=dot(col,vec3(.299,.587,.114));
          vec3 frozen=mix(col,vec3(lumT)*vec3(1.08,.89,.62),.42*edge*timeFX);
          frozen+=vec3(.18,.085,.016)*pow(edge,1.8)*timeFX;
          col=mix(col,frozen,clamp(timeFX,0.,1.));
        }
        if(mirrorFX>.01){
          float facets=sin((vUv.x+vUv.y)*18.+mirrorFX*4.)*cos((vUv.x-vUv.y)*18.-mirrorFX*3.);
          float edgeFrame=smoothstep(.26,.7,length(cUv));
          vec2 refractUv=clamp(vUv+vec2(facets,-facets)*.008*mirrorFX*edgeFrame,0.,1.);
          vec3 refl=texture2D(tScene,refractUv).rgb;
          col=mix(col,refl*vec3(.88,1.04,1.22)+vec3(.16,.36,.52)*abs(facets)*edgeFrame,mirrorFX*.42*edgeFrame);
        }
        if(bloomStrength>.001){
          vec3 bloom=texture2D(tBloom,uv).rgb;
          col+=bloom*bloomStrength;
        }
        if(warp>.01){
          float ang=atan(cUv.y,cUv.x);
          float streak=pow(max(0.,sin(ang*38.)*cos(ang*17.)),4.)*smoothstep(.18,.68,length(cUv));
          col+=vec3(.55,.82,1.)*streak*warp*.22;
        }
        col+=rim*shockTint;
        col=aces(col*exposure);
        col=mix(col,smoothstep(0.,1.,col),.08);
        float cLuma=dot(col,vec3(.299,.587,.114));
        col=clamp(mix(vec3(cLuma),col,1.14),0.,1.);
        float vig=1.-(vignette+darkness*.30)*smoothstep(.14,.78,r2*1.45);
        col*=vig;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })

  const extractScene = new T.Scene(), blurScene = new T.Scene(), compScene = new T.Scene()
  extractScene.add(new T.Mesh(quadGeo, extractMat))
  blurScene.add(new T.Mesh(quadGeo, blurMat))
  compScene.add(new T.Mesh(quadGeo, compMat))

  let lastW = 0, lastH = 0
  function ensureSize(pw, ph, bloomDiv) {
    const bw = Math.max(1, Math.floor(pw / bloomDiv))
    const bh = Math.max(1, Math.floor(ph / bloomDiv))
    if (pw !== lastW || ph !== lastH || bloomA.width !== bw || bloomA.height !== bh) {
      lastW = pw; lastH = ph
      hdrRT.setSize(pw, ph)
      bloomA.setSize(bw, bh)
      bloomB.setSize(bw, bh)
    }
  }

  return function render(targetScene, targetCam, vx, vy, vw, vh, opts = {}) {
    // Keep the native backing store independent of optional scene supersampling.
    const density = renderer.getPixelRatio()
    const scale = Math.max(0.55, Math.min(1, opts.renderScale ?? 1))
    const cap = Math.sqrt((opts.sampleBudget ?? 1650000) / Math.max(1, vw * vh))
    const dpr = Math.max(density, Math.min(cap, opts.supersample || 1)) * scale
    const pw = Math.max(1, Math.round(vw * dpr))
    const ph = Math.max(1, Math.round(vh * dpr))
    ensureSize(pw, ph, 4)

    const prevAuto = renderer.autoClear
    renderer.autoClear = true
    renderer.setScissorTest(false)
    renderer.setRenderTarget(hdrRT)
    renderer.render(targetScene, targetCam)

    const bloomVal = opts.skipBloom ? 0 : (opts.bloom ?? 0.24)
    if (bloomVal > 0.004) {
      extractMat.uniforms.threshold.value = opts.threshold ?? 0.94
      extractMat.uniforms.texel.value.set(1 / pw, 1 / ph)
      renderer.setRenderTarget(bloomA)
      renderer.render(extractScene, ortho)

      const spread = opts.low ? 1.0 : 1.16
      blurMat.uniforms.tSrc.value = bloomA.texture
      blurMat.uniforms.dir.value.set(spread / bloomA.width, 0)
      renderer.setRenderTarget(bloomB)
      renderer.render(blurScene, ortho)

      blurMat.uniforms.tSrc.value = bloomB.texture
      blurMat.uniforms.dir.value.set(0, spread / bloomA.height)
      renderer.setRenderTarget(bloomA)
      renderer.render(blurScene, ortho)
    }

    compMat.uniforms.texel.value.set(1 / pw, 1 / ph)
    compMat.uniforms.cameraRange.value.set(targetCam.near,targetCam.far)
    const radius = opts.cavities && pw * ph <= 2304000 ? Math.max(2, vh * .007) : 0
    compMat.uniforms.occlusionStep.value.set(radius / vw, radius / vh)
    compMat.uniforms.bloomStrength.value = bloomVal
    compMat.uniforms.exposure.value = opts.exposure ?? 1.08
    compMat.uniforms.vignette.value = opts.vignette ?? 0.24
    compMat.uniforms.warp.value = opts.warp ?? 0
    compMat.uniforms.hitPulse.value = opts.hitPulse ?? 0
    const shock = compMat.uniforms.shock.value
    shock.w = 0
    if (opts.shockPower > 0 && opts.shockAge >= 0 && opts.shockAge < 1) {
      projectedHit.copy(opts.shockOrigin).project(targetCam)
      const { x, y, z } = projectedHit
      if (Math.abs(x) <= 1 && Math.abs(y) <= 1 && Math.abs(z) <= 1) {
        shock.set(.5 + x * .5, .5 + y * .5, opts.shockAge, opts.shockPower)
        compMat.uniforms.shockTint.value.setHex(opts.shockColor)
      }
    }
    compMat.uniforms.darkness.value = opts.darkness ?? 0
    compMat.uniforms.mirrorFX.value = opts.mirrorFX ?? 0
    compMat.uniforms.timeFX.value = opts.timeFX ?? 0
    compMat.uniforms.clarity.value = opts.skipClarity ? 0 : (opts.clarity ?? (opts.low ? 0.14 : 0.30))

    renderer.setRenderTarget(null)
    renderer.autoClear = false
    renderer.setViewport(vx, vy, vw, vh)
    renderer.setScissor(vx, vy, vw, vh)
    renderer.setScissorTest(true)
    renderer.render(compScene, ortho)
    renderer.setScissorTest(false)
    renderer.autoClear = prevAuto
  }
}
