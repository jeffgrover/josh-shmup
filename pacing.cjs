const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
console.log(await page.evaluate(()=>{
muted=true
let results=[]
for(let levelIndex=0;levelIndex<10;levelIndex++){
start(levelIndex);player.invulnerable=true;player.fire=100
let enemies=new Set(),types=new Set(),peak=0
while(levelIndex===9?t<29:!boss){
update(.01)
for(let e of foes)if(e!==boss){enemies.add(e);types.add(e.kind)}
peak=Math.max(peak,bad.length)
if(t>35)throw Error('stage stalled')
}
results.push([levelIndex+1,[...types],enemies.size,peak,t.toFixed(1)])
}
for(let m of boss.parts)if(m.kind==='Prism')for(let i=0;i<5;i++)damagePart(boss,m,14)
boss.x=640;boss.y=275;bad=[];fx=[];shake=0;render();mode='pause'
return results
}))
await page.screenshot({path:'/tmp/fractures.png',clip:{x:510,y:165,width:260,height:160}})
}finally{await browser.close()}})()
