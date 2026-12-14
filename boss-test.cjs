const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
await page.evaluate(()=>{muted=true;start(9);mode='pause';player.invulnerable=true;player.fire=100})
for(let [name,count] of [['warn',340],['fire',65],['salvo',260]]){
await page.evaluate(n=>{for(let i=0;i<n;i++)update(.01);render()},count)
await page.screenshot({path:'/tmp/'+name+'.png'})
}
console.log(await page.evaluate(()=>{
let log=[]
for(let gun=0;gun<3;gun++){
start(9);player.ranks=[3,3,3];weapon=gun;player.invulnerable=true;mode='play'
for(let i=0;i<60000&&mode==='play';i++){
let m=boss.parts.find(m=>m.hp)
if(m)pointer={x:boss.x+m.x,y:615}
update(.01)
}
log.push([mode,t,boss.parts.map(m=>m.hp)])
}
return log}))
}finally{await browser.close()}})()
