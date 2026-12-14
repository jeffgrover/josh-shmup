const cyan='#56f6ff',gold='#ffce45',red='#ff3364'
const $=s=>document.querySelector(s), canvas=$('canvas'),c=canvas.getContext('2d'),PI=Math.PI,{sin,cos,abs,min,max,random:R,hypot}=Math
c.scale(1.5,1.5)
function img(src){let i=new Image;i.src=src+'.png';return i}
const space=img('space'),fleet=img('fleet'),head=img('josh'),photo=img('portrait')
const names=['Dawn Patrol','Hornet Belt','Deep Current','Saucer Circus','Venom Run','Iron Armada','Solar Pincers','Night Wings','Last Orbit','The Classic Gamer']
const hues=[208,29,182,276,145,353,44,248,315,12]
let mode='home',level,t,player,foes,shots,bad,drops,fx,boss,score,wave,next,delay,shake,weapon,chain,combo,music,notice,until,saved=0,keys={},pointer,ac,muted=false
let autoFire=true,firePointer=null,fireTap=false
try{saved=+localStorage.joshBest||0}catch{}
function home(){
 if(ac?.state==='suspended')ac.resume()
 mode='home';$('#panel').hidden=true;$('#home').hidden=false;$('#help').textContent='? Controls'
 $('#best').textContent='HI-SCORE   '+String(saved).padStart(8,'0')
 c.clearRect(0,0,1280,720)
}
home()
function menu(m,title,info,buttons){
 $('#testMode').hidden=m!=='select'
 mode=m;$('#home').hidden=true;$('#panel').hidden=false;$('h2').textContent=title;$('p').textContent=info
 $('#options').replaceChildren(...buttons.map(([name,fn],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=fn;if(!i)b.className='primary';return b}))
 $('#help').textContent='⌂ Title';pointer=null;firePointer=null;fireTap=false;keys={}
}
function selectStage(){menu('select','Stage select','Start a run from any stage.',names.map((n,i)=>[String(i+1).padStart(2,'0')+'   '+n,()=>start(i)]))}
function guide(){
 if(!['home','play'].includes(mode))return home()
 let play=mode==='play'
 if(play)ac.suspend()
 menu(play?'pause':'guide',play?'Paused':'Flight controls','Move with arrows, WASD or drag. Hold Z or Fire for manual shots. F toggles auto-fire.\nShift   •   Precision flight     /     X   •   Cycle weapons     /     Space   •   Nova bomb\nP or Esc   •   Pause     /     M   •   Sound\nCollect weapon icons to unlock spray and missiles. Duplicates increase fire rate up to ×3.\nUse 1–3 or tap a weapon to select it. Collect + for shields and bombs to restock.\nShoot down incoming projectiles. Dodge lasers with the blue core of your ship.\nDestroy all seven weapons in stage 10.',[[play?'Resume':'Start game',play?resume:()=>start(0)],['Title',home]])
}
function resume(){if(ac?.state==='suspended')ac.resume();$('#home').hidden=true;mode='play';$('#panel').hidden=true;$('#help').textContent='Ⅱ Pause'}
// A slow string ensemble, with a stereo decay tail shared by music and effects.
let output,hall,strings,noise,scoreBus
const harmony=[
 [38,45,53,60,64],[34,41,53,57,62],[41,48,52,57,60],[36,43,50,55,64],
 [38,45,53,57,65],[43,50,53,58,62],[34,41,53,60,65],[36,43,52,55,62],
 [33,40,48,55,60],[34,41,50,57,65],[38,45,53,60,69],[36,43,52,60,67]
]
function initAudio(){
 if(ac)return
 ac=new AudioContext()
 output=ac.createGain();output.gain.value=muted?0:.85;output.connect(ac.destination)
 strings=ac.createPeriodicWave(new Float32Array(9),new Float32Array([0,1,.39,.22,.12,.08,.045,.026,.01]))
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
 let samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=R()*2-1
 hall=ac.createConvolver()
 let impulse=ac.createBuffer(2,ac.sampleRate*2,ac.sampleRate)
 for(let channel=0;channel<2;channel++){
 let tail=impulse.getChannelData(channel)
 for(let i=0;i<tail.length;i++)tail[i]=(2*R()-1)*(1-i/tail.length)**3
 }
 hall.buffer=impulse;hall.connect(output)
 scoreBus=ac.createGain();scoreBus.gain.value=.5
 scoreBus.connect(output);scoreBus.connect(hall)
}
function chord(notes,length=7,attack=1.9){
 if(muted)return
 let now=ac.currentTime
 notes.forEach((key,i)=>{
 let start=now+i*.065,g=ac.createGain(),pan=ac.createStereoPanner()
 pan.pan.value=[0,-.33,.4,-.55,.55,0][i]
 g.gain.setValueAtTime(0,start)
 g.gain.linearRampToValueAtTime(i<2?.036:.021,start+attack)
 g.gain.linearRampToValueAtTime(i<2?.024:.014,start+length*.68)
 g.gain.exponentialRampToValueAtTime(.0001,start+length)
 g.connect(pan);pan.connect(scoreBus)
 for(let cents of [-4,4]){
 let o=ac.createOscillator()
 o.setPeriodicWave(strings);o.frequency.value=440*2**((key-69)/12)
 o.detune.setValueAtTime(cents,start)
 o.detune.linearRampToValueAtTime(cents*.36,start+length)
 o.connect(g);o.start(start);o.stop(start+length)
 }
 })
}
// Four beats per bar with a distinct upper voice for each stage.
const themes=[
 [2,3,4,3],[3,4,3,2],[4,2,3,4],[3,2,4,2],[2,4,3,3],
 [4,3,2,3],[3,4,2,4],[4,2,4,3],[2,3,4,4],[4,3,4,2]
]
function softNote(midi,duration,volume,pan){
 if(muted)return
 let now=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),stereo=ac.createStereoPanner()
 o.type='sine';o.frequency.value=440*2**((midi-69)/12)
 stereo.pan.value=pan
 g.gain.setValueAtTime(0,now)
 g.gain.linearRampToValueAtTime(volume,now+duration*.14)
 g.gain.exponentialRampToValueAtTime(.0001,now+duration)
 o.connect(g).connect(stereo);stereo.connect(scoreBus)
 o.start();o.stop(now+duration)
}
// A soft double-time disco pulse under the slower string changes.
function percussion(bar,step,beat){
 if(muted)return
 let now=ac.currentTime
 function brush(at,cutoff,duration,volume){
 let n=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain()
 n.buffer=noise;filter.type='bandpass';filter.frequency.value=cutoff
 g.gain.setValueAtTime(volume,at)
 g.gain.exponentialRampToValueAtTime(.0001,at+duration)
 n.connect(filter).connect(g).connect(scoreBus)
 n.start(at,R());n.stop(at+duration)
 }
 // Leave two bars for strings, then bring the rhythm back with a snare pickup.
 if(bar%8>=6){
 if(bar%8===7&&step===3){
 for(let i=0;i<4;i++)brush(now+i*beat/4,1450,.12,.012+i*.009)
 }
 return
 }
 for(let i=0;i<2;i++){
 let at=now+i*beat/2,kick=ac.createOscillator(),g=ac.createGain()
 kick.frequency.setValueAtTime(108,at)
 kick.frequency.exponentialRampToValueAtTime(49,at+.09)
 g.gain.setValueAtTime(0,at)
 g.gain.linearRampToValueAtTime(i?.043:.061,at+.006)
 g.gain.exponentialRampToValueAtTime(.0001,at+.27)
 kick.connect(g).connect(scoreBus);kick.start(at);kick.stop(at+.27)
 if(i)brush(at,1550,.16,.038)
 brush(at+beat/4,6500,.085,.023)
 }
}
function playScore(){
 let beat=60/(64+2*level)
 if(t<music*beat)return
 let bar=Math.floor(music/4),step=music%4
 let notes=harmony[(level*5+bar)%harmony.length]
 if(step===0)chord(notes,6.4*beat,1.3*beat)
 percussion(bar,step,beat)
 if(bar%8<6)softNote(notes[0]+(step%2?12:0),beat*1.32,step%2?.022:.045,0)
 if(step===1||step===3&&bar%2===1){
 let degree=themes[level][(bar+(step===3?1:0))%4]
 softNote(notes[degree]+12,beat*2.9,.017,step===1?-.28:.28)
 }
 music++
}
function detonate(big,final){
 if(muted)return
 let now=ac.currentTime,d=big?(final?2.8:1.9):.55
 let n=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain()
 n.buffer=noise;filter.type='lowpass'
 filter.frequency.setValueAtTime(big?5600:2700,now)
 filter.frequency.exponentialRampToValueAtTime(95,now+d*.66)
 g.gain.setValueAtTime(big?.48:.19,now)
 g.gain.exponentialRampToValueAtTime(.0001,now+d)
 n.connect(filter).connect(g);g.connect(output);g.connect(hall)
 n.start(now);n.stop(now+d)
 tone(big?130:105+R()*80,big?24:45,d,big?.34:.11,'sine')
}
function toggle(){muted=!muted;if(output)output.gain.setTargetAtTime(muted?0:.85,ac.currentTime,.03);$('#sound').textContent=muted?'♫ Sound off':'♫ Sound on'}
function tone(f,end,d=.1,v=.035,type='triangle'){
 if(!ac||muted)return
 let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime
 o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,a+d)
 g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,a+d)
 o.connect(g).connect(output);o.start();o.stop(a+d)
}
function weaponNoise(from,to,duration,attack,volume,filterType='bandpass'){
 if(muted)return
 const now=ac.currentTime,n=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain()
 n.buffer=noise;filter.type=filterType
 filter.frequency.setValueAtTime(from,now)
 filter.frequency.exponentialRampToValueAtTime(to,now+duration*.84)
 g.gain.setValueAtTime(0,now)
 g.gain.linearRampToValueAtTime(volume,now+attack)
 g.gain.exponentialRampToValueAtTime(.0001,now+duration)
 n.connect(filter).connect(g).connect(output)
 n.start(now,R());n.stop(now+duration)
}
function fireSound(slot){
 const pitch=.93+R()*.14,volume=.105+R()*.055
 if(slot===0)tone(1280*pitch,230*pitch,.18,.042*volume,'sine')
 if(slot===1){
 tone(360*pitch,78*pitch,.21,.067*volume)
 weaponNoise(3200*pitch,420,.18,.003,.052*volume)
 }
 if(slot===2)weaponNoise(550,5200*pitch,.55,.115,.085*volume)
}
function boom(){
 weaponNoise(4600,85,1.25,.004,.32,'lowpass')
 tone(145,39,.8,.24,'sine')
 tone(71,32,1.55,.17,'sine')
}
let nextEscort,escortIndex
function start(i,carry=false){
 initAudio();ac.resume()
 if(!carry){score=0;weapon=0;player={invulnerable:mode==="select" && $("#invulnerable").checked,hp:6,b:0,ranks:[1,0,0],nextGun:1,support:0}}
 level=i;t=wave=delay=shake=combo=music=0;chain=1;next=1.6
 escortIndex=0;nextEscort=i===0?Infinity:i>=8?.8:4.5-i*.28
 Object.assign(player,{x:640,y:610,fire:0,inv:2,pickup:null,offers:0})
 foes=[];shots=[];bad=[];fx=[];drops=[];boss=null
 announce(String(i+1).padStart(2,'0')+'    /    '+names[i].toUpperCase(),2.5)
 if(i===9){announce('10   /   DESTROY ALL 7 WEAPONS',3);guardian()}
 resume()
}
function announce(s,d=1.4){notice=s;until=t+d}
function guardian(){
 let final=level===9
 boss={x:640,y:-180,r:final?123:90,age:0,lens:[0,0],kind:6+level%3}
 if(final){armJosh(boss);boss.cracks=[[],[]]}
 else armGuardian(boss)
 boss.hp=boss.total=boss.parts.reduce((sum,m)=>sum+m.hp,0)
 foes.push(boss)
}
function burst(x,y,color='#ff9436',n=18){
 for(let i=0;i<n;i++){let a=R()*PI*2,s=R()*240;fx.push({x,y,vx:cos(a)*s,vy:sin(a)*s,color,life:.15+R()*.45})}
 if(n>10){shake=5;tone(135,22,.35,.12,'sawtooth')}
}
function bomb(){
 if(!player.b||delay)return
 player.b--;player.inv=2;bad=[];shake=12;boom()
 for(let e of foes){burst(e.x,e.y,'#58eaff',10);if(e.parts){for(let m of e.parts)if(m.hp)damagePart(e,m,6)}else e.hp-=28}
 fx.push({...player,vx:0,vy:0,life:.7,nova:true})
}
// Slot order is shared by pickups, shortcuts and the touch controls.
const colors=[cyan,'#dc9aff',gold,'#ff7d94','#7affbc']
const intervals=[.108,.15,.19]
const slotLeft=888,slotWidth=96
function equip(i){
 if(delay||!player.ranks[i]||i===weapon)return
 weapon=i;tone(330,660,.14)
}
function cycle(){
 for(let n=1;n<=3;n++){
 let i=(weapon+n)%3
 if(player.ranks[i])return equip(i)
 }
}
function reward(x,y,utility=false){
 let p=player,k
 if(p.offers>=level+1)return
 p.offers++
 // Reserve a refill within the quota, never on top of it.
 utility=utility||p.offers%3===0||(level===1&&p.offers===2)
 if(!utility){
 for(let n=0;n<3;n++){
 let i=(p.nextGun+n)%3
 if(p.ranks[i]<3){k=i;p.nextGun=(i+1)%3;break}
 }
 }
 if(k===undefined)k=p.hp<6&&(p.b===5||p.support++%2===0)?4:3
 drops.push({x:max(35,min(1245,x)),y:min(580,y),k})
}
function collect(k){
 let p=player
 if(k<3){
 let first=!p.ranks[k]
 p.ranks[k]=min(3,p.ranks[k]+1)
 if(first)equip(k)
 }else if(k===3)p.b=min(5,p.b+1)
 else p.hp=min(6,p.hp+1)
 score+=500
 p.pickup={k,time:t,x:p.x,y:p.y,count:k<3?p.ranks[k]:k===3?p.b:p.hp}
 burst(p.x,p.y,colors[k],10);tone(490,980,.28,.045,'sine')
}
function icon(k,x,y,col=colors[k],scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale)
 c.strokeStyle=c.fillStyle=col;c.lineWidth=3;c.lineCap='round'
 if(k===0){
 for(let dx of [-6,6]){
 rect(dx-2,-14,4,23,col);rect(dx-2,11,4,4,col)
 rect(dx-4,-10,8,2,col)
 }
 }else if(k===1){
 for(let j=-2;j<=2;j++){
 c.save();c.translate(0,11);c.rotate(j*.36)
 rect(-1.5,-24,3,14,col);dot(0,-28,1.8,col);c.restore()
 }
 }else if(k===2){
 c.rotate(.55)
 c.fill(new Path2D('M0 -18 Q7 -13 6 3 L11 10 L11 14 L4 10 L-4 10 L-11 14 L-11 10 L-6 3 Q-7 -13 0 -18'))
 dot(0,-5,3,'#0a1531');rect(-2,12,4,6,col)
 }else if(k===3){
 dot(-2,4,12,col);rect(-5,-11,8,7,col)
 c.beginPath();c.moveTo(-1,-11);c.quadraticCurveTo(2,-18,9,-12);c.stroke()
 dot(11,-11,2.5,col);dot(-6,0,3,'#0a1531')
 }else{rect(-4,-14,8,28,col);rect(-14,-4,28,8,col)}
 c.restore()
}
function drawRewards(p){
 let pickup=p.pickup,age=pickup?t-pickup.time:Infinity
 for(let i=0;i<4;i++){
 let x=slotLeft+i*slotWidth,k=i===3?p.b:p.ranks[i],on=weapon===i
 let col=k?colors[i]:'#7584a2',lit=age<1.15&&pickup.k===i
 c.save()
 c.beginPath();c.roundRect(x,663,90,50,8)
 c.fillStyle=on?'#132c48f5':'#060f25f5';c.fill()
 c.lineWidth=on||lit?2.5:1;c.strokeStyle=lit?'white':on?col:'#394765';c.stroke()
 if(on)rect(x+22,709,46,4,col)
 icon(i,x+25,688,col,.88)
 if(k||i===3)label('×'+k,x+64,695,21,col)
 else{
 c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(x+64,686,5,PI,2*PI);c.stroke()
 rect(x+56,686,16,12,col);rect(x+63,690,2,5,'#101833')
 }
 c.restore()
 }
 if(age<1.15){
 let {k,x,y,count}=pickup
 x=max(58,min(1222,x));y=max(110,y-62-36*age)
 c.save();c.globalAlpha=min(1,(1.15-age)*4)
 rect(x-46,y-21,92,42,'#030b20ee');icon(k,x-22,y,colors[k],.84)
 label('×'+count,x+18,y+7,22,colors[k]);c.restore()
 }
}
function manualShot(){
 autoFire=false
 fireTap=true
}
function drawFireControls(){
 c.save()
 for(let i=0;i<2;i++){
 let x=14+142*i,on=i?autoFire:keys.z||firePointer!==null
 c.beginPath();c.roundRect(x,663,134,50,8)
 c.fillStyle=on?'#123758ee':'#060f25ee';c.fill()
 c.strokeStyle=on?cyan:'#536789';c.lineWidth=1.5;c.stroke()
 label(i?'F   AUTO '+(autoFire?'ON':'OFF'):'Z   FIRE',x+67,695,17,on?cyan:'white')
 }
 c.restore()
}
onkeydown=e=>{
 let k=e.key.toLowerCase();keys[k]=true
 if(e.repeat)return
 if(mode==='play'&&k==='z')manualShot()
 if(mode==='play'&&k==='f')autoFire=!autoFire
 if(k==='m')toggle()
 if(k==='escape'||k==='p'){if(mode==='pause')resume();else if(mode==='play')guide();else home()}
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){if(mode==='home')start(0);else $('#options button')?.click()}
 if(mode==='play'){if(k===' '){e.preventDefault();bomb()}if(k==='x')cycle();if(['1','2','3'].includes(k))equip(Number(k)-1)}
}
onkeyup=e=>keys[e.key.toLowerCase()]=false
onblur=()=>{keys={};if(mode==='play')guide()}
function point(e){let b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*1280/b.width,y:(e.clientY-b.top)*720/b.height}}
canvas.onpointerdown=e=>{let p=point(e);if(mode!=='play')return
 if(p.y>=660&&p.x>=14&&p.x<290){
 if(p.x>=156){autoFire=!autoFire;return}
 canvas.setPointerCapture(e.pointerId);firePointer=e.pointerId;manualShot();return
 }
 if(p.y>655&&p.x>=slotLeft){let i=Math.floor((p.x-slotLeft)/slotWidth);return i>=3?bomb():equip(i)}
 canvas.setPointerCapture(e.pointerId);pointer=p}
