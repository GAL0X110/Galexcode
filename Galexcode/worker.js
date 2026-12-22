import {createToolchain,compilerDiagnostics,CLANG_DRIVER_DEFAULT_ARGS} from '@live-codes/clang-wasm/toolchain'
let tool, last, artifact
// Unbuffer stdout so prompts without a newline are visible before a read.
// Keep user diagnostics and downloaded sources unchanged.
const setup = '\n\n#line 1 "galex-console"\n#include <stdio.h>\n__attribute__((constructor)) static void __galex_init(){setbuf(stdout,nullptr);}\n'
let resolveRead
onmessage=async ({data:{code,line,run}})=>{
 if(line!==undefined){resolveRead?.(line);return}
 try{
  tool ||= await createToolchain({baseUrl:new URL('./',location.href),onProgress:p=>postMessage({phase:'Loading '+Math.round(p*100)+'%'})})
  if(code!==last){
   postMessage({phase:'Compiling…'})
   const {result,error,raw}=await tool.captureCompilerOutput(()=>tool.runtime.compileArtifact(code+setup,{language:'CPP',fileName:'main.cpp',compileArgs:[...CLANG_DRIVER_DEFAULT_ARGS,'-std=gnu++17']}))
   if(error)throw Error(compilerDiagnostics(raw).join('\n')||error.message)
   artifact=result;last=code
  }
  if(!run)return postMessage({output:'Compiled successfully.'})
  postMessage({phase:'Running…'})
  const live=typeof WebAssembly.Suspending==='function' && typeof WebAssembly.promising==='function'
  const lines=[], needLine=Symbol()
  // For engines without JSPI, replay this in-memory WASI program up to the next read.
  for(;;){
   let output='', index=0
   function write(s){
    output+=s
    if(output.length>100000)throw Error('Console limit exceeded (100 KB).')
   }
   async function ask(){
    postMessage({waiting:true,output})
    const value=await new Promise(resolve=>{resolveRead=resolve})
    resolveRead=null
    write(value)
    return value
   }
   function stdin(){
    if(live)return ask()
    if(index===lines.length)throw needLine
    const value=lines[index++]
    write(value)
    return value
   }
   try{
    const {exitCode}=await tool.execute(artifact,{args:[],stdin,stdout:write,stderr:write})
    postMessage({output,exitCode})
    break
   }catch(e){
    if(e!==needLine)throw e
    lines.push(await ask())
   }
  }
 }catch(e){postMessage({error:e.message||String(e)})}
}
