const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
let page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',console.error)
await page.goto('file://'+process.cwd()+'/Classic Gamer.html')
await page.evaluate(()=>{muted=true;start(0);mode='pause';update(.01);render()})
await page.screenshot({path:'/tmp/locked.png',clip:{x:875,y:640,width:405,height:80}})
console.log(await page.evaluate(()=>{
let rates=[]
for(let i=0;i<3;i++){
 let row=[]
 for(let rank=1;rank<=3;rank++){
 start(0);player.ranks[i]=rank;equip(i);next=Infinity
 let n=0
 for(let j=0;j<3000;j++){update(.01);if(shots.length)n++;shots=[]}
 if(Math.abs(n-30*rank/(3*[.108,.15,.19][i]))>1.1)throw Error('rate')
 row.push(n)
 }
 rates.push(row)
}
start(9);equip(2);if(weapon!==0)throw Error('locked')
next=Infinity;foes=[];boss=null
for(let i=0;i<10;i++){
 reward(player.x,player.y);update(.01)
 if(i===0&&weapon!==1)throw Error('first unlock')
 if(i===1&&weapon!==2)throw Error('second unlock')
}
start(0,true);reward(player.x,player.y);update(.01)
if(player.ranks.join()!=='3,3,3')throw Error('rank')
start(1,true);t=3;collect(1);mode='pause'
for(let i=0;i<5;i++)drops.push({k:i,x:470+i*85,y:440})
render();return rates
}))
await page.screenshot({path:'/tmp/icons.png',clip:{x:400,y:400,width:880,height:320}})
}finally{await browser.close()}})()
