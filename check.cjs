const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
await page.screenshot({path:'/tmp/jtitle.png'})
await page.click('button.primary');if(await page.isVisible('#home'))throw Error('overlay')
await page.evaluate(()=>{muted=true;for(let i=0;i<320;i++) update(.01);render()})
await page.screenshot({path:'/tmp/jgame.png'})
console.log(await page.evaluate(()=>{
let log=[]
for(let l=0;l<10;l++){
 start(l)
 for(let i=0;i<180000&&level===l&&mode==='play';i++){
 player.inv=10
 let e=boss||foes.find(e=>e.y>0)
 pointer={x:e?e.x+(e.parts?.find(m=>m.hp)?.x||0):640,y:620}
 update(.01)
 if(i%500===0)render()
 }
 log.push([l,level,mode,boss?.hp,boss?.lens])
}
start(9);for(let i=0;i<340;i++)update(.01);render();mode='pause';return log}))
await page.screenshot({path:'/tmp/jboss.png'})
}finally{await browser.close()}})()
