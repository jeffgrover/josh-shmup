const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
console.log(await page.evaluate(async()=>{
let result=[]
for(level=0;level<10;level++){
 ac=null
 window.AudioContext=function(){return new OfflineAudioContext(2,16000,16000)}
 muted=false;initAudio();music=t=0;playScore()
 const data=(await ac.startRendering()).getChannelData(0)
 let peak=data.reduce((a,x)=>Math.max(a,Math.abs(x)),0)
 if(!(peak>0&&peak<1))throw Error("mix")
 muted=true
 for(let i=1;i<6000;i++){t=i/100;playScore()}
 if(music!==64+level*2)throw Error("tempo")
 result.push([level+1,music,peak.toFixed(3)])
}
return result
}))
}finally{await browser.close()}})()
