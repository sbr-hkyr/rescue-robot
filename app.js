const $=s=>document.querySelector(s), sections=[...document.querySelectorAll('section')]
const parts=[
 ['Assembly','Inside the robot','Rotate the proposed assembly or separate its layers. Select a component to inspect it in isolation. The layout is illustrative and not to scale.'],
 ['Chassis','Tracked chassis','DC motors drive the tracks. Wheel encoders count rotation so the controller can estimate movement. Slippage can introduce position error.'],
 ['Power','18650 battery pack','Rechargeable cells supply power. The design calls for regulated power to the controllers and a separate motor supply path.'],
 ['Arduino','Arduino Uno','The Uno reads distance and encoder signals. It passes readings to the Raspberry Pi and controls the motors through a driver.'],
 ['Pi 5','Raspberry Pi 5','The Pi processes RGB images, estimates the robot’s position from wheel motion and prepares the alert for the phone.'],
 ['Ultrasonic','Ultrasonic sensor','The sensor measures how long an echo takes to return. Shorter distances tell the robot when to slow down or turn.'],
 ['Camera','RGB camera','The camera captures visible-light images for person detection. The trial will examine how lighting and posture affect recognition.']
]
const nav=$('nav'), hw=$('#hardware'),stage=$('.stage')
for(let sec of sections){let a=document.createElement('a');a.href='#'+sec.id;a.textContent=sec.id[0].toUpperCase()+sec.id.slice(1);nav.append(a)}
let model,expanded=false,selected=-1,current=0,stride=0
try{model=createModel($('#canvas'))}catch(e){
 $('#canvas').innerHTML='<a href="concept.png" target="_blank"><img alt="Open the annotated robot concept" style="width:100%;height:100%;object-fit:contain" src="concept.png"></a>'
 $('.controls').hidden=true;$('.controls').style.display='none';$('#hint').textContent='3D unavailable · Open diagram'
 parts[0][2]='Open the annotated concept for a larger view. Select a component below to read its role.'
}
function show(n,explode=false){
 selected=n;expanded=explode
 $('#part').textContent=parts[n][1];$('#description').textContent=parts[n][2]
 ;[...$('#tabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('#explode').textContent=expanded?'Reassemble':'Explode model'
 $('#explode').setAttribute('aria-pressed',expanded)
 model?.(n,expanded)
}
function move(n){window.scrollTo({top:hw.offsetTop+n*stride,behavior:'instant'});show(n)}
parts.forEach(([name],n)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>move(n);$('#tabs').append(b)})
$('#explode').onclick=()=>{const e=!expanded;move(0);show(0,e)}
$('#reset').onclick=()=>show(selected)
function layout(){
 stride=stage.offsetHeight>innerHeight+4?0:Math.round(innerHeight*.77)
 hw.style.height=stage.offsetHeight+stride*(parts.length-1)+'px'
 stage.style.position=stride?'sticky':'relative'
 update()
}
function update(){
 current=sections.findLastIndex(s=>s.offsetTop<=scrollY+innerHeight*.45)
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)current=5
 if(stride){
  let n=Math.max(0,Math.min(parts.length-1,Math.round((scrollY-hw.offsetTop)/stride)))
  if(selected!==n)show(n)
 }
 ;[...nav.children].forEach((a,i)=>a.setAttribute('aria-current',i===current))
 $('#count').textContent='0'+(current+1)+' / 06'
 $('progress').value=current+1
 $('#next').textContent=current===5?'Restart':'Next'
 $('#prev').disabled=current===0
}
function advance(d){
 if(current===3&&parts[selected+d])return move(selected+d)
 let n=(current+d+6)%6
 if(n===3&&d<0)return move(parts.length-1)
 sections[n].scrollIntoView()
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
addEventListener('resize',layout);addEventListener('scroll',update,{passive:true})

