const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
console.log(await page.evaluate(()=>{
 muted=true
 let result=[]
 for(let i=0;i<10;i++){
 start(i);player.invulnerable=true;player.fire=999
 let n=0,frames=0,empty=0,maxGap=0
 while(i<8?!boss:t<55){
 update(.01)
 if(t<2)continue
 let visible=foes.filter(e=>e!==boss&&e.age>=0&&e.y>56&&e.y<720&&e.x>0&&e.x<1280).length
 n+=visible;frames++
 empty=visible?0:empty+1;maxGap=Math.max(maxGap,empty)
 }
 result.push([i+1,(n/frames).toFixed(2),maxGap/100])
 }
 mode='pause';render();return result
}))
}finally{await browser.close()}})()