canvas.onpointermove=e=>{if(pointer&&firePointer!==e.pointerId)pointer=point(e)}
canvas.onpointerup=canvas.onpointercancel=e=>{
 if(firePointer===e.pointerId)firePointer=null
 else pointer=null
}
// Each row lists the featured enemy in each wave.
const stages=[
 [1,1,1,1], [2,2,2,2], [3,3,3,3], [4,4,4,4], [5,5,5,5],
 [1,2,1,2], [2,3,1,3,2], [4,1,3,5,4], [1,3,5,4,2]
]
// Stagger quiet flanking runs between the main formations. Only the last
// two guardians keep their escorts, leaving the early fights unchanged.
const escortSpacing=[Infinity,6.5,4.6,3.6,2.35,1.82,1.78,1.5,.76,.53]
function spawnEscort(){
 const i=escortIndex++,side=i%2?1:-1
 const lineup=level===9?[1,2,3,4,5]:stages[level]
 const kind=lineup[i%lineup.length]
 foes.push({kind,escort:side,i,x:640+side*680,y:100,age:0,r:21,hp:3,fire:Infinity})
 nextEscort=t+escortSpacing[level]
}
function spawn(){
 let lineup=stages[level]
 if(wave===lineup.length)return guardian()
 // Distribute exactly the stage number of chances across the waves.
 // Only the first kills in each wave pay out. Missed pickups are not replaced.
 let quota=n=>Math.round(n*(level+1)/lineup.length)
 let group={remaining:quota(wave+1)-quota(wave)}
 let pattern=(wave+level)%6,count=level<6?3:4
 for(let i=0;i<count;i++){
 let offset=i-(count-1)/2,lane=640+offset*(pattern===1?165:235)
 let kind=level>=5&&i===0?lineup[(wave+1)%lineup.length]:lineup[wave]
 let shooter=i===1||(level>=6&&i===3)
 foes.push({kind,group,x:lane,y:-90,lane,i,offset,pattern,age:-i*(pattern===2?.32:.13),
 hp:3+Math.floor(level/3)+(kind===3?2:0),r:31,fire:shooter?1.3+i*.26:Infinity})
 }
 if(wave===2&&lineup.includes(4))foes.push({kind:4,group,bonus:true,x:-80,y:160,age:0,r:55,hp:12,fire:Infinity})
 wave++;next=t+5.1
}
function bullet(x,y,a,s,type='orb'){
 bad.push({x,y,vx:cos(a)*s,vy:sin(a)*s,age:0,type})
}
function aim(x,y){return Math.atan2(player.y-y,player.x-x)}
function fan(x,y,a,n,step,s){for(let i=0;i<n;i++)bullet(x,y,a+(i-(n-1)/2)*step,s)}
// Muzzle positions follow the 316 by 270 guardian sprites.
const batteries={
 6:[['Main battery',0,32,34,gold],['Broadside',142,-15,30,'#ff8055']],
 7:[['Rotor',0,-11,29,red],['Pincer',78,65,34,gold]],
 8:[['Lance',0,54,32,'#ff8bff'],['Wing',90,-9,30,cyan]]
}
function armGuardian(e){
 let [center,wing]=batteries[e.kind]
 // Ease in from three standard laser hits to twice the old stage 9 values.
 let progress=(level/8)**2
 e.parts=[0,-1,1].map((side,i)=>{
 let [kind,x,y,r,color]=side?wing:center
 let hp=Math.round(3+((side?146:208)-3)*progress)
 return {kind,x:x*side,y,r,color,hp,max:hp,side,wait:2+i*1.34,period:4.8-level*.12}
 })
}
function tickGuardian(e,d){
 for(let m of e.parts){
 if(!m.hp)continue
 m.wait-=d
 if(m.wait>0)continue
 m.wait=m.period
 let x=e.x+m.x,y=e.y+m.y,a=aim(x,y)
 switch(m.kind){
 case 'Main battery':
 for(let i=-1;i<=1;i++)bullet(x+i*11,y,PI/2-i*.13,245,'shell')
 tone(105,32,.36,.1);break
 case 'Broadside':
 bullet(x,y,m.side>0?0:PI,225,'rocket');break
 case 'Rotor':
 for(let i=-2;i<=2;i++)bullet(x,y,a+i*.56,165,'disc')
 break
 case 'Pincer':
 for(let i=0;i<2;i++){
 bullet(x,y,a+m.side*(.62+i*.38),185,'blade')
 bad.at(-1).turn=m.side
 }
 break
 case 'Lance':
 bad.push({type:'beam',source:e,mount:m,dx:m.x,dy:m.y,x,y,age:0})
 tone(210,620,.8);break
 case 'Wing':
 for(let i of [-1,1]){
 bullet(x,y,PI/2,210,'wave')
 bad.at(-1).drift=i
 }
 }
 }
}
function drawGuardian(e){
 sprite(e.kind,0,0,316,270)
 josh(0,-61,120)
 for(let m of e.parts){
 let {x,y,r,hp,color}=m
 c.save();c.translate(x,y)
 if(!hp){
 glow(0,0,r*1.45,'#000000')
 dot(0,0,r*.53,'#100f1c')
 for(let j=0;j<6;j++)dot(cos(j*2.4)*r*.35,sin(j*2.4)*r*.35,2+sin(t*5+j),'#dc5128')
 }else{
 c.strokeStyle=color;c.lineWidth=2
 for(let i=0;i<4;i++){
 c.beginPath();c.arc(0,0,r*.81,i*PI/2+.42,i*PI/2+1.15);c.stroke()
 }
 if(m.wait<.65||t-m.hit<.1)glow(0,0,r*1.6,t-m.hit<.1?'white':color)
 rect(-23,r,46,6,'#080c20');rect(-22,r+1,44*hp/m.max,4,color)
 }
 c.restore()
 }
}
function attack(e){
 let {x,y,kind:k}=e,a=aim(x,y),s=180+level*10
 if(k===1)bullet(x,y,a,s)
 if(k===2)bullet(x,y,a,s*1.35)
 if(k===3)fan(x,y,a,3,.42,155)
 if(k===4)bullet(x,y,a,135,'mine')
 if(k===5)bullet(x,y,a,185,'rocket')
 e.fire=Infinity
}
// Each mount owns its firing clock and damage. Coordinates are local to Josh.
function armJosh(e){
 e.parts=[]
 function mount(kind,side,x,y,r,hp,wait,period,color){
 e.parts.push({kind,side,x,y,r,hp,max:hp,wait,period,color,angle:0})
 }
 for(let s of [-1,1]){
 mount('Laser',s,s*238,9,42,140,2.3,5.6,cyan)
 mount('Prism',s,s*37,-29,32,190,s<0?3:4.4,3.4,'#ed85ff')
 mount('Missiles',s,s*104,-99,28,84,s<0?4:6,5,gold)
 }
 mount('Shockwave',0,0,151,26,120,5.3,4.8,'#ff537e')
 e.lens=e.parts.filter(m=>m.kind==='Prism').map(m=>m.hp)
}
function damagePart(e,m,amount){
 let loss=min(amount,m.hp)
 m.hp-=loss;e.hp-=loss;m.hit=t
 if(m.kind==='Prism'){
 let i=(m.side+1)/2
 e.lens[i]=m.hp
 let cracks=e.cracks[i]
 if(m.hp&&(m.max-m.hp)*7>cracks.length*m.max)cracks.push(fracture())
 }
 if(!m.hp){
 burst(e.x+m.x,e.y+m.y,m.color,55);tone(1500,120,.45)
 if(m.kind==='Lance')bad=bad.filter(b=>b.mount!==m)
 score+=750
 // Five flybys plus the first five destroyed mounts make ten chances.
 if(level===9&&e.parts.filter(part=>part.hp).length>=2)reward(e.x+m.x,e.y+m.y)

 if(e.parts.every(part=>!part.hp))e.hp=0
 announce(m.kind.toUpperCase()+' OFFLINE',.8)
 }
}
function tickMounts(e,d){
 for(let m of e.parts){
 if(!m.hp)continue
 m.wait-=d
 let x=e.x+m.x,y=e.y+m.y
 if(m.kind==='Laser'){
 if(m.wait<=0){
 m.wait=m.period
 let tilt=max(-.34,min(.34,Math.atan2(x-player.x,max(150,player.y-y))))
 m.target=PI/2+m.side*tilt
 tone(140,840,1.35,.045)
 }
 let age=m.period-m.wait
 if(m.target){
 let u=max(0,min(1,age/.72,(2.85-age)/.64))
 m.angle=m.target*u*u*(3-2*u)
 }
 m.x=m.side*(167+71*cos(m.angle));m.y=9+71*sin(m.angle)
 if(m.target&&age>=.72&&age<2.21){
 let dx=m.side*cos(m.angle),dy=sin(m.angle)
 let px=player.x-e.x-m.x,py=player.y-e.y-m.y
 if(age>=1.53&&age-d<1.53)tone(490,48,.64,.09,'sawtooth')
 if(age>=1.53&&px*dx+py*dy>0&&abs(px*dy-py*dx)<22)hurt()
 }
 continue
 }
 if(m.wait>0)continue
 m.wait=m.period
 if(m.kind==='Prism'){
 let a=aim(x,y)
 for(let i=-2;i<=2;i++)bullet(x,y,a+.29*i,245,'disc')
 }else if(m.kind==='Missiles'){
 for(let i=0;i<3;i++)bullet(x,y,PI/2-m.side*(.5+i*.52),270,'salvo')
 tone(300,65,.3)
 }else{
 bullet(x,y,aim(x,y),158,'charge')
 tone(80,170,.7,.07)
 }
 }
}
function socket(r){
 let metal=c.createLinearGradient(-r,-r,r,r)
 ;['#25263b','#fff9dc','#8698ae','#252c47','#b2c2d7','#38445d'].forEach((color,i)=>metal.addColorStop(i/5,color))
 dot(0,0,r+3,'#05091a');dot(0,0,r,metal);dot(0,0,r*.89,'#0c1123')
 dot(0,0,r*.81,metal);dot(0,0,r*.66,'#131b30')
 for(let i=0;i<8;i++){
 let x=r*.94*cos(i*PI/4),y=r*.94*sin(i*PI/4)
 dot(x,y,r*.043,'#090f20')
 }
}
function drawMounts(e){
 for(let m of e.parts){
 let {x,y,kind,side,color,hp}=m
 c.save();c.translate(x,y)
 if(kind==='Laser'){
 c.translate(side*167-x,9-y);c.scale(side,1)
 socket(49)
 if(hp){
 c.rotate(m.angle)
 c.save();c.beginPath();c.roundRect(-5,-38,116,76,24);c.clip()
 c.drawImage(head,1200,435,308,202,-5,-38,116,76);c.restore()
 let age=m.period-m.wait
 if(m.target&&age<2.21){
 c.translate(71,0)
 let live=age>=1.53
 glow(0,0,46+12*sin(t*30),live?cyan:red)
 if(age>=.72){
 if(!live){
 c.strokeStyle='#ff5069';c.lineWidth=3;c.setLineDash([12,9]);c.beginPath();c.moveTo(0,0);c.lineTo(1300,0);c.stroke()
 }else{
 rect(0,-26,1300,52,'#00dfff55');rect(0,-17,1300,34,cyan);rect(0,-9,1300,18,'white')
 }
 }
 }
 }
 }else if(kind!=='Prism'){
 socket(30)
 if(hp&&kind==='Missiles'){
 for(let i=0;i<3;i++){
 let a=i*PI*2/3-PI/2
 dot(13*cos(a),13*sin(a),10,'#010518');dot(13*cos(a),13*sin(a),7,gold);dot(13*cos(a)-2,13*sin(a)-2,3,'white')
 }
 }else if(hp){
 dot(0,0,18,color);dot(0,0,14,'#541035');dot(0,0,9+3*sin(7*t),'white')
 }
 }
 c.restore()
 if(!hp)continue
 if(t-m.hit<.09)glow(x,y,48,'white')
 if(kind==='Laser'&&m.target&&m.period-m.wait<1.53)label('⚠',x,y-47,32,'#ffbf31')
 if(kind!=='Laser'&&m.wait<.6)glow(x,y,42,color)
 let by=y+m.r+4
 rect(x-25,by,50,6,'#070e21');rect(x-24,by+1,48*hp/m.max,4,color)
 }
}
// Keep the wreck visible while the individual mounts blow out, then clear the hull.
function beginFinale(e){
 record();bad=[];shots=[];foes=[];drops=[];until=0
 let final=level===9
 e.outro={time:0,next:0,step:0,impact:final?2.85:1.55,final}
 delay=final?6.3:3.95
}
function fireball(x,y,size,big=false){
 let life=big?1.45:.62
 fx.push({x,y,vx:0,vy:0,life,duration:life,size,blast:true,big})
 for(let i=0;i<(big?150:24);i++){
 let a=R()*PI*2,s=(.22+R())*(big?580:235)
 fx.push({x,y,vx:cos(a)*s,vy:sin(a)*s,life:(.3+R())*life,spark:true,color:i%5?gold:cyan})
 }
}
function advanceFinale(d){
 let o=boss.outro,{final,impact}=o
 o.time+=d
 if(o.time<impact){
 if(o.time>=o.next){
 let m=boss.parts[o.step%boss.parts.length]
 let x=boss.x+m.x+(R()-.5)*68,y=boss.y+m.y+(R()-.5)*60
 fireball(x,y,46+R()*44);detonate(false,final);shake=8
 o.step++;o.next+=.26-.14*o.time/impact
 }
 }else if(!o.burst){
 o.burst=true;shake=final?30:21
 detonate(true,final)
 fireball(boss.x,boss.y,final?380:245,true)
 for(let i=0;i<(final?16:9);i++){
 let a=i*2.4,r=(final?200:100)*R()
 fireball(boss.x+cos(a)*r,boss.y+sin(a)*r,75+R()*80)
 }
 }else if(!o.clear&&o.time>impact+.83){
 o.clear=true
 chord(final?[38,45,54,57,64,74]:[38,45,53,60,65],final?5:3,.38)
 announce(final?'GAME CLEAR':'STAGE CLEAR',delay)
 }
}
function drawBlast(f){
 let u=1-f.life/f.duration,r=f.size*(.1+.9*(1-(1-u)**3))
 c.save();c.translate(f.x,f.y);c.globalCompositeOperation='lighter'
 c.globalAlpha=(1-u)**1.4
 let flame=c.createRadialGradient(0,0,0,0,0,r)
 flame.addColorStop(0,'#fffce4');flame.addColorStop(.34,'#ffcf68')
 flame.addColorStop(.62,'#fe551c');flame.addColorStop(1,'#ff2f0000')
 dot(0,0,r,flame)
 if(f.big){
 c.strokeStyle=cyan;c.lineWidth=14*(1-u)+1
 c.beginPath();c.arc(0,0,r*1.8,0,PI*2);c.stroke()
 c.scale(3,.075);dot(0,0,r,flame)
 }
 c.restore()
}
function record(){
 saved=max(saved,score)
 try{localStorage.joshBest=saved}catch{}
}
function hurt(){
 if(player.invulnerable||player.inv>0||delay)return
 player.hp--;player.inv=2;chain=1;burst(player.x,player.y)
 if(!player.hp){record();menu('lost','Ship down','Score  '+score,[['Retry stage',()=>start(level)],['Title',home]])}
}
function move(o,d){o.x+=o.vx*d;o.y+=o.vy*d}
function inside(o){return o.x>-110&&o.x<1390&&o.y>-180&&o.y<830}
// Intercept before resolving hull hits or mine detonations. The expanding
// shockwave is hollow, so only contact with its moving rim counts.
const projectileRadius={orb:7,mine:14,rocket:14,salvo:17,blade:18,disc:14,wave:11,shell:11,charge:20}
function intercept(shot){
 for(let b of bad){
 if(b.dead||b.type==='beam')continue
 let distance=hypot(shot.x-b.x,shot.y-b.y)
 if(b.type==='ring'?abs(distance-b.radius)>11:distance>projectileRadius[b.type]+6)continue
 b.dead=true
 burst(shot.x,shot.y,'#fff4b8',9)
 tone(860,260,.085,.035)
 return true
 }
 return false
}
function update(d){
 t+=d;shake=max(0,shake-30*d)
 for(let f of fx){move(f,d);f.life-=d}
 fx=fx.filter(f=>f.life>0)
 if(delay){
 advanceFinale(d)
 delay-=d
 if(delay<=0){
 if(level===9)menu('won','Classic Gamer defeated!','Josh salutes you.   ★   Final score  '+score,[['Play again',()=>start(0)],['Title',home]])
 else start(level+1,true)
 }return}
 playScore()
 if(!boss&&t>=next)spawn()
 if(t>=nextEscort&&(!boss||level>=8))spawnEscort()
 let p=player,dx=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),dy=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0)
 if(pointer){dx=pointer.x-p.x;dy=pointer.y-p.y}
 let rate=min(pointer?1:Infinity,d*(keys.shift?205:495)/(hypot(dx,dy)||1))
 p.x=max(26,min(1254,p.x+dx*rate));p.y=max(80,min(679,p.y+dy*rate));p.bank=Math.sign(dx)*min(1,abs(dx))
 p.inv-=d;p.fire-=d;combo-=d;if(combo<0)chain=1
 let firing=autoFire||keys.z||firePointer!==null||fireTap
 fireTap=false
 if(!firing)p.fire=max(0,p.fire)
 if(firing&&p.fire<=0){
 p.fire+=intervals[weapon]*3/p.ranks[weapon]
 fireSound(weapon)
 for(let i of weapon===1?[-2,-1,0,1,2]:[-1,1])
 shots.push({x:p.x+i*12,y:p.y-18,vx:weapon===1?i*149:0,vy:-850,w:weapon,damage:[1,.65,1.55][weapon]})
 }
 for(let e of foes){
 let a=e.age+=d
 if(a<0)continue
 if(e===boss){
 e.x=640+(level===9?305:390)*sin(a*(level===9?.46:.66))
 e.y=min((level===9?252:201)+sin(a*2)*30,-180+a*240)
 }else if(e.escort){
 // Alternate shallow and deep arcs, keeping the boss's mounts visible.
 let reach=[365,460,545,395,490][e.i%5]
 if(boss)reach=min(reach,330)
 e.x=640+e.escort*(680-reach*sin(a*PI/3.85))
 e.y=98+e.i%3*32+145*a
 }
 else if(e.bonus){e.x+=238*d;e.y=180+sin(a*3)*78}
 else{
 let side=e.i%2?1:-1
 e.y=-60+a*(135+level*5)
 switch(e.pattern){
 case 0:e.x=e.lane+105*sin(a*2);break
 case 1:e.y+=80-abs(e.offset)*38;e.x=e.lane+sin(a)*210;break
 case 2:e.x=640+475*sin(a*1.6+level);break
 case 3:e.x=640+side*(620-a*220);e.y=95+e.i*51+a*a*14;break
 case 4:e.x=e.lane+sin(a*3)*80;e.y=min(e.y,140+e.i*25)+max(0,a-3)*210;break
 case 5:e.x=640+(e.lane-640)*cos(a*1.3);break
 }}
 if(e.parts){if(level===9)tickMounts(e,d);else tickGuardian(e,d)}
 else {e.fire-=d;if(e.fire<=0&&e.y>0&&e.y<565)attack(e)}
 if(hypot(p.x-e.x,p.y-e.y)<e.r*.84)hurt()
 }
 for(let b of shots){
 if(b.w===2){
 let target,dist=Infinity
 for(let e of foes)if(e.y>0&&e.y-(e.parts?140:0)<b.y){let l=hypot(e.x-b.x,e.y-b.y);if(l<dist){dist=l;target=e}}
 if(target){
 let x=target.x,y=target.y
 if(target.parts){
 let best=Infinity
 for(let m of target.parts)if(m.hp&&target.y+m.y<b.y){
 let distance=hypot(target.x+m.x-b.x,target.y+m.y-b.y)
 if(distance<best){best=distance;x=target.x+m.x;y=target.y+m.y}
 }
 }
 let range=hypot(x-b.x,y-b.y)||1
 b.vx=(x-b.x)*780/range;b.vy=(y-b.y)*780/range
 }
 }
 move(b,d)
 if(intercept(b)){b.y=-400;continue}
 for(let e of foes){
 if(e.age<0||e.y<0||e.hp<=0)continue
 let x=b.x-e.x,y=b.y-e.y
 if(e.parts){
 let part=e.parts.find(m=>m.hp&&hypot(x-m.x,y-m.y)<m.r)
 if(!part)continue
 damagePart(e,part,b.damage)
 }else if(hypot(x,y)<e.r)e.hp-=b.damage
 else continue
 burst(b.x,b.y,'#fff6a1',3);e.hit=t;b.y=-400;break
 }}
 shots=shots.filter(inside)
 for(let e of foes)if(e.hp<=0){
 score+=(e===boss?5000:e.bonus?2000:100)*chain;chain=min(8,chain+1);combo=2
 if(e===boss){beginFinale(e);return}
 burst(e.x,e.y,'#ff8822',24)
 if(e.group?.remaining>0){
 e.group.remaining--;reward(e.x,e.y,!!e.bonus)
 }else if(level===9&&e.escort&&e.i<5)reward(e.x,e.y)
 }
 foes=foes.filter(e=>e.hp>0&&e.y<810&&e.x<1420&&e.x>-140)
 for(let b of bad){
 if(b.dead)continue
 b.age+=d
 let a=aim(b.x,b.y)
 if((b.type==='rocket'||b.type==='salvo'&&b.age>.32)&&b.age<1.45){b.vx+=(cos(a)*270-b.vx)*d*3;b.vy+=(sin(a)*270-b.vy)*d*3}
 if(b.type==='blade'&&b.age<1.2){
 let a=Math.atan2(b.vy,b.vx)-d*b.turn*1.05
 b.vx=185*cos(a);b.vy=185*sin(a)
 }
 if(b.type==='wave')b.vx=b.drift*165*cos(b.age*4)
 if(b.type==='beam'){
 b.x=b.source.x+b.dx
 b.y=b.source.y+b.dy
 }else move(b,d)
 if(b.type==='charge'&&b.age>1.15){
 b.type='ring';b.age=0;b.vx=b.vy=0;tone(210,34,.55,.12)
 }
 if(b.type==='ring'){
 b.radius=20+b.age*200
 if(abs(hypot(p.x-b.x,p.y-b.y)-b.radius)<12)hurt()
 if(b.age>1.45)b.dead=true
 continue
 }
 if(b.type==='mine'&&b.age>1.55){fan(b.x,b.y,a,4,PI/2,155);b.dead=true;continue}
 if(b.type==='beam'){if(b.age>1.22)b.dead=true;else if(b.age>.85&&abs(p.x-b.x)<17&&p.y>b.y)hurt()}
 else if(hypot(p.x-b.x,p.y-b.y)<(b.type==='orb'?12:21)){hurt();b.dead=true}
 }
 bad=bad.filter(b=>!b.dead&&inside(b)&&b.age<10)
 for(let o of drops){
 o.y+=264*d
 if(hypot(o.x-p.x,o.y-p.y)<64){collect(o.k);o.y=900}
 }
 drops=drops.filter(inside)
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.globalAlpha=.78;dot(x,y,r,g);c.globalAlpha=1}
function label(s,x,y,size,col='white',align='center'){
 c.font='italic 900 '+size+'px Arial';c.textAlign=align;c.fillStyle=col;c.shadowColor='#000';c.shadowBlur=6;c.fillText(s,x,y);c.shadowBlur=0
}
function sprite(i,x,y,w,h=w){
 let row=Math.floor(i/3),a=[0,390,775,1254]
 c.drawImage(fleet,i%3*418,a[row],418,a[row+1]-a[row],x-w/2,y-h/2,w,h)
}
// Draw one side in portrait coordinates, then mirror it across the nose.
const rim=new Path2D('M 0 -33 Q 34 -42 71 -36 L 78 -36 L 78 -27 Q 73 -26 72 -17 L 69 -5 Q 67 1 59 2 Q 38 5 22 2 Q 12 1 8 -12 L 5 -20 Q 4 -26 0 -25 Z')
const glass=new Path2D('M 12 -30 Q 34 -37 62 -33 Q 71 -32 69 -22 L 66 -7 Q 65 -1 57 0 Q 34 2 23 -1 Q 14 -3 10 -19 Q 7 -28 12 -30 Z')
const arm=new Path2D('M 74 -36 L 94 -46 L 93 -38 L 76 -26 Z')
// Generate once per impact so the fracture stays still as the head moves.
function fracture(){
 let path=new Path2D(),x=15+R()*46,y=-29+R()*22,angle=R()*2*PI
 function branch(x,y,a,n){
 path.moveTo(x,y)
 for(let j=0;j<n;j++){
 a+=(R()-.5)*1.3
 let length=4+R()*5
 x+=cos(a)*length;y+=sin(a)*length;path.lineTo(x,y)
 if(j===1&&n>3){
 branch(x,y,a+(R()<.5?-1:1)*(1+R()),2)
 path.moveTo(x,y)
 }
 }
 }
 branch(x,y,angle,5);branch(x,y,angle+PI+R()-.5,4)
 return path
}
function josh(x,y,w,lens=[95,95]){
 c.save();c.translate(x,y);c.scale(w/580,w/580)
 c.save()
 if(w===580){
 c.beginPath();c.moveTo(-200,-195);c.lineTo(200,-195);c.lineTo(167,0);c.lineTo(167,70);c.lineTo(200,195);c.lineTo(-200,195);c.lineTo(-167,70);c.lineTo(-167,0);c.closePath();c.clip()
 }
 c.drawImage(head,-290,-193,580,386)
 c.restore()
 lens.forEach((hp,i)=>{
 if(!hp)return
 c.save();c.scale(i?1:-1,1);c.translate(0,-4)
 c.fillStyle='#070711';c.fill(arm)
 c.fillStyle='#aeb6c5';c.fill(new Path2D('M78 -36 L90 -42 L80 -32 Z'))
 c.fillStyle='#080811'
 let frame=new Path2D(rim);frame.addPath(glass);c.fill(frame,'evenodd')
 dot(74,-32,1.3,'#dad9ee')

 c.clip(glass)
 let shine=c.createLinearGradient(8,-32,62,0)
 shine.addColorStop(0,'#d8eeff50');shine.addColorStop(.35,'#c3ddff09');shine.addColorStop(1,'#bbd4ff24')
 c.fillStyle=shine;c.fill(glass)
 if(w===580)for(let path of boss.cracks[i]){
 c.lineWidth=2;c.strokeStyle='#192642aa';c.stroke(path)
 c.lineWidth=.9;c.strokeStyle='#eefaff';c.stroke(path)
 }
 c.restore()
 });c.restore()
}
const stars=Array.from({length:380},()=>[R()*1280,R()*720,R()**3*2+.4])
function sky(){
 let h=hues[level],color=(l,s=80)=>'hsl('+h+' '+s+'% '+l+'%)'
 rect(0,0,1280,720,'#03061a')
 glow(360,260,810,color(28));glow(1100,680,700,color(21))
 c.save()
 c.globalAlpha=.73
 if(level%2){c.translate(1280,0);c.scale(-1,1)}
 c.drawImage(space,-35-sin(t*.1)*35,-55+sin(t*.065)*55,1400,835)
 c.restore()
 let x=level%2?1010:260,y=140+t*4,r=180+level*9
 glow(x,y,r*1.5,color(65))
 let g=c.createRadialGradient(x-r*.24,y+r*.26,r*.12,x,y,r)
 g.addColorStop(0,'#05091d');g.addColorStop(.86,color(17));g.addColorStop(1,color(61))
 c.globalAlpha=.78;dot(x,y,r,g);c.globalAlpha=1
 c.save();c.translate(x,y);c.rotate(-.4)
 for(let i=0;i<14;i++){c.beginPath();c.ellipse(0,0,r*1.55+i*5,r*.23+i,0,-.86,PI+.86);c.strokeStyle=color(65);c.globalAlpha=.12+i%3*.1;c.lineWidth=i%4+1;c.stroke()}
 c.restore()
 for(let [u,v,z] of stars){c.globalAlpha=.26*z;rect(u,(v+t*z*53)%720,z,z*z,'#cefaff')}
 c.globalAlpha=1
 if(level%3===2){
 c.strokeStyle=color(25)
 for(let i=0;i<20;i++){let a=((i+t*3)%20/20)**3;c.strokeRect(640-a*890,360-a*510,a*1780,a*1020)}
 }
}
function render(){
 sky()
 c.save();c.translate((R()-.5)*shake,(R()-.5)*shake)
 if(delay&&!boss.outro.burst){
 c.save();c.translate(boss.x,boss.y)
 if(level===9){josh(0,0,580,boss.lens);drawMounts(boss)}
 else drawGuardian(boss)
 c.restore()
 }
 for(let e of foes){
 if(e.age<0)continue
 c.save();c.translate(e.x,e.y)
 if(e===boss){
 if(level===9){josh(0,0,580,e.lens);drawMounts(e)}
 else drawGuardian(e)
 }else if(e.bonus){
 c.rotate(.55*sin(e.age*4));sprite(4,0,22,154,95)
 c.beginPath();c.arc(0,-14,36,0,PI*2);c.clip();c.drawImage(photo,270,100,990,1040,-39,-51,78,80)
 }else{
 c.rotate(.23*sin(e.age*4+e.i));let z=e.escort?.65:min(1,.55+e.age*.5)
 sprite(e.kind,0,0,78*z,(70+sin(t*9)*5)*z)
 }
 if(!e.parts&&t-e.hit<.07)glow(0,0,e.r,'#ffffffbb')
 c.restore()
 }
 let p=player
 c.save();c.translate(p.x,p.y)
 if(p.inv>0){dot(0,0,43,'#62eaff32');c.strokeStyle=cyan;c.stroke()}
 c.rotate(p.bank*.16)
 for(let x of [-10,10]){glow(x,32,24,cyan);rect(x-2,25,4,19+R()*14,'white')}
 sprite(0,0,0,74-abs(p.bank)*10,81);dot(0,0,6,cyan);dot(0,0,3,'white');c.restore()
 for(let b of shots){
 c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vx,-b.vy))
 let col=colors[b.w];glow(0,0,16,col)
 if(b.w===2){c.rotate(-.55);icon(2,0,0,col,.73)}
 else{rect(-3,-11,6,24,col);rect(-1,-11,2,20,'white')}
 c.restore()
 }
 for(let {x,y,k} of drops){
 let col=colors[k];glow(x,y,38+5*sin(t*7),col)
 dot(x,y,24,col);dot(x,y,21,'#07152b');icon(k,x,y)
 }
 for(let b of bad){
 let {x,y,type,age}=b
 if(type==='beam'){
 let active=age>.85,w=active?26:2
 rect(x-w/2,y,w,800,red);glow(x,y,50,red)
 if(active)rect(x-6,y,12,800,'white');else label('!',x,640,26,red)
 }else if(type==='ring'){
 c.beginPath();c.arc(x,y,b.radius,0,PI*2);c.strokeStyle=red;c.lineWidth=12;c.stroke();c.strokeStyle='#fff3b4';c.lineWidth=3;c.stroke();c.lineWidth=1
 }else if(type==='charge'){
 glow(x,y,45,red);dot(x,y,20,red);dot(x,y,16,'#290e31');dot(x,y,5+10*age,'#ffd7ad')
 }else if(type==='shell'||type==='wave'){
 let col=type==='shell'?gold:'#d38aff'
 glow(x,y,25,col);dot(x,y,11,col);dot(x,y,6,'white')
 }else if(type==='blade'){
 c.save();c.translate(x,y);c.rotate(age*10);glow(0,0,30,gold)
 for(let i=0;i<3;i++){
 c.rotate(PI*2/3);c.fillStyle=gold;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(23,-14,22,7);c.lineTo(9,1);c.fill()
 }
 dot(0,0,6,'white');c.restore()
 }else if(type==='disc'){
 c.save();c.translate(x,y);c.rotate(age*8);glow(0,0,26,'#dc49ff')
 for(let i=0;i<3;i++){c.rotate(PI*2/3);rect(-2,0,5,15,'#ffaaff')}
 dot(0,0,6,'white');c.restore()
 }else if(type==='salvo'){
 c.save();c.translate(x,y);c.rotate(Math.atan2(-b.vx,b.vy));glow(0,-23,28,gold)
 rect(-4,-30,8,20,gold);rect(-10,-14,20,10,red);rect(-6,-15,12,25,'#eafaff')
 c.beginPath();c.moveTo(-7,9);c.lineTo(0,21);c.lineTo(7,9);c.fillStyle=red;c.fill();c.restore()
 }else if(type==='rocket'){
 c.save();c.translate(x,y);c.rotate(Math.atan2(-b.vx,b.vy));glow(0,-12,20,gold);rect(-6,-13,12,23,'white');dot(0,8,7,red);c.restore()
 }else{
 let mine=type==='mine';glow(x,y,mine?34:19,red);dot(x,y,mine?14:7,red);dot(x,y,mine?8+sin(age*20)*4:4,mine?gold:'#fff9bb')
 }}
 for(let f of fx){
 c.globalAlpha=min(1,f.life*3)
 if(f.blast){c.globalAlpha=1;drawBlast(f)}
 else if(f.spark){
 c.strokeStyle=f.color;c.lineWidth=2;c.beginPath();c.moveTo(f.x,f.y)
 c.lineTo(f.x-f.vx*.045,f.y-f.vy*.045);c.stroke();c.lineWidth=1
 }
 else if(f.nova){c.beginPath();c.arc(f.x,f.y,1500*(.7-f.life),0,PI*2);c.lineWidth=12;c.strokeStyle=cyan;c.stroke();c.lineWidth=1}
 else dot(f.x,f.y,8*f.life,f.color)
 }
 c.globalAlpha=1;c.restore()
 rect(0,0,1280,56,'#03091deb')
 label('STAGE '+(level+1)+'   /   '+names[level].toUpperCase(),23,35,19,cyan,'left')
 if(p.invulnerable)label('INVULNERABLE',970,82,15,cyan,'right')
 label(String(score).padStart(8,'0'),640,37,26)
 label('×'+chain,738,36,20,gold)
 for(let i=0;i<6;i++)rect(826+i*24,21,19,15,i<p.hp?cyan:'#21335a')
 if(boss&&!delay){rect(340,63,600,7,'#401337');rect(340,63,600*max(0,boss.hp)/boss.total,7,red)}
 drawRewards(p)
 drawFireControls()
 if(t<until){let y=delay?320:level===9?460:240;rect(300,y,680,60,'#020721ba');label(notice,640,y+41,30)}
}
let last=0
function frame(now){
 let d=min(.05,(now-last)/1000);last=now
 if(mode==='play'){while(d>0&&mode==='play'){let step=min(d,1/100);update(step);d-=step}render()}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
