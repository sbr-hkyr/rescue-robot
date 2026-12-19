const $=s=>document.querySelector(s), sections=[...document.querySelectorAll('section')]
const parts=[
 ['Assembly','Inside the robot','Scroll to lift each module off the Devastator chassis. Drag to rotate the assembly, or select a part below for a closer look. Concept model, not to scale.'],
 ['Camera','RGB camera','The camera captures visible-light images. We’ll test how lighting and posture affect the onboard person detector.'],
 ['Ultrasonic','Ultrasonic sensor','The front sensor measures how long an echo takes to return. The controller uses the distance estimate to slow down or turn.'],
 ['E-stop','Emergency stop','The proposed rear switch gives the operator a physical way to stop the drive motors during supervised trials.'],
 ['Pi 5','Raspberry Pi 5','The Pi processes camera frames, estimates where the robot was when it took each photo and prepares an Android alert.'],
 ['Driver','Motor driver','This board switches power to the two drive motors. The Arduino sends separate speed and direction commands for each track.'],
 ['Arduino','Arduino Uno','The Uno reads range and encoder signals, reports them to the Pi and controls the tracks through the motor driver.'],
 ['Power','18650 battery pack','The rechargeable cells sit low between the tracks. The design calls for regulated power for the electronics and a separate motor supply path.'],
 ['Motors','DC gearmotors','Two geared motors drive the tracks. Encoders measure shaft rotation to estimate distance travelled. Track slip can introduce error.'],
 ['Chassis','Devastator chassis','The proposed DFRobot Devastator ROB0112 uses twin tracks and an aluminium frame. The mounting plates support the sensors and electronics above the drive system.']
]
const nav=$('nav'),hw=$('#hardware'),stage=$('.stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const smooth=window.Lenis&&!reduced.matches?new Lenis({autoRaf:true,lerp:.105,smoothWheel:true,anchors:true,wheelMultiplier:.91}):null
for(let sec of sections){let a=document.createElement('a');a.href='#'+sec.id;a.textContent=sec.id[0].toUpperCase()+sec.id.slice(1);nav.append(a)}
let model,selected=-1,current=0,stride=0,inspecting=false,progress=0
try{model=createModel($('#canvas'))}catch(e){
 console.warn(e)
 $('#canvas').innerHTML='<a href="concept.png" target="_blank"><img alt="Open the annotated robot concept" style="width:100%;height:100%;object-fit:contain" src="concept.png"></a>'
 $('.controls').style.display='none';$('#hint').textContent='3D unavailable · Open diagram'
 parts[0][2]='Open the annotated concept for a larger view. Select a component below to read its role.'
}
const max=parts.length-1
function show(n){
 selected=n
 $('#part').textContent=parts[n][1];$('#description').textContent=parts[n][2]
 $('#step').textContent=n?'Module '+String(n).padStart(2,'0')+' / 09':'Hardware / Concept model'
 if(!reduced.matches)for(let el of [$('#part'),$('#description')])el.animate([{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:250})
 ;[...$('#tabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('#inspect').hidden=!n
 $('#inspect').textContent=inspecting?'All parts':'Isolate'
 $('#explode').textContent=n?'Reassemble':'Explode model'
 $('#explode').setAttribute('aria-pressed',n>0)
}
function go(top,duration=.85){
 if(smooth)smooth.scrollTo(top,{duration,easing:t=>.5-.5*Math.cos(Math.PI*t)})
 else window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'})
}
function move(n){
 inspecting=false;model?.reset()
 if(!stride){progress=n;model?.seek(n);show(n);return}
 go(hw.offsetTop+n*stride,Math.min(3.6,.56+Math.abs(progress-n)*.34))
}
parts.forEach(([name],n)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>move(n);$('#tabs').append(b)})
$('#explode').onclick=()=>move(selected?0:max)
$('#inspect').onclick=()=>{inspecting=!inspecting;model?.inspect(inspecting?selected:0);show(selected)}
$('#reset').onclick=()=>{inspecting=false;model?.reset();show(selected)}
function layout(){
 const preserve=stride && current===3 && scrollY>=hw.offsetTop-1 && scrollY<=hw.offsetTop+stride*max+1
 hw.style.height='auto'
 stride=stage.offsetHeight>innerHeight+4?0:Math.round(innerHeight*.62)
 hw.style.height=stage.offsetHeight+stride*max+'px'
 stage.style.position=stride?'sticky':'relative'
 smooth?.resize()
 if(preserve&&stride){
  const y=hw.offsetTop+progress*stride
  if(smooth)smooth.scrollTo(y,{immediate:true})
  else window.scrollTo(0,y)
 }
 update()
}
function update(){
 current=Math.max(0,sections.findLastIndex(s=>s.offsetTop<=scrollY+innerHeight*.45))
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)current=5
 if(stride){
  const next=Math.max(0,Math.min(max,(scrollY-hw.offsetTop)/stride))
  if(next!==progress){
   progress=next
   let n=Math.min(max,Math.floor(progress+.62))
   model?.seek(reduced.matches?n:progress)
   if(n!==selected||inspecting){inspecting=false;show(n)}
  }
 }
 $('.track i').style.transform='scaleX('+progress/max+')'
 ;[...nav.children].forEach((a,i)=>a.setAttribute('aria-current',i===current))
 $('#count').textContent='0'+(current+1)+' / 06'
 $('progress').value=current+1
 $('#next').textContent=current===5?'Restart':'Next'
 $('#prev').disabled=current===0
}
function advance(d){
 if(current===3&&parts[selected+d])return move(selected+d)
 let n=(current+d+6)%6
 if(n===3&&d<0&&stride)return move(max)
 go(sections[n].offsetTop)
}
$('#prev').onclick=()=>advance(-1);$('#next').onclick=()=>advance(1)
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
})
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('#full').hidden=true
function replay(){let p=$('#problem');p.classList.remove('run');void p.offsetWidth;p.classList.add('run')}
$('#replay').onclick=replay
new IntersectionObserver(([e])=>{if(e.isIntersecting)replay()},{threshold:.3}).observe($('#problem'))
const steps=[
 ['Navigate the course','Searching','The robot follows the marked course. Ultrasonic readings guide obstacle avoidance.'],
 ['Detect a possible person','Possible sighting','The Pi flags a camera frame for review. A detection still needs human confirmation.'],
 ['Record the observation','Image captured','Camera position (estimate)\nX 2.4 m   Y 1.2 m from start\nCaptured at 10:42:08\nPerson’s position unknown'],
 ['Send the Android alert','Alert received','10:42:09   •   Photo attached\nCamera at (2.4 m, 1.2 m)\nReview the room through the doorway.']
]
function step(n){
 $('#status').textContent=steps[n][1];$('#record').textContent=steps[n][2]
 $('#box').style.opacity=n?1:0
 ;[...$('#steps').children].forEach((b,i)=>b.setAttribute('aria-current',n===i))
}
steps.forEach(([label],n)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>step(n);$('#steps').append(b)})
step(0);show(0);layout()
document.fonts.ready.then(layout)
addEventListener('resize',layout);addEventListener('scroll',update,{passive:true})




