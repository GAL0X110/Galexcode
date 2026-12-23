import {EditorState} from '@codemirror/state'
import {EditorView,lineNumbers,highlightActiveLine,highlightActiveLineGutter,keymap,drawSelection} from '@codemirror/view'
import {history,defaultKeymap,historyKeymap,indentWithTab} from '@codemirror/commands'
import {cpp} from '@codemirror/lang-cpp'
import {indentUnit,syntaxHighlighting,HighlightStyle,bracketMatching} from '@codemirror/language'
import {closeBrackets,closeBracketsKeymap} from '@codemirror/autocomplete'
import {tags as t} from '@lezer/highlight'
const $=id=>document.getElementById(id)
const name=$('filename'),status=$('status'),out=$('out')
const read=k=>{try{return localStorage.getItem(k)}catch{}}
function store(k,v){try{localStorage.setItem(k,v)}catch{}}
const initial=`#include <iostream>
using namespace std;

int main() {
    // Your code starts here
    cout << "Hello, Galaxy!";

    return 0;
}`
function update(state){
 const head=state.selection.main.head,line=state.doc.lineAt(head)
 $('pos').textContent='Ln '+line.number+', Col '+(head-line.from+1)
 $('editor').parentNode.classList.toggle('long',state.doc.lines*26+85>$('editor').clientHeight)
}
import {editorTools,bindTools,markErrors} from './tools.js'
const view=new EditorView({parent:$('editor'),doc:read('code')??initial,extensions:[
 cpp(),editorTools,indentUnit.of('    '),EditorState.tabSize.of(4),EditorView.lineWrapping,history(),lineNumbers(),highlightActiveLine(),highlightActiveLineGutter(),drawSelection(),bracketMatching(),closeBrackets(),
 keymap.of([...closeBracketsKeymap,...defaultKeymap,...historyKeymap,indentWithTab]),
 EditorView.contentAttributes.of({autocapitalize:'off',autocorrect:'off','aria-label':'C++ editor'}),
 EditorView.updateListener.of(u=>{if(u.docChanged)store('code',u.state.doc.toString());if(u.selectionSet||u.docChanged)update(u.state)}),
 syntaxHighlighting(HighlightStyle.define([
 {tag:[t.keyword,t.modifier,t.processingInstruction,t.definitionKeyword],color:'#ffda41'},
 {tag:[t.typeName,t.standard(t.typeName)],color:'#7ed5ff'},
 {tag:[t.string,t.angleBracket],color:'#99e6b5'},
 {tag:t.comment,color:'#939697',fontStyle:'italic'},
 {tag:[t.function(t.variableName),t.function(t.definition(t.variableName))],color:'#ffda91'},
 {tag:[t.number,t.bool],color:'#ffab87'},
 {tag:t.operator,color:'#89caff'}
 ]))
]})
new ResizeObserver(()=>update(view.state)).observe($('editor'))
name.value=read('name')||'main.cpp'
function size(){name.style.width=(Math.ceil(Object.assign(document.createElement('canvas').getContext('2d'),{font:getComputedStyle(name).font||'600 14px Inter'}).measureText(name.value).width)+5)+'px'}
name.oninput=size;document.fonts.ready.then(size);size()
function normalize(){
 name.value=(name.value.trim().replace(/[\\/:*?"<>|]/g,'_').replace(/(\.cpp)+$/i,'')||'main')+'.cpp'
 store('name',name.value);size()
}
name.onblur=normalize;name.onkeydown=e=>{if(e.key==='Enter')name.blur()}
$('save').onclick=()=>{
 normalize()
 if(window.GalexAndroid)return window.GalexAndroid.save(name.value,view.state.doc.toString())
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([view.state.doc.toString()],{type:'application/octet-stream'}))
 a.download=name.value;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const input=$('stdin'),panel=$('console'),aside=document.querySelector('aside')
const button=$('run'),label=button.lastChild
let worker,timer,cancel,send
bindTools(view,(file,text)=>{
 cancel?.()
 name.value=file.replace(/\.(cpp|cc|cxx|c|h|hpp|txt)$/i,'')
 normalize()
 view.dispatch({changes:{from:0,to:view.state.doc.length,insert:text},selection:{anchor:0},scrollIntoView:true})
 show('')
})
function show(text,waiting=false){
 out.textContent=text
 input.hidden=!waiting
 aside.classList.toggle('waiting',waiting)
 input.value=''
 input.style.width='8ch'
 panel.scrollTop=panel.scrollHeight
 if(waiting)input.focus()
}
aside.onclick=()=>{if(!input.hidden)input.focus()}
input.oninput=()=>{input.style.width=Math.max(8,input.value.length+2)+'ch';panel.scrollTop=panel.scrollHeight}
panel.onsubmit=e=>{e.preventDefault();submitLine()}
input.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submitLine()}
}
function submitLine(){
 if(send){
  const line=input.value.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15))+'\n'
  send(line)
 }
}
function task(run){
 view.contentDOM.blur()
 const code=view.state.doc.toString()
 markErrors(view,'')
 $('compile').disabled=true
 label.textContent='Stop'
 function done(message,bad=false){
  clearTimeout(timer);send=cancel=null
  status.textContent=bad?'Error':'Ready';status.className=out.className=bad?'bad':''
  show(message)
  if(bad)panel.scrollTop=0
  $('compile').disabled=false
  label.textContent='Run'
 }
 function fail(msg,bad=true){worker?.terminate();worker=null;done(msg,bad)}
 cancel=()=>fail('Stopped.',false)
 function progress(s){
  clearTimeout(timer)
  const running=s==='Running…'
  status.className='busy';status.textContent=running?'Running':s;out.className=''
  if(!running)show('')
  timer=setTimeout(()=>fail(running?'Execution stopped after 5 seconds.':'Compiler timed out.'),running?5000:120000)
 }
 progress(worker?'Compiling…':'Loading…')
 try{
 worker ||= new Worker('worker.js')
 worker.onerror=e=>fail(e.message||'Cannot load compiler. Please reload.')
 worker.onmessage=({data:d})=>{
  if(d.phase)return progress(d.phase)
  if(d.waiting){
   clearTimeout(timer)
   status.textContent='Waiting'
   send=line=>{
    send=null
    show(d.output+line)
    progress('Running…')
    worker.postMessage({line})
   }
   show(d.output,true)
   return
  }
  if(d.error&&view.state.doc.toString()===code)markErrors(view,d.error)
  if(d.error)return done(d.error.replaceAll('main.cpp',()=>name.value),true)
  if(d.exitCode)return done(d.output+'\nExit code '+d.exitCode,true)
  done(d.output)
 }
 worker.postMessage({code,run})
 }catch(e){fail(e.message)}
}
$('compile').onclick=()=>task(false)
button.onclick=()=>cancel?cancel():task(true)
import './sky.js'
