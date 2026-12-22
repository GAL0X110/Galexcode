const {chromium}=require('playwright'), assert=require('assert'),fs=require('fs');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
await p.route('**/*',r=>{
let u =new URL(r.request().url())
if(u.hostname!='appassets.androidplatform.net')return r.abort()
if(process.argv[2] && u.pathname==='/worker.js')return r.fulfill({contentType:'application/javascript',body:'WebAssembly.Suspending=undefined;'+fs.readFileSync('check/assets/web/worker.js','utf8')})
return r.fulfill({path:'check/assets/web'+u.pathname,contentType:u.pathname.endsWith('.gz')?'application/octet-stream':undefined})
})
await p.addInitScript(()=>window.GalexAndroid={save:(name,code)=>window.saved={name,code}})
await p.goto('https://appassets.androidplatform.net/index.html')
await p.waitForSelector('.cm-content')
await p.click('#save')
const saved=await p.evaluate(()=>window.saved)
assert.equal(saved.name,'main.cpp')
assert(saved.code.includes("Hello, Galaxy!"))
p.setDefaultTimeout(90000)
p.on('pageerror',console.log)
p.on('console',m=>console.log(m.text().slice(0,200)))
const set=async(code)=>{
await p.locator('.cm-content').focus()
await p.keyboard.press('Control+a');await p.keyboard.insertText(code)
}
const ready=()=>p.waitForSelector('#compile:enabled')
const wait=async()=>{
await p.waitForFunction(()=>!document.querySelector('#stdin').hidden||!document.querySelector('#compile').disabled)
console.log(await p.textContent('pre'))
assert(await p.isVisible('#stdin'))
}
const send=async s=>{await p.fill('#stdin',s);await p.press('#stdin','Enter')}
await set(`#include <stdio.h>
int main(){
 int a,b,c;
 printf("Hi : ");
 scanf("%d%d%d",&a,&b,&c);
 printf("%d %d %d",a,b,c);
 return 0;
}`)
await p.click('#run');await wait()
assert.equal(await p.textContent('pre'),'Hi : ')
await p.waitForTimeout(5500)
await send('۱۲ ۳ ۴');await ready()
console.log(await p.textContent('pre'))
assert.equal(await p.textContent('pre'),'Hi : 12 3 4\n12 3 4')
await p.click('#run');await wait()
await send('1');await wait();await send('2');await wait();await send('3');await ready()
assert.equal(await p.textContent('pre'),'Hi : 1\n2\n3\n1 2 3')
await p.screenshot({path:'terminal.png'})
await set('#include <iostream>\nint main(){int a;std::cin>>a;std::cout<<a*2;}')
await p.click('#run');await wait();assert.equal(await p.textContent('pre'),'');await send('21');await ready()
assert.equal(await p.textContent('pre'),'21\n42')
await p.click('#run');await wait();await p.click('#run');await ready()
console.log('PASS')
}finally{await b.close()}
})()
