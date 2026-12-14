const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
console.log(await page.evaluate(()=>{
 muted=true
 let log=[],last=[]
 for(let i=0;i<10;i++){
 start(i);if(!boss)guardian()
 let hits=boss.parts.map(m=>{
 let n=0
 while(m.hp>0){damagePart(boss,m,1);n++}
 return n
 })
 if(boss.hp!==0||hits.reduce((a,b)=>a+b)!==boss.total)throw Error('health mismatch')
 if(i<9&&hits.some((n,j)=>n<=(last[j]||0)))throw Error('difficulty curve')
 if(i===0&&hits.some(n=>n!==3))throw Error('opening')
 if(i===8&&hits.join()!=='208,146,146')throw Error('stage 9')
 if(i===9&&hits.join()!=='140,190,84,140,190,84,120')throw Error('final')
 last=hits;log.push(hits)
 }
 mode='pause'
 return log
}))
}finally{await browser.close()}})()
