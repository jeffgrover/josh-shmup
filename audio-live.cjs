const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
await page.evaluate(()=>{
 const connect=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(destination,...args){
 if(destination instanceof AudioDestinationNode)window.finalMix=this
 return connect.call(this,destination,...args)
 }
})
await page.click('button.primary')
await page.evaluate(()=>{window.meter=ac.createAnalyser();finalMix.connect(meter)})
async function sample(){
 await page.waitForTimeout(700)
 console.log(await page.evaluate(()=>{
 let data=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(data)
 return [mode,ac.state,muted,ac.currentTime,Math.max(...data),document.querySelector('#sound').innerText]
 }))
}
await sample()
await page.click('#sound');await sample()
await page.click('#sound');await sample()
await page.keyboard.press('Space');await sample()
await page.keyboard.press('p');await sample()
await page.keyboard.press('p');await sample()
if(!await page.evaluate(()=>ac.state==='running'))throw Error('resume failed')
}finally{await browser.close()}})()
