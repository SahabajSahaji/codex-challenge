import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {FaceLandmarker as F} from './vendor/vision_bundle.mjs'

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const edges=F.FACE_LANDMARKS_TESSELATION.map(e=>e.start)
assert.equal(edges.length%3,0)
for(let i=0;i<edges.length;i+=3){
  for(let j=0;j<3;j++)assert.equal(F.FACE_LANDMARKS_TESSELATION[i+j].end,edges[i+(j+1)%3])
}
const worker=read('track.js')
const mesh=vm.runInNewContext(worker.slice(worker.indexOf('function mesh'),worker.indexOf('onmessage='))+';mesh',{edges:[0,1,2],boundary:new Set([2])})
const pts=[{x:0,y:0,z:0},{x:1,y:0,z:0},{x:0,y:1,z:0}]
assert.equal(mesh(pts)[4],-1)
assert.equal(mesh(pts)[14],0)
pts[1].z=1
assert.ok(mesh(pts)[2]>.7)
const app=read('app.js')
const summarize=vm.runInNewContext(app.slice(app.indexOf('const round'),app.indexOf('function result'))+';summarize')
const rows=Array.from({length:31},(_,id)=>({id,t:id*1000/30,lit:true,ready:id}))
assert.equal(summarize(rows).fps,30)
rows.splice(5,1)
const s=summarize(rows)
assert.equal(s.fps,29)
assert.equal(s.sourceFps,30)
assert.equal(s.missedCallbacks,1)
assert.equal(s.gpuReadyP95,29)
assert.equal(s.litPercent,100)
console.log('Mesh topology, normals, edge fade and frame statistics passed')

const controls=[]
const settings={exposureMode:'continuous'}
const track={
  label:'Owl Lite',
  getCapabilities:()=>({exposureMode:['manual','continuous'],exposureTime:{min:1,max:5000}}),
  getSettings:()=>({...settings}),
  async applyConstraints({advanced:[change]}){controls.push(change);Object.assign(settings,change)}
}
let clock=0,frames=0
const context=vm.createContext({window:{},settings,track,quality:()=>({values:[30],stats:{mean:30}}),draw(){},gl:{},calibrate:()=>1,lift:1,info:{},active:true,report(){},result(){},round:Math.round,
  now:()=>clock,setTimeout(fn,ms){
    clock+=ms
    frames+=ms/1000*(settings.exposureMode==='manual'?30:17)
    fn()
  },
  video:{getVideoPlaybackQuality:()=>({totalVideoFrames:frames})},
  OffscreenCanvas:class{getContext(){return {drawImage(){},getImageData:()=>({data:[]})}}}
})
vm.runInContext('let reader,restore;'+app.slice(app.indexOf('async function diagnose'),app.indexOf('async function run')),context)
await vm.runInContext('diagnose(track)',context)
assert.equal(settings.baseline.fps,17)
assert.equal(settings.trial250.fps,30)
assert.equal(controls.length,2)
await vm.runInContext('restore()',context)
assert.equal(settings.restored,true)
assert.equal(settings.exposureMode,'continuous')
track.label='Other camera'
await vm.runInContext('diagnose(track)',context)
assert.equal(controls.length,3)
console.log('Simulated exposure trial, reset and camera guard passed')

const calibrate=vm.runInNewContext(app.slice(app.indexOf('function calibrate'),app.indexOf('function quality'))+';calibrate',{round:x=>Math.round(x*100)/100})
assert.equal(calibrate([100],80),1)
assert.equal(calibrate([],110),1)
assert.equal(calibrate([0],120),8)
const lift=calibrate([30],105)
const map=x=>x*lift/(1+(lift-1)*x/255)
assert.ok(Math.abs(map(30)-105)<.2)
assert.equal(map(0),0)
assert.ok(Math.abs(map(255)-255)<1e-8)
for(let i=1;i<=255;i++)assert.ok(map(i)>map(i-1))
console.log('Brightness target, bounds, black, white and monotonicity passed')

const measure=vm.runInNewContext(app.slice(app.indexOf('function measure('),app.indexOf('function probe('))+';measure')
const totals={frames:0,pairs:0,steady:0,raw:0,out:0,noise:0,filtered:0,flicker:0,stable:0,edge:0,detail:0}
const first=[80,80,80,80,100,100,150,150]
measure(first,null,totals)
measure([86,82,86,82,100,100,150,150],first,totals)
assert.equal(totals.edge,100)
assert.equal(totals.detail,100)
assert.equal(totals.steady,1)
assert.equal(totals.noise,6)
assert.equal(totals.filtered,2)
assert.equal(totals.flicker,3)
assert.equal(totals.stable,1)
assert.equal(summarize([{t:0,id:0},{t:610,id:1}]).maxGap,610)
console.log('Paired temporal, edge contrast and gap checks passed')
