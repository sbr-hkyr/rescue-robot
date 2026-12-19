// Dimensions and placement are illustrative, in arbitrary model units.
function createModel(host){
 const T=THREE, renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 host.append(renderer.domElement)
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-5,5,5,-5,.1,100)
 camera.position.z=40
 const pivot=new T.Group(), body=new T.Group()
 scene.add(pivot);pivot.add(body)
 const groups=Array.from({length:6},()=>new T.Group())
 groups.forEach(g=>body.add(g))
 const [base,power,uno,pi,sonar,eye]=groups
 const steel=0xb7c4cb, black=0x15191e, rubber=0x272b30, gold=0xffb844,orange=0xff5222,blue=0x0083ac, green=0x008859
 const materials=new Map(),cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,32)
 function mesh(g,geo,c,x,y,z,w,h,d){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,metalness:c===steel?.62:.17,roughness:.5}))
  let m=new T.Mesh(geo,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 function box(g,c,x,y,z,w,h,d){return mesh(g,cube,c,x,y,z,w,h,d)}
 function cyl(g,c,x,y,z,r,h,axis='y'){
  let m=mesh(g,round,c,x,y,z,r,h,r)
  if(axis==='x')m.rotation.z=Math.PI/2
  if(axis==='z')m.rotation.x=Math.PI/2
  return m
 }
 // Twin tracks, road wheels, axle caps and chassis spacers.
 for(let s of [-1,1]){
  box(base,rubber,2.22*s,0,0,.91,1.55,4.8)
  for(let z of [-2.4,0,2.4]){
   cyl(base,rubber,2.22*s,0,z,.79,.94,'x')
   cyl(base,black,2.7*s,0,z,.71,.08,'x')
   cyl(base,steel,2.75*s,0,z,.58,.09,'x')
   cyl(base,black,2.81*s,0,z,.37,.06,'x')
   cyl(base,gold,2.86*s,0,z,.16,.08,'x')
   for(let n=0;n<8;n++)cyl(base,black,2.81*s,.48*Math.sin(n*Math.PI/4),z+.48*Math.cos(n*Math.PI/4),.055,.04,'x')
  }
  for(let q of [-1,1]){
   for(let i=-8;i<=8;i++)box(base,black,s*2.22,q*.8,i*.289,1.04,.12,.2)
   for(let i=-4;i<=4;i++){
    let a=i*Math.PI/9
    box(base,black,2.22*s,.8*Math.sin(a),q*(2.4+.8*Math.cos(a)),1.04,.2,.12).rotation.x=-q*a
   }
   cyl(base,gold,1.45*s,1.05,q*2.28,.08,1.4)
   cyl(base,steel,1.45*s,1.84,q*2.28,.115,.08)
   box(base,orange,1.67*s,.28,q*2.5,.16,.36,.68)
   cyl(base,steel,s*1.27,0,2.2*q,.34,.78,'x')
  }
 }
 box(base,black,0,.3,0,3.48,.25,5.65)
 box(base,0x37434a,0,1.72,0,3.44,.17,5.4)
 box(base,orange,0,1.72,2.712,3.4,.1,.04)
 for(let i=-3;i<=3;i++)box(base,black,i*.4,1.815,2.3,.19,.02,.46)
 box(power,black,0,.59,0,2.68,.18,3.52)
 for(let i=-1.5;i<=1.5;i++){
  cyl(power,0x227ac6,i*.64,1,0,.305,3.25,'z')
  cyl(power,steel,i*.64,1,1.65,.21,.07,'z')
 }
 for(let z of [-1,1])box(power,rubber,0,1.3,z,2.66,.09,.25)
 function board(g,z,color){
  box(g,color,0,1.99,z,2.55,.11,1.72)
  for(let s of [-1,1]){
   for(let q of [-1,1])cyl(g,gold,s*1.13,1.98,z+q*.7,.085,.25)
   box(g,black,0,2.12,z+s*.69,1.85,.15,.13)
   for(let i=-7;i<=7;i++)box(g,gold,i*.12,2.23,z+s*.69,.045,.15,.05)
  }
  for(let i=0;i<6;i++)box(g,steel,-.76+i*.2,2.07,z+.45,.12,.055,.065)
 }
 board(uno,1.03,blue);board(pi,-1.05,green)
 box(uno,black,0,2.13,1,1.18,.18,.37)
 for(let i=-6;i<=6;i++)for(let s of [-1,1])box(uno,steel,i*.09,2.1,1+s*.22,.04,.11,.1)
 box(uno,steel,-1.08,2.22,1.25,.53,.35,.42)
 cyl(uno,black,-1.07,2.19,.75,.16,.5,'x')
 box(pi,steel,-.34,2.15,-1.1,.77,.2,.64)
 for(let i=-3;i<=3;i++)box(pi,steel,-.34+i*.1,2.31,-1.1,.045,.19,.63)
 for(let i=-1;i<=1;i++){box(pi,steel,1.12,2.25,-1.05+i*.54,.55,.43,.45);box(pi,black,1.404,2.25,-1.05+i*.54,.025,.29,.34)}
 box(pi,black,.35,2.1,-1.1,.4,.1,.63)
 box(sonar,blue,0,1.05,2.82,2.13,1,.11)
 for(let s of [-1,1]){
  cyl(sonar,steel,.57*s,1.05,3.13,.4,.55,'z')
  cyl(sonar,black,.57*s,1.05,3.42,.335,.051,'z')
  cyl(sonar,rubber,.57*s,1.05,3.45,.266,.03,'z')
  for(let q of [-1,1])cyl(sonar,gold,.96*s,1.05+q*.4,2.89,.049,.07,'z')
 }
 cyl(eye,black,0,2.45,2.12,.115,1.28)
 cyl(eye,orange,0,2.8,2.12,.19,.22)
 box(eye,black,0,3.29,2.1,1.69,.89,.71)
 for(let i=-1;i<=1;i+=2)cyl(eye,steel,.67*i,3.29,2.47,.066,.05,'z')
 cyl(eye,rubber,0,3.29,2.57,.4,.37,'z')
 cyl(eye,orange,0,3.29,2.76,.343,.06,'z')
 cyl(eye,black,0,3.29,2.81,.297,.07,'z')
 cyl(eye,0x1a5071,0,3.29,2.86,.209,.05,'z')
 cyl(eye,0xb2efff,-.07,3.36,2.9,.05,.015,'z')
 scene.add(new T.HemisphereLight(0xffffff,0xb4c7d1,1.9))
 for(const [x,y,z,c] of [[5,9,6,0xffffff],[-5,4,-4,0x9edefc]]){
  let light=new T.DirectionalLight(c,2.4);light.position.set(x,y,z);scene.add(light)
 }
 const offsets=[[0,-2.4,0],[0,.1,0],[-2,1.1,0],[2,2,0],[0,1,2],[-2,4.1,0]]
 let yaw=.72,pitch=.38,down=null,frame=0,index=0,spread=false
 const target=new T.Vector3(),size=new T.Vector3(),bounds=new T.Box3(),dest=new T.Vector3()
 function draw(){
  frame=0
  const amount=matchMedia('(prefers-reduced-motion:reduce)').matches?1:.16
  let dirty=false
  groups.forEach((g,i)=>{
   dest.fromArray(spread?offsets[i]:[0,0,0])
   g.position.lerp(dest,amount)
   if(g.position.distanceTo(dest)>.001)dirty=true
  })
  pivot.rotation.set(pitch,yaw,0,'XYZ')
  pivot.updateMatrixWorld(true)
  bounds.makeEmpty()
  groups.forEach(g=>{if(g.visible)bounds.expandByObject(g)})
  bounds.getCenter(target);bounds.getSize(size)
  camera.position.x=target.x;camera.position.y=target.y
  const r=host.clientWidth/host.clientHeight
  const h=Math.max(size.y/.66,size.x/(.88*r))
  camera.left=-h*r/2;camera.right=h*r/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  if(dirty)request()
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 new ResizeObserver(()=>{renderer.setSize(host.clientWidth,host.clientHeight);request()}).observe(host)
 host.onpointerdown=e=>{host.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,yaw,pitch]}
 host.onpointermove=e=>{if(down){yaw=down[2]+(e.clientX-down[0])*.012;pitch=down[3]+(e.clientY-down[1])*.012;request()}}
 host.onlostpointercapture=()=>down=null
 return (n,expanded=false)=>{
  index=n;spread=expanded
  groups.forEach((g,i)=>g.visible=!index||i===index-1)
  yaw=[.72,.72,.42,-.37,-.54,.34,.46][n];pitch=[.38,.45,.66,1.03,.94,.24,.25][n]
  request()
 }
}

