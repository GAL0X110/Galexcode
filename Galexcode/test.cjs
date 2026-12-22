const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
p.on('pageerror',console.log)
p.on('console',m=>console.log(m.text().slice(0,180)))
await p.goto('http://127.0.0.1:3000')
await p.waitForSelector('.cm-content')
await p.screenshot({path:'mobile.png'})
async function task(key){
await p.click('#'+key);await p.waitForSelector('#compile:enabled',{timeout:120000});console.log((await p.innerText('pre')).slice(0,400))}
await task('run')
await p.setViewportSize({width:1260,height:810});await p.waitForTimeout(400)
await p.screenshot({path:'desktop.png'})
async function set(text){await p.locator('.cm-content').focus();await p.keyboard.press('Control+a');await p.keyboard.insertText(text)}
await set('int main(){ return 0 }');await task('compile')
await set('#include <iostream>\nint main(){ int a;std::cin>>a;std::cout<<a*2;}')
await task("compile");await p.click("#run");await p.fill("#stdin","25");await p.press("#stdin","Enter");await p.waitForSelector("#compile:enabled");require("assert").equal(await p.textContent("pre"),"25\n50")
await p.fill('#filename','HW1')
let dl=p.waitForEvent('download');await p.click('#save');let file=await dl;console.log(file.suggestedFilename(),require('fs').readFileSync(await file.path(),'utf8'))
await p.reload();await p.waitForSelector(".cm-content");console.log("restored",await p.inputValue("#filename"),await p.innerText(".cm-content"));await set('int main(){while(true){}}');await task('run')
}finally{await b.close()}
})()
