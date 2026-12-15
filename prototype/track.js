let detector, edges, boundary
async function init(){
  const {FaceLandmarker:F,FilesetResolver}=await import('/vendor/vision_bundle.mjs')
  detector=await F.createFromOptions(await FilesetResolver.forVisionTasks('/vendor'),{
    baseOptions:{modelAssetPath:'/vendor/face.task'},runningMode:'VIDEO',numFaces:1
  })
  edges=F.FACE_LANDMARKS_TESSELATION.map(e=>e.start)
  boundary=new Set(F.FACE_LANDMARKS_FACE_OVAL.flatMap(e=>[e.start,e.end]))
  postMessage({ready:true,indices:new Uint16Array(edges)})
}
function mesh(points){
  const data=new Float32Array(points.length*5)
  points.forEach(({x,y},i)=>{data[i*5]=x;data[i*5+1]=y})
  // Area-weighted normals. Camera coordinates have +z pointing away.
  for(let i=0;i<edges.length;i+=3){
    const ids=edges.slice(i,i+3), [a,b,c]=ids.map(j=>points[j])
    const x=b.x-a.x,y=(b.y-a.y)*9/16,z=b.z-a.z
    const u=c.x-a.x,v=(c.y-a.y)*9/16,w=c.z-a.z
    const sign=x*v-y*u>0?-1:1
    for(const j of ids){
      const k=j*5
      data[k+2]+=sign*(y*w-z*v)
      data[k+3]+=sign*(z*u-x*w)
      data[k+4]+=sign*(x*v-y*u)
    }
  }
  points.forEach((_,j)=>{
    const k=j*5+2, len=Math.hypot(data[k],data[k+1],data[k+2])||1
    for(let n=k;n<k+3;n++)data[n]=boundary.has(j)?0:data[n]/len
  })
  return data
}
onmessage=({data:{frame,t}})=>{
  try{
    const face=detector.detectForVideo(frame,t).faceLandmarks[0]
    postMessage({t,vertices:face?mesh(face):null})
  }catch(e){postMessage({error:String(e)})}finally{frame.close()}
}
init().catch(e=>postMessage({error:String(e)}))
