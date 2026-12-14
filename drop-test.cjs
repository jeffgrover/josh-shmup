const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
console.log(await page.evaluate(()=>{
 muted=true
 let counts=[]
 for(let i=0;i<10;i++){
 start(i)
 if(player.b!==0)throw Error("initial bombs")
 player.fire=999;player.invulnerable=true;mode='pause'
 for(let w=0;w<(i===9?30:stages[i].length);w++){
 if(i!==9)spawn()
 if(i>0)spawnEscort()
 for(let e of foes)if(e!==boss){e.y=110;e.x=400;e.hp=0}
 update(.01)
 }
 if(!boss)guardian()
 for(let m of boss.parts)damagePart(boss,m,m.hp)
 let count=drops.filter(o=>o.k<3).length
 if(drops.length!==i+1||player.offers!==i+1)throw Error("stage "+(i+1)+" offered "+drops.length)
 counts.push({weapons:count,refills:drops.length-count})
 }
 start(0);mode='pause';next=Infinity
 drops=[0,1,2,3,4].map(k=>({k,x:150,y:100}))
 for(let j=0;j<100;j++)update(.01)
 if(drops.length!==5||drops.some(o=>Math.abs(o.y-364)>.001))throw Error('drop speed')
 return counts
}))
}finally{await browser.close()}})()
