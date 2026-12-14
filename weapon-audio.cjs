const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
console.log(await page.evaluate(async()=>{
 let peaks=[]
 for(let i=0;i<4;i++){
 ac=null;window.AudioContext=function(){return new OfflineAudioContext(2,72000,48000)}
 initAudio()
 if(i===3)boom();else fireSound(i)
 let audio=await ac.startRendering()
 let peak=audio.getChannelData(0).reduce((a,b)=>Math.max(a,Math.abs(b)),0)
 if(!peak||peak>=1)throw Error("audio "+i)
 peaks.push(peak)
 }
 return peaks
}))
}finally{await browser.close()}})()
