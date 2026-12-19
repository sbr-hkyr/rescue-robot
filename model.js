// Devastator-inspired proposal model. Coordinates describe the concept, not CAD dimensions.
function createModel(host){
 const T=THREE, renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
 host.append(renderer.domElement)
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-5,5,5,-5,.1,100)
 camera.position.z=40
 const pivot=new T.Group()
 scene.add(pivot)
 const groups=Array.from({length:9},()=>new T.Group())
 groups.forEach(g=>pivot.add(g))
 const [eye,sonar,stop,pi,driver,uno,power,motor,base]=groups
 const silver=0xcbd1dc, black=0x171a20, tyre=0x242528, dark=0x08090c, gold=0xe1ac64,blue=0x0654b3, green=0x077243,red=0xe11216,yellow=0xffbc00
 // A procedural softbox environment gives metal rims and glass moving reflections.
 const studio=document.createElement('canvas');studio.width=512;studio.height=256
 const ctx=studio.getContext('2d')
 ctx.fillStyle='#343944';ctx.fillRect(0,0,512,256)
 for(const [x,y,w,h,c] of [[0,0,512,48,'#b2becf'],[26,38,66,90,'#fff'],[130,88,20,80,'#ffffee'],[225,12,97,73,'#fff'],[330,80,69,67,'#acbdd8'],[455,37,25,134,'#fff'],[0,158,512,12,'#838183']]){
  ctx.fillStyle=c;ctx.fillRect(x,y,w,h)
 }
 const env=new T.CanvasTexture(studio);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
 scene.environment=env
 const materials=new Map(),cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,36),hex=new T.CylinderGeometry(1,1,1,6)
 function mesh(g,geo,c,x,y,z,w,h,d){
  const metal=c===silver||c===gold, gloss=c===0x162958
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,metalness:metal?.87:c===black?.58:.15,roughness:gloss?.1:metal?.26:c===tyre?.84:.42,envMapIntensity:metal?1.6:.82}))
  let m=new T.Mesh(geo,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 function box(g,c,x,y,z,w,h,d){return mesh(g,cube,c,x,y,z,w,h,d)}
 function cyl(g,c,x,y,z,r,h,axis='y',geo=round){
  let m=mesh(g,geo,c,x,y,z,r,h,r)
  if(axis==='x')m.rotation.z=Math.PI/2
  if(axis==='z')m.rotation.x=Math.PI/2
  return m
 }
 function bolt(g,x,y,z,r=.065){
  cyl(g,silver,x,y,z,r,.055,'y',hex);cyl(g,dark,x,y+.029,z,r*.46,.008,'y',hex)
 }
 function cable(g,c,points,r=.023){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  mesh(g,new T.TubeGeometry(curve,30,r,7,false),c,0,0,0,1,1,1)
 }
 function plate(g,x,y,z,w,d,holes=true){
  const s=new T.Shape(),a=w/2,b=d/2,k=.15
  s.moveTo(-a+k,-b)
  for(let [u,v] of [[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]])s.lineTo(u,v)
  s.closePath()
  if(holes)for(let side of [-1,1])for(let i=-4;i<=4;i++){
   let hole=new T.Path();hole.absarc(side*(a-.2),i*(b-.35)/4,.07,0,Math.PI*2,true);s.holes.push(hole)
  }
  const geo=new T.ExtrudeGeometry(s,{depth:.07,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:10})
  mesh(g,geo,black,x,y,z,1,1,1).rotation.x=-Math.PI/2
 }
 // Three road wheels per side, inset hubs, drive shafts and articulated track shoes.
 const sides=[-1,1], tau=Math.PI*2
 for(let s of sides){
  for(let z of [-2.12,0,2.12]){
   const hub=(c,x,r,h)=>cyl(base,c,x*s,0,z,r,h,'x')
   hub(tyre,2.49,.75,.87);hub(black,2.94,.722,.055);hub(silver,2.97,.594,.04)
   hub(0x655947,2.996,.554,.024);hub(gold,3.014,.449,.028);hub(silver,3.035,.389,.048)
   hub(black,3.064,.202,.055);hub(silver,3.11,.165,.14);hub(dark,3.187,.061,.022)
   for(let i=0;i<24;i++){
    let a=tau*i/24
    box(base,tyre,2.96*s,.69*Math.cos(a),z+.69*Math.sin(a),.09,.092,.114).rotation.x=a
    if(i%4===0)cyl(base,black,3.074*s,.31*Math.cos(a),z+.31*Math.sin(a),.045,.03,'x',hex)
   }
   cyl(base,silver,s*1.97,0,z,.18,.59,'x')
   box(base,black,1.91*s,.18,z-.22,.13,.19,.9).rotation.x=.61
  }
  for(let q of sides){
   function shoe(y,z,a){
    const tread=(x,dy,dz,w,h,l,c)=>{box(base,c,s*2.5+x,y+dy*Math.cos(a)-dz*Math.sin(a),z+dy*Math.sin(a)+dz*Math.cos(a),w,h,l).rotation.x=a}
    tread(0,0,0,1.05,.11,.279,black)
    for(let j=-1;j<=1;j++)tread(j*.34,.081,j===0?.042:-.023,.29,.082,.169,tyre)
    tread(0,-.075,0,.12,.08,.12,dark)
    cyl(base,0x505155,3.036*s,y,z,.039,.038,'x',hex)
   }
   for(let i=-7;i<=7;i++)shoe(.83*q,4.24*i/15,q>0?0:Math.PI)
   for(let i=0;i<9;i++){let a=(i+.5)*Math.PI/9;shoe(.83*Math.cos(a),q*(2.12+.83*Math.sin(a)),q*a)}
  }
  box(base,black,s*1.72,.03,0,.09,1.43,5.06)
  for(let z of [-2.28,-1.3,1.3,2.28])bolt(base,1.62*s,.925,z)
  for(let y of [-.45,.02,.48])cyl(base,silver,s*1.59,y,2.578,.068,.05,'z',hex)
  box(base,black,1.46*s,0,2.5,.58,1.37,.12)
  cyl(motor,black,1.09*s,0,-1.98,.344,1.05,'x')
  cyl(motor,silver,1.49*s,0,-1.98,.366,.49,'x')
  cyl(motor,gold,1.88*s,0,-1.98,.112,.36,'x')
  cyl(motor,green,.515*s,0,-1.98,.322,.075,'x')
  cyl(motor,black,.42*s,0,-1.98,.201,.122,'x')
  for(let j=0;j<2;j++)cable(motor,j?red:dark,[[s*.54,.1,-1.95+j*.1],[s*.24,.47,-1.69+j*.1],[s*.75,.41,-1.43+j*.1]])
 }
 plate(base,0,.8,0,4.44,5.31)
 plate(base,0,-.72,0,3.56,5.1,false)
 box(base,black,0,.59,2.51,3.26,.4,.19)
 box(base,black,0,-.544,2.5,3.28,.22,.13)
 for(let i=-2;i<=2;i++)box(base,dark,i*.54,.59,2.613,.385,.088,.016)
 for(let i=0;i<4;i++){
  cyl(power,0x1263d8,0,0,2.19-i*.74,.355,2.28,'x')
  for(let s of sides)cyl(power,silver,s*1.145,0,2.19-i*.74,.252,.05,'x')
 }
 for(let s of sides)box(power,black,1.205*s,0,1.08,.077,.79,2.97)
 box(power,black,0,-.414,1.08,2.5,.065,2.98)
 // Standoffs, headers and surface-mount details.
 function pcb(g,c,x,y,z,w,d,bottom){
  box(g,c,x,y,z,w,.066,d)
  for(let a of sides)for(let b of sides){
   let u=x+a*(w/2-.103),v=z+b*(d/2-.103)
   cyl(g,gold,u,(bottom+y)/2,v,.052,y-bottom)
   bolt(g,u,y+.055,v,.062)
  }
  for(let j=0;j<6;j++)for(let a of sides){
   const u=x+(j-2.5)*w*.09,v=z+a*d*.303
   box(g,silver,u,y+.05,v,.045,.025,.105)
   box(g,0xb5a076,u,y+.069,v,.048,.02,.063)
   box(g,0x9acda4,u,y+.034,v*.98,.012,.003,.18)
  }
 }
 function header(g,x,y,z,n){
  box(g,black,x,y,z,n*.085,.152,.1)
  for(let i=0;i<n;i++){
   let u=x+(i-(n-1)/2)*.085
   box(g,gold,u,y+.099,z,.023,.07,.023)
  }
 }
 pcb(uno,blue,1.255,1.1,1.65,1.51,1.27,.87)
 for(let s of sides)header(uno,1.3,1.21,1.65+s*.518,12)
 box(uno,black,1.22,1.23,1.65,.66,.18,.238)
 for(let i=0;i<10;i++)for(let s of sides)box(uno,silver,.94+i*.064,1.18,1.65+s*.15,.031,.086,.066)
 box(uno,silver,1.91,1.258,1.417,.34,.27,.29)
 box(uno,dark,2.084,1.25,1.417,.02,.16,.22)
 cyl(uno,black,1.902,1.25,1.875,.115,.373,'x')
 box(uno,0x57ff92,.735,1.18,1.54,.083,.065,.044)
 pcb(pi,green,.05,2.24,-.75,2.08,1.55,1.65)
 plate(pi,.05,1.59,-.75,2.24,1.7,false)
 for(let x of [-.88,1])for(let z of [-1.39,-.1])cyl(pi,silver,x,1.24,z,.064,.73)
 header(pi,.04,2.35,-1.357,19)
 box(pi,silver,-.26,2.343,-.755,.544,.142,.54)
 box(pi,black,.281,2.338,-.78,.31,.099,.47)
 for(let i=0;i<3;i++){
  let z=-1.2+i*.45
  box(pi,silver,.925,2.479,z,.459,.433,.405)
  for(let j=0;j<2;j++){
   box(pi,dark,1.16,2.385+j*.19,z,.033,.13,.328)
   box(pi,i===0?blue:black,1.18,2.39+j*.19,z,.01,.045,.28)
  }
 }
 for(let i=0;i<3;i++)box(pi,silver,-.6+i*.36,2.354,.025,.256,.139,.165)
 pcb(driver,red,1.54,1.35,.24,1.147,1.165,.87)
 for(let i=0;i<8;i++)box(driver,black,1.239+i*.083,1.69,.15,.041,.609,.534)
 for(let j=0;j<4;j++){
  box(driver,blue,1.269+j*.175,1.502,.64,.17,.248,.182)
  bolt(driver,1.27+j*.175,1.64,.64,.049)
 }
 for(let j=0;j<2;j++){
  cyl(driver,black,1.97,1.552,.018+j*.32,.106,.348)
  cyl(driver,silver,1.97,1.732,.018+j*.32,.099,.021)
 }
 box(stop,black,1.398,1.272,-1.925,.89,.794,.896)
 for(let x of [1.05,1.745])for(let z of [-2.28,-1.58])bolt(stop,x,1.688,z)
 cyl(stop,yellow,1.398,1.827,-1.925,.355,.314)
 cyl(stop,red,1.398,2.094,-1.925,.22,.274)
 cyl(stop,red,1.398,2.277,-1.925,.37,.156)
 cyl(stop,0xff3436,1.398,2.363,-1.925,.33,.02)
 // Ultrasonic bracket and mesh grilles.
 box(sonar,black,-.415,1.44,2.48,.704,1.137,.098)
 for(let j=0;j<3;j++)for(let i=0;i<2;i++)cyl(sonar,dark,-.585+i*.32,1.07+j*.23,2.535,.063,.02,'z')
 box(sonar,blue,-.415,1.989,2.58,1.94,.875,.088)
 for(let s of sides){
  const x=-.415+s*.464
  cyl(sonar,silver,x,1.99,2.845,.366,.447,'z')
  cyl(sonar,black,x,1.99,3.075,.31,.039,'z')
  cyl(sonar,0x45484b,x,1.99,3.099,.253,.022,'z')
  for(let i=-5;i<=5;i++){
   let l=2*Math.sqrt(.249**2-(i*.044)**2)
   box(sonar,dark,x+.044*i,1.99,3.113,.015,l,.009)
   box(sonar,dark,x,1.99+.044*i,3.114,l,.015,.009)
  }
  for(let q of sides)cyl(sonar,silver,-.415+s*.886,1.99+q*.35,2.66,.056,.087,'z',hex)
 }
 plate(eye,-.505,1.756,1.28,1.722,1.755,false)
 for(let s of sides)for(let q of sides){
  let x=-.505+s*.721,z=1.28+q*.735
  cyl(eye,silver,x,1.31,z,.072,.891);bolt(eye,x,1.854,z)
 }
 cyl(eye,black,-.51,1.96,1.221,.583,.24)
 cyl(eye,black,-.51,2.259,1.221,.293,.56)
 cyl(eye,silver,-.51,2.467,1.221,.314,.068)
 box(eye,black,-.51,2.99,1.21,1.192,.923,.726)
 for(let s of sides)for(let q of sides)cyl(eye,silver,-.51+s*.487,2.99+q*.366,1.59,.041,.05,'z',hex)
 for(let [r,z,l,c] of [[.44,1.64,.21,black],[.364,1.813,.29,dark],[.39,1.969,.066,black],[.349,2.007,.029,silver],[.327,2.038,.052,dark],[.25,2.071,.038,0x162958],[.156,2.095,.031,dark],[.101,2.117,.021,0x173776]])cyl(eye,c,-.51,2.99,z,r,l,'z')
 cyl(eye,0xc3edff,-.579,3.06,2.132,.032,.009,'z')
 for(let i=0;i<3;i++){
  let c=[red,black,yellow][i],d=i*.063
  cable(eye,c,[[-.46+d,2.91,.88],[.046+d,2.678,.621],[.129+d,2.11,.862],[.095+d,1.843,1.18]])
  cable(uno,c,[[.81+d,1.31,1.15],[.512+d,1.41,.745],[.532+d,1.07,.248],[.85+d,1.02,-.15]])
  cable(driver,c,[[1.95,1.53,.19+d],[2.23,1.348,.44+d],[2.17,1.03,.13+d],[1.831,.97,-.399+d]])
  cable(stop,c,[[1.22+d,1.338,-1.519],[1.47+d,1.205,-1.159],[1.235+d,.966,-.666]])
 }
 // Batch repeated fasteners and track links by geometry and finish.
 for(let g of groups){
  let batches=new Map()
  for(let m of g.children){
   let key=m.geometry.id+'/'+m.material.id
   if(!batches.has(key))batches.set(key,[])
   batches.get(key).push(m)
  }
  for(let list of batches.values()){
   if(list.length<2)continue
   let inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
   list.forEach((m,i)=>{m.updateMatrix();inst.setMatrixAt(i,m.matrix);g.remove(m)})
   g.add(inst)
  }
 }
 scene.add(new T.HemisphereLight(0xfffafa,0xa5afbf,.92))
 for(const [x,y,z,c,k] of [[4,8,6,0xfff6e7,2.2],[-6,5,-4,0xbedaff,3],[3,1,-4,0xffffff,1.3]]){
  let light=new T.DirectionalLight(c,k);light.position.set(x,y,z);scene.add(light)
 }
 const start=groups.map(g=>new T.Box3().setFromObject(g).getCenter(new T.Vector3()))
 const pitch=.36,yaw=-.71
 const basis=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0)).invert()
 // Final projected layout. Keep each module attached to its own wiring.
 const slots=[[0,8.25,1],[-3.62,5.85,2],[3.67,5.94,-1],[0,5,-2],[3.64,3.52,1],[-3.7,3.32,2],[0,2.72,3],[0,1.04,-2],[0,-2.06,0]]
 const paths=slots.map((p,i)=>new T.Vector3(...p).applyQuaternion(basis).sub(start[i]))
 const localBounds=groups.map(g=>new T.Box3().setFromObject(g))
 const bounds=new T.Box3(),box3=new T.Box3(),center=new T.Vector3(),size=new T.Vector3()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const finder=document.createElement('div')
 finder.className='finder'
 host.append(finder)
 let frame=0,last=0,goal=0,at=0,drag=null,rx=0,ry=0,focus=0,zoom=0,active=-1
 const clamp=x=>Math.min(1,Math.max(0,x))
 function ease(t){t=clamp(t);return t*t*(3-2*t)}
 function draw(now){
  frame=0
  let dt=Math.min(48,now-last);last=now
  let f=reduced.matches?1:1-Math.exp(-dt/65)
  at+=(goal-at)*f
  if(Math.abs(goal-at)<.001)at=goal
  zoom+=(focus-zoom)*f
  if(Math.abs(zoom-focus)<.001)zoom=focus
  pivot.rotation.set(pitch+rx+.055*Math.sin(Math.PI*at/9),yaw+ry,0)
  bounds.makeEmpty()
  groups.forEach((g,i)=>{
   let t=ease(at-i)
   // Keep unselected components rigidly attached to the descending deck.
   g.position.copy(paths[8]).multiplyScalar(.55*ease(at/8))
   if(i===6||i===7){
    // Slide the under-deck modules clear before lifting them.
    g.position.lerp(paths[i],ease((t-.32)/.68))
    g.position.z+=(i===6?4.2:-2.3)*ease(t/.32)*(1-ease((t-.55)/.45))
   }else g.position.lerp(paths[i],t)
   g.visible=zoom<.998||active===i
  })
  pivot.updateMatrixWorld(true)
  for(let i=0;i<groups.length;i++){
   box3.copy(localBounds[i]).applyMatrix4(groups[i].matrixWorld)
   bounds.union(box3)
  }
  if(active>=0&&zoom>0){
   box3.copy(localBounds[active]).applyMatrix4(groups[active].matrixWorld)
   bounds.min.lerp(box3.min,zoom);bounds.max.lerp(box3.max,zoom)
  }
  bounds.getCenter(center);bounds.getSize(size)
  camera.position.x=center.x;camera.position.y=center.y
  const r=host.clientWidth/Math.max(1,host.clientHeight)
  const h=Math.max(size.y/.74,size.x/(.93*r))
  camera.left=-h*r/2;camera.right=h*r/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  const index=Math.min(8,Math.floor(at+.62)-1)
  finder.hidden=index<0||zoom>.02
  if(!finder.hidden){
   box3.copy(localBounds[index]).applyMatrix4(groups[index].matrixWorld)
   const px=host.clientHeight/h
   Object.assign(finder.style,{
    width:((box3.max.x-box3.min.x)*px+10)+'px',
    height:((box3.max.y-box3.min.y)*px+10)+'px',
    transform:'translate('+((box3.min.x-camera.left-center.x)*px-5)+'px,'+((camera.top+center.y-box3.max.y)*px-5)+'px)'
   })
  }
  if(at!==goal||zoom!==focus)request()
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 new ResizeObserver(()=>{renderer.setSize(host.clientWidth,host.clientHeight);request()}).observe(host)
 host.onpointerdown=e=>{host.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,ry,rx]}
 host.onpointermove=e=>{if(drag){ry=drag[2]+(e.clientX-drag[0])*.01;rx=drag[3]+(e.clientY-drag[1])*.01;request()}}
 host.onlostpointercapture=()=>drag=null
 return {
  seek(n){if(goal!==n){goal=n;focus=0;request()}},
  inspect(n){active=n-1;focus=n?1:0;request()},
  reset(){rx=ry=focus=0;request()}
 }
}

