// Build only the public gallery, company pages and artwork.
import {readFileSync, writeFileSync, readdirSync, cpSync, existsSync, renameSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
cpSync('site','public',{recursive:true,filter:p=>!['site/api','site/vercel.json'].includes(p)})
renameSync('public/index.html','public/playground.html')
for(const dir of ['mascots','marks'])cpSync('art/'+dir,'public/'+dir,{recursive:true})
const rows=readdirSync('companies').sort().map(dir=>{
 const a=JSON.parse(read('companies/'+dir+'/company.json'))
 for(const key of ['file','logo'])if(a[key]&&!existsSync('public/'+a[key]))throw Error(a[key])
 return Object.fromEntries(['location','sources','index','company','sector','focus','website','mascot','file','logo','kind','source'].map(k=>[k,a[k]]))
})
const css=read('templates/halo.css').replace('FONT',readFileSync('site/stoke/BarlowCondensed_700Bold.ttf').toString('base64'))
const base=read('templates/base.html').replace('COUNT',rows.length).replace('</style>',css+
 'body>header a{color:inherit;text-decoration:none;margin:0}body>header a:hover{color:#002bff}body>header small{display:flex;gap:1.4em}dialog .world{background:#c8b1ff;color:#0c1122}dialog .world:hover{color:#000;background:white}@media(max-width:480px){body>header small{gap:10px;font-size:9px}nav input{width:42%}nav select{max-width:36%}}</style>')
 .replace('Industrial mascots &nbsp; / &nbsp; Vol. 01','<a href="/playground">Playground</a><a href="/stoke-space">Spaceville</a><a href="/updates">Updates</a>')
 .replace('ROWS',()=>JSON.stringify(rows).replaceAll('<','\\u003c'))
const logic=read('templates/halo.js')
 .replace('<div class="actions">','<div class="actions">${a.index===4?\'<a class="world" href="https://badger-collection.vercel.app/stoke-space#Launch">Enter Spaceville →</a>\':""}')
 .replace("$('.send').onclick=()=>{",`$('.send').onclick=async e=>{
 const btn=e.currentTarget
 btn.disabled=true
 try{
 const embed=async path=>{
  if(!path||path.startsWith('data:'))return path
  const r=await fetch(path)
  if(!r.ok)throw Error(path)
  const blob=await r.blob()
  return new Promise((resolve,reject)=>{let f=new FileReader();f.onload=()=>resolve(f.result);f.onerror=reject;f.readAsDataURL(blob)})
 }
 const profile={...a,file:await embed(a.file),logo:await embed(a.logo)}`)
 .replace('JSON.stringify([a])','JSON.stringify([profile])')
 .replace("+'-Profile.html')}","+'-Profile.html')}catch{btn.textContent='Retry profile ↓'}finally{btn.disabled=false}}")
writeFileSync('public/classic.html',base+logic)
writeFileSync('public/gallery.json', JSON.stringify(rows))
cpSync('shift/index.html','public/index.html')
console.log('Built',rows.length,'cards')

