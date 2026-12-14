const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
console.log(await page.evaluate(()=>{
 muted=true;start(0);mode='pause';next=Infinity;player.fire=100
 let count=0
 for(let w=0;w<3;w++)for(let type of [...Object.keys(projectileRadius),'ring','beam']){
 let beam=type==='beam'
 let x=640,y=450
 bad=[{type,x,y,age:0,vx:0,vy:0,source:{x,y},dx:0,dy:0,radius:20}]
 shots=[{w,x,y:y+8+(type==='ring'?20:0),vx:0,vy:-800,damage:1}]
 update(.01)
 if(bad.length!==Number(beam)||shots.length!==Number(beam))throw Error(type+' '+w)
 count++
 }
 return count
}))
}finally{await browser.close()}})()
