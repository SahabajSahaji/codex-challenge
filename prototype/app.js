const $=id=>document.getElementById(id), video=document.querySelector('video')
const info=$('info'), now=()=>performance.now()
let worker, stream, active=false, timer, callback, vertices, stamp, busy=false, indices
const report=data=>fetch('/stats',{method:'POST',body:JSON.stringify(data)})
let restore, reader, incoming=0
async function stop(){
  active=false
  clearTimeout(timer)
  video.cancelVideoFrameCallback(callback)
  reader?.cancel()
  if(restore){
    const reset=restore
    restore=null
    await reset()
  }
  stream?.getTracks().forEach(t=>t.stop())
  video.srcObject=null
  const context=document.querySelector('canvas').getContext('webgl2')
  context?.clear(context.COLOR_BUFFER_BIT)
  worker?.terminate()
  $('start').disabled=false
  $('start').textContent='Reload'
  $('start').onclick=()=>location.replace('/')
}
function fail(e){
  stop()
  info.textContent=String(e)
  report({error:String(e).slice(0,300)})
}
window.onerror=msg=>fail(msg)
window.onunhandledrejection=e=>fail(e.reason)
$('stop').onclick=()=>{stop();info.textContent='Stopped. Reload to run again.'}
onpagehide=stop
const gl=document.querySelector('canvas').getContext('webgl2',{alpha:true,antialias:false})
if(!gl)throw Error('WebGL 2 unavailable')
const program=gl.createProgram()
function shader(type,src){
  const s=gl.createShader(type)
  gl.shaderSource(s,'#version 300 es\n'+src)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
}
shader(gl.VERTEX_SHADER,`
layout(location=0) in vec2 point;
layout(location=1) in vec3 normal;
uniform float angle;
out vec2 uv;
out float light;
void main(){
  uv=point;
  gl_Position=vec4(point.x*2.-1.,1.-point.y*2.,0.,1.);
  light=max(0.,dot(normal,normalize(vec3(-angle,-.32,-.58))));
}`)
shader(gl.FRAGMENT_SHADER,`
precision highp float;
uniform sampler2D frame;
uniform sampler2D history;
uniform sampler2D outputFrame;
uniform int pass;
const vec3 luma=vec3(.2126,.7152,.0722);
uniform float gain;
uniform float lift;
uniform float smoothing;
in vec2 uv;
in float light;
out vec4 color;
void main(){
  vec2 flipped=vec2(uv.x,1.-uv.y);
  if(pass==3){
    // Native horizontal pairs on a 160 x 90 sampling grid.
    ivec2 a=ivec2(gl_FragCoord.xy*12.);
    ivec2 b=ivec2(a.x,1079-a.y);
    ivec2 dx=ivec2(1,0);
    color=vec4(dot(texelFetch(frame,a,0).rgb,luma),
               dot(texelFetch(outputFrame,b,0).rgb,luma),
               dot(texelFetch(frame,a+dx,0).rgb,luma),
               dot(texelFetch(outputFrame,b+dx,0).rgb,luma));
    return;
  }
  vec3 c=texture(frame,uv).rgb;
  if(pass==1){
    vec3 old=texture(history,flipped).rgb;
    vec3 delta=abs(c-old);
    float change=max(delta.r,max(delta.g,delta.b));
    float still=1.-smoothstep(.032,.105,change);
    c=mix(c,old,.66*still);
  }
  if(pass==2)c=texture(history,flipped).rgb;
  if(lift>1.){
    // Reduce small fluctuations in dark areas without averaging across strong edges.
    vec2 stepUV=1./vec2(textureSize(frame,0));
    vec3 sum=c;
    float weights=1.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      if(i==0 && j==0)continue;
      vec3 p=texture(frame,uv+vec2(i,j)*stepUV).rgb;
      vec3 d=p-c;
      float w=max(0.,1.-dot(d,d)*290.);
      sum+=w*p;
      weights+=w;
    }
    c=mix(c,sum/weights,smoothing*(1.-smoothstep(.08,.35,c.g)));
    c=c*lift/(1.+(lift-1.)*c);
  }
  color=vec4(c+gain*light*c*(1.-c)*vec3(1.,.94,.85),1.);
}`)
gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
gl.useProgram(program)
const angle=gl.getUniformLocation(program,'angle'),gain=gl.getUniformLocation(program,'gain')
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
const liftUniform=gl.getUniformLocation(program,'lift')
const smoothUniform=gl.getUniformLocation(program,'smoothing')
let lift=1
for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i+2,gl.FLOAT,false,20,i*8)}
const quad=new Float32Array([0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1,1,0,0,0])
const pass=gl.getUniformLocation(program,'pass')
function allocate(unit,w,h){
  gl.activeTexture(gl.TEXTURE0+unit)
  const tex=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  gl.activeTexture(gl.TEXTURE0)
  return tex
}
allocate(1,1920,1080)
allocate(2,1920,1080)
gl.uniform1i(gl.getUniformLocation(program,'history'),1)
gl.uniform1i(gl.getUniformLocation(program,'outputFrame'),2)
const target=gl.createFramebuffer()
gl.bindFramebuffer(gl.FRAMEBUFFER,target)
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,allocate(3,160,90),0)
gl.bindFramebuffer(gl.FRAMEBUFFER,null)
function copyFrame(unit){
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,1920,1080)
  gl.activeTexture(gl.TEXTURE0)
  const error=gl.getError()
  if(error)throw Error('Frame copy '+unit+' failed: '+error)
}
let historyReady=false
const pixels=new Uint8Array(160*90*4)
const metrics={frames:0,pairs:0,steady:0,raw:0,out:0,noise:0,filtered:0,flicker:0,stable:0,edge:0,detail:0}
let prior
function measure(p,prev,m){
  let raw=0,out=0
  for(let i=0;i<p.length;i+=4){
    raw+=p[i];out+=p[i+1]
    const edge=Math.abs(p[i]-p[i+2])
    if(edge>=20){
      m.edge+=edge
      m.detail+=Math.abs(p[i+1]-p[i+3])
    }
    if(!prev)continue
    const change=Math.abs(p[i]-prev[i])
    if(edge<=4 && change<=12 && Math.abs(prev[i]-prev[i+2])<=4){
      m.noise+=change
      m.filtered+=Math.abs(p[i+1]-prev[i+1])
      m.steady++
    }
  }
  raw/=p.length/4;out/=p.length/4
  if(prev){
    m.flicker+=Math.abs(raw-m.lastRaw)
    m.stable+=Math.abs(out-m.lastOut)
    m.pairs++
  }
  m.frames++;m.raw+=raw;m.out+=out;m.lastRaw=raw;m.lastOut=out
}
function probe(continuous){
  copyFrame(2)
  gl.bindFramebuffer(gl.FRAMEBUFFER,target)
  gl.viewport(0,0,160,90)
  gl.uniform1i(pass,3)
  gl.bufferData(gl.ARRAY_BUFFER,quad,gl.STREAM_DRAW)
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  gl.readPixels(0,0,160,90,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.viewport(0,0,1920,1080)
  measure(pixels,continuous?prior:null,metrics)
  prior??=new Uint8Array(pixels.length)
  prior.set(pixels)
}
function draw(lit,reuse=false){
  const auto=settings.auto && !$('raw').checked
  gl.uniform1i(pass,auto && historyReady?1:0)
  if(!reuse)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video)
  gl.uniform1f(smoothUniform,settings.smoothing??.65)
  gl.uniform1f(angle,+$('angle').value)
  gl.uniform1f(liftUniform,$('raw').checked?1:lift)
  gl.uniform1f(gain,$('gain').value/100)
  gl.bufferData(gl.ARRAY_BUFFER,quad,gl.STREAM_DRAW)
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  if(auto)copyFrame(1)
  historyReady=auto
  if(lit){
    if(auto)gl.uniform1i(pass,2)
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW)
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  }
}
let start,previous,settings
const samples=[[],[]]
const round=x=>Math.round(x*100)/100
function summarize(rows){
  if(rows.length<2)return null
  const a=rows[0],b=rows.at(-1),dt=(b.t-a.t)/1000
  function p95(key){
    const values=rows.map(r=>r[key]).filter(Number.isFinite).sort((x,y)=>x-y)
    return values.length?round(values[Math.ceil(values.length*.95)-1]):null
  }
  return {seconds:round(dt),fps:round((rows.length-1)/dt),sourceFps:round((b.id-a.id)/dt),
    inputFps:b.input?round((b.input-a.input)/dt):null,
    missedCallbacks:b.id-a.id+1-rows.length,litPercent:round(100*rows.filter(r=>r.lit).length/rows.length),
    maxGap:round(Math.max(...rows.slice(1).map((r,i)=>r.t-rows[i].t))),
    gapP95:p95('gap'),meshAgeP95:p95('age'),gpuReadyP95:p95('ready'),gpuSamples:rows.filter(r=>r.ready!=null).length}
}
function result(state){
  const m=metrics
  if(m.frames)settings.paired={frames:m.frames,mean:[round(m.raw/m.frames),round(m.out/m.frames)],
    flatChange:[round(m.noise/m.steady),round(m.filtered/m.steady)],
    meanChange:[round(m.flicker/m.pairs),round(m.stable/m.pairs)],
    edgePercent:round(100*m.detail/m.edge)}
  return {state,settings,original:summarize(samples[0]),lighting:summarize(samples[1]),glError:gl.getError()}
}
async function finish(){
  if(!active)return
  const data=result('complete')
  if(!data.lighting || data.lighting.seconds<60 || data.lighting.maxGap>500)data.state='partial'
  await stop()
  report(data)
  info.textContent='Camera stopped. '+JSON.stringify(data,null,2)
  if(settings.restored===false){
    $('start').textContent='Restore auto exposure'
    $('start').onclick=resetExposure
  }
}
let lastUpdate=-1000, lastTrack=-1000
function render(t,m){
  if(!active)return
  if(!start){start=t;clearTimeout(timer);timer=setTimeout(finish,79000)}
  const elapsed=t-start, phase=elapsed<3000?-1:elapsed<13000?0:1
  if(t-previous>200)historyReady=false
  if(phase!==0 && !busy && t-lastTrack>=45){
    busy=true;lastTrack=t
    createImageBitmap(video,{resizeWidth:512,resizeHeight:288,resizeQuality:'low'}).then(frame=>{
      if(active)worker.postMessage({frame,t},[frame]);else frame.close()
    })
  }
  const lit=!!(phase===1 && vertices && t-stamp<200 && !$('raw').checked && +$('gain').value)
  const row={t,id:m.presentedFrames,input:incoming,lit,gap:t-previous,age:lit?t-stamp:null}
  previous=t
  draw(lit)
  if(settings.auto && phase===1)probe(row.gap<200)
  if(!settings.auto && lit && elapsed>16000 && !settings.litSample)settings.litSample=quality(gl.canvas).stats
  if(phase>=0){
    samples[phase].push(row)
    if(phase===1 && t-samples[1][0].t>=60000)return finish()
    // Nonblocking fence measures time until GPU completion is observed, excluding display.
    const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush()
    setTimeout(function check(){
      if(!active)return gl.deleteSync(fence)
      const status=gl.clientWaitSync(fence,0,0)
      if(status===gl.TIMEOUT_EXPIRED && now()-t<500)return setTimeout(check,2)
      if(status===gl.CONDITION_SATISFIED||status===gl.ALREADY_SIGNALED)row.ready=now()-t
      gl.deleteSync(fence)
    },1)
  }
  if(t-lastUpdate>1000){
    lastUpdate=t
    const state=phase<0?'Warm-up':phase===0?'Unlit':lit?'Lighting':'No lighting — check face and controls'
    info.textContent=state+' · '+Math.ceil((73000-elapsed)/1000)+' s remaining · '+(summarize(samples[phase]||[])?.fps||'…')+' fps'
    report(result(state))
  }
  callback=video.requestVideoFrameCallback(render)
}
function calibrate(values,target){
  if(!values.length || !Number.isFinite(target))return 1
  let low=1,high=8
  for(let n=0;n<12;n++){
    const k=(low+high)/2
    const mean=values.reduce((a,v)=>a+v*k/(1+(k-1)*v/255),0)/values.length
    if(mean<target)low=k
    else high=k
  }
  return round(low)
}
// Sample a grid at native resolution. Retain only aggregate metrics.
function quality(source){
  const ctx=new OffscreenCanvas(1920,1080).getContext('2d',{willReadFrequently:true})
  ctx.drawImage(source,0,0)
  const p=ctx.getImageData(0,0,1920,1080).data
  const values=[]
  let clipped=0,edge=0
  const residual=[]
  for(let y=4;y<1076;y+=6)for(let x=4;x<1916;x+=6){
    const i=(1920*y+x)*4
    const v=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]
    values.push(v)
    if(Math.max(p[i],p[i+1],p[i+2])>=254)clipped++
    const dx=Math.abs(p[i+1]-p[i+5]),dy=Math.abs(p[i+1]-p[i+7681])
    if(dx+dy>16)edge++
    residual.push(Math.abs(4*p[i+1]-p[i-3]-p[i+5]-p[i-7679]-p[i+7681]))
  }
  residual.sort((a,b)=>a-b)
  const n=values.length
  return {values,stats:{mean:round(values.reduce((a,b)=>a+b,0)/n),clip:round(100*clipped/n),
    edges:round(100*edge/n),residual:residual[Math.floor(n/2)]}}
}
async function diagnose(track){
  const cap=track.getCapabilities(), old=track.getSettings()
  const range=cap.exposureTime
  Object.assign(settings,{owl:/owl lite/i.test(track.label),modes:cap.exposureMode,
    range,initial:old.exposureMode,time:old.exposureTime})
  if(window.MediaStreamTrackProcessor){
    reader=new MediaStreamTrackProcessor({track}).readable.getReader()
    ;(async()=>{while(active){
      const {value,done}=await reader.read()
      if(done)break
      incoming++
      value.close()
    }})()
  }
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  async function sample(key){
    info.textContent='Testing camera input · '+key
    report(result(key))
    await pause(1600)
    if(!active)return
    const count=()=>reader?incoming:video.getVideoPlaybackQuality().totalVideoFrames
    const n=count(), begin=now()
    await pause(4000)
    if(!active)return
    const {exposureMode,exposureTime}=track.getSettings()
    const fps=round((count()-n)*1000/(now()-begin))
    const {values,stats}=quality(video)
    settings[key]={fps,...stats,exposureMode,exposureTime}
    if(key!=='baseline' && exposureMode==='manual'){
      lift=settings.lift=calibrate(values,settings.baseline.mean)
      // Compare smoothing on the same texture. Prefer the lightest pass
      // whose high-frequency residual stays within the baseline.
      settings.smoothing=.65
      draw(false)
      settings.strong=quality(gl.canvas).stats
      for(const amount of [.25,.45,.65]){
        settings.smoothing=amount
        draw(false,true)
        settings.corrected=quality(gl.canvas).stats
        if(amount===.25)settings.gentle=settings.corrected
        if(settings.corrected.residual<=settings.baseline.residual)break
      }
    }
    report(result(key))
  }
  await sample('baseline')
  if(!active || settings.baseline.fps>=29 || !settings.owl || !range ||
    !cap.exposureMode?.includes('manual') || old.exposureMode!=='continuous')return
  const apply=opts=>track.applyConstraints({advanced:[opts]})
  restore=async()=>{
    try{
      await apply({exposureMode:old.exposureMode})
      settings.restored=track.getSettings().exposureMode===old.exposureMode
    }catch{settings.restored=false}
  }
  try{
    await apply({exposureMode:'manual'})
    for(const time of [250,125]){
      if(!active)break
      await apply({exposureTime:Math.min(range.max,Math.max(range.min,time))})
      await sample('trial'+time)
      if(!active || settings['trial'+time].fps>=29)break
    }
  }catch(e){settings.controlError=e.name}
}
async function run(){
  $('start').disabled=true
  $('diagnose').disabled=true
  active=true
  info.textContent='Loading local face model…'
  report({state:'loading'})
  worker=new Worker('/track.js')
  worker.onerror=e=>fail(e.message)
  worker.onmessage=async({data})=>{
    if(data.error)return fail(data.error)
    if(!data.ready){
      busy=false
      if(settings.auto && vertices && data.t-stamp<150){
        if(!data.vertices)return
        // Damp small normal fluctuations while keeping positions current.
        for(let i=0;i<data.vertices.length;i+=5){
          const v=data.vertices
          if(Math.hypot(v[i]-vertices[i],v[i+1]-vertices[i+1])<.012)
            for(let j=i+2;j<i+5;j++)v[j]=.55*v[j]+.45*vertices[j]
        }
      }
      vertices=data.vertices;stamp=data.t;return
    }
    indices=data.indices
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
    info.textContent='Allow camera access for this local test.'
    report({state:'waiting for camera'})
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{
      width:{exact:1920},height:{exact:1080},...($('diagnose').checked?{frameRate:{exact:30}}:{}),resizeMode:{exact:'none'}}})
    if(!active)return stop()
    const track=stream.getVideoTracks()[0]
    const auto=!$('diagnose').checked
    if(auto && track.getSettings().exposureMode==='manual' && track.getCapabilities().exposureMode?.includes('continuous'))
      await track.applyConstraints({advanced:[{exposureMode:'continuous'}]})
    const {width,height,frameRate,exposureMode}=track.getSettings()
    settings={width,height,frameRate,auto,exposureMode,owl:/owl lite/i.test(track.label)}
    video.srcObject=stream
    await video.play()
    timer=setTimeout(()=>fail('No preview frames. Keep the test window visible.'),60000)
    if($('diagnose').checked){
      await diagnose(stream.getVideoTracks()[0])
      if(!active)return
    }
    callback=video.requestVideoFrameCallback(render)
  }
}
$('start').onclick=run
if(location.search==='?selftest'){
  settings={auto:true}
  const data=new Uint8Array(1920*1080*4)
  for(let i=0;i<data.length;i+=4){
    const x=i/4%1920
    data.fill(x%2?150:100,i,i+3)
  }
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1920,1080,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
  draw(false,true)
  draw(false,true)
  probe(false)
  info.textContent=JSON.stringify(result('synthetic'))
  report(result('synthetic'))
  $('start').disabled=true
}
$('diagnose').checked=location.search==='?diagnose'
if(['?run','?diagnose'].includes(location.search))run()

async function resetExposure(){
  $('start').disabled=true
  const s=await navigator.mediaDevices.getUserMedia({video:{width:{exact:1920},height:{exact:1080},frameRate:{exact:30}}})
  try{
    const track=s.getVideoTracks()[0]
    if(!/owl lite/i.test(track.label))throw Error('Unexpected camera')
    const before=track.getSettings().exposureMode
    if(before==='manual')await track.applyConstraints({advanced:[{exposureMode:'continuous'}]})
    await new Promise(resolve=>setTimeout(resolve,600))
    const after=track.getSettings().exposureMode
    info.textContent='Exposure: '+after+'. Camera stopped.'
    await report({state:'reset',before,after})
  }finally{s.getTracks().forEach(t=>t.stop())}
}
