const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
await page.click('#home button:nth-of-type(2)')
console.log(await page.isChecked('#invulnerable'))
await page.click('#options button:last-child')
console.log(await page.evaluate(()=>{
muted=true
function test(){
bad=[];boss.age=3;boss.parts[0].wait=0;boss.step=level===9?0:5
update(.01)
let beams=bad.filter(b=>b.type==='beam')
let x=boss.x
for(let i=0;i<95;i++){update(.01);if(!beams.every(b=>b.x===boss.x+b.dx&&b.y===boss.y+b.dy))throw Error('tracking')}
return [beams.length,boss.x-x]
}
player.inv=0;hurt()
let results=[player.hp]

start(2,true);guardian();results.push(test(),player.invulnerable)
start(9);player.inv=0;hurt();results.push(player.hp)
boss.x=640;boss.y=290;t=4;render();mode='pause';return results}))
await page.screenshot({path:'/tmp/glasses.png',clip:{x:460,y:150,width:360,height:275}})
await page.evaluate(()=>selectStage())
await page.uncheck('#invulnerable')
await page.click('#options button:first-child')
console.log(await page.evaluate(()=>{player.inv=0;hurt();return player.hp}))
}finally{await browser.close()}})()
