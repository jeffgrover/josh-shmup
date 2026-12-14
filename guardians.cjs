const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
await page.evaluate(()=>{muted=true;start(0);mode='pause'})
for(let i of [0,1,2,9]){
await page.evaluate(i=>{
 start(i);if(i!==9)guardian()
 mode='pause';player.invulnerable=true;player.fire=100
 for(let j=0;j<225;j++)update(.01)
 render()
},i)
await page.screenshot({path:'/tmp/guardian'+i+'.png',clip:i===9?undefined:{x:800,y:30,width:450,height:400}})
await page.evaluate(()=>{
 for(let m of boss.parts){
 damagePart(boss,m,m.hp)
 if(m.kind==='Lance'&&bad.some(b=>b.mount===m))throw Error('lance still live')
 }
 update(.01)
 for(let j=0;j<Math.round((boss.outro.impact+.24)*100);j++)update(.01)
 render()
})
if(i===9)await page.screenshot({path:'/tmp/impact.png'})
}
console.log(await page.evaluate(async()=>{
 ac=new OfflineAudioContext(2,44100*12,44100)
 output=null
 let ctx=ac
 ac=null
 window.AudioContext=function(){return ctx}
 muted=false;initAudio()
 chord(harmony[0]);ac.suspend(4.6).then(()=>{chord(harmony[1]);ac.resume()})
 ac.suspend(8).then(()=>{detonate(true,true);ac.resume()})
 let buffer=await ac.startRendering()
 let data=buffer.getChannelData(0)
 if(!data.some(x=>x!==0))throw Error("silent mix")
 return Array.from({length:12},(_,i)=>data.slice(i*44100,(i+1)*44100).reduce((v,x)=>Math.max(v,Math.abs(x)),0))
}))
}finally{await browser.close()}})()
