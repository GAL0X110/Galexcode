import {StateEffect,StateField} from '@codemirror/state'
import {Decoration,EditorView} from '@codemirror/view'
import {autocompletion,completeFromList,ifNotIn,insertBracket} from '@codemirror/autocomplete'
import {indentOnInput} from '@codemirror/language'
import {indentMore} from '@codemirror/commands'
const $=id=>document.getElementById(id)
const errors=StateEffect.define()
const marks=StateField.define({
 create:()=>Decoration.none,
 update(value,tr){
  if(tr.docChanged)return Decoration.none
  for(const effect of tr.effects)if(effect.is(errors))return effect.value
  return value
 },
 provide:f=>EditorView.decorations.from(f)
})
export function markErrors(view,raw){
 const found=[], seen=new Set()
 let first
 for(const m of raw.matchAll(/main\.cpp:(\d+):(\d+): (?:fatal )?error:/g)){
  const n=Number(m[1])
  if(!n||n>view.state.doc.lines||seen.has(n))continue
  seen.add(n)
  const line=view.state.doc.line(n)
  first??=line.from
  found.push(Decoration.line({class:'compile-error'}).range(line.from))
 }
 view.dispatch({effects:[errors.of(Decoration.set(found,true)),...(first==null?[]:[EditorView.scrollIntoView(first,{y:'center'})])]})
}
const suggest=completeFromList('printf scanf puts getchar putchar getline cout cin cerr endl string vector int main double float bool char long void auto unsigned const return if else for while switch case break continue include namespace using std sort min max size push_back sizeof sqrt pow abs'.split(' '))
export const editorTools=[marks,indentOnInput(),autocompletion({activateOnTypingDelay:120,maxRenderedOptions:5,icons:false,override:[ifNotIn(['String','LineComment','BlockComment','CharLiteral'],ctx=>{
 if(!ctx.explicit&&!ctx.matchBefore(/[a-zA-Z_]\w+$/))return null
 return suggest(ctx)
})]})]
let timeout
function toast(t){
 $('toast').textContent=t;$('toast').hidden=false
 clearTimeout(timeout);timeout=setTimeout(()=>$('toast').hidden=true,2000)
}
export function bindTools(view,open){
 const keys=$('keys')
 for(const button of document.querySelectorAll('nav button,.tools button'))button.addEventListener('mousedown',e=>{if(view.hasFocus)e.preventDefault()})
 for(const ch of '(){}[];"<>\'=#&|%:+-*/_⇥'){
  const key=document.createElement('button')
  key.textContent=ch
  key.onmousedown=e=>e.preventDefault()
  key.onclick=()=>{
   view.focus()
   if(ch==='⇥')return indentMore(view)
   const tr=insertBracket(view.state,ch)
   if(tr)view.dispatch(tr)
   else view.dispatch(view.state.replaceSelection(ch),{userEvent:'input.type',scrollIntoView:true})
  }
  keys.append(key)
 }
 view.contentDOM.addEventListener('focus',()=>{keys.hidden=false;document.body.classList.add('typing')})
 view.contentDOM.addEventListener('blur',()=>{keys.hidden=true;document.body.classList.remove('typing')})
 $('copy').onclick=async()=>{
  const text=view.state.doc.toString()
  try{
   if(window.GalexAndroid?.copy)window.GalexAndroid.copy(text)
   else await navigator.clipboard.writeText(text)
   toast('Copied')
  }catch{toast('Copy failed')}
 }
 $('open').onclick=()=>window.GalexAndroid?.openFile?window.GalexAndroid.openFile():$('picker').click()
 window.loadSource=(name,bytes)=>{
  try{
   if(!/\.(cpp|cc|cxx|c|h|hpp|txt)$/i.test(name)||bytes.length>524288)throw Error()
   const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
   if(text.includes('\0'))throw Error()
   if(view.state.doc.length&&text!==view.state.doc.toString()&&!confirm('کد فعلی با فایل جدید جایگزین شود؟ اگر لازم داری اول Save بزن.'))return
   open(name,text)
  }catch{toast('Select a UTF-8 source file up to 512 KB')}
 }
 $('picker').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{window.loadSource(file.name,new Uint8Array(await file.slice(0,524289).arrayBuffer()))}catch{toast('Open failed')}
 }
}
