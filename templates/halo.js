const palette=['#ffab42','#39d9ec','#8394ff','#be91ff','#6bd2ff','#f4ae57','#ff793e','#61e2cb','#8ed0ff','#efac72','#ce9cff','#60cbff']
const slug=a=>'crew/'+num(a.index)+'-'+a.mascot.toLowerCase()
function paint(c,img,a,color){
const g=c.getContext('2d'),W=c.width=1000,H=c.height=1400
function grad(x,y,X,Y,colors){let p=g.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>p.addColorStop(i/(colors.length-1),v));return p}
function box(x,y,w,h,r,fill){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()}
function text(t,x,y,font,fill,align='center',max=900){g.font=font;g.textAlign=align;g.fillStyle=fill;g.fillText(t,x,y,max)}
let metal=grad(0,0,W,H,['#fdfde8','#8ba9c4','#eef4f9',color,'#fffbdc','#8792bb','#c5f3fb','#fff0cb'])
box(0,0,W,H,50,metal);box(12,12,976,1376,42,'#081425');box(23,23,954,1354,34,metal);box(25,25,950,1350,33,'#081221')
g.save();g.clip()
let halo=g.createRadialGradient(500,580,20,500,580,675);halo.addColorStop(0,color+'bd');halo.addColorStop(.5,color+'60');halo.addColorStop(1,color+'00');g.fillStyle=halo;g.fillRect(0,0,W,H)
for(let i=0;i<200;i++){g.save();g.translate(500,570);g.rotate(i*Math.PI/100);g.fillStyle=i%5?'#ffffff25':'#ffffff55';g.fillRect(0,383,i%5?1:3,i%5?25:46);g.restore()}
for(let r of [292,319,338,350,355,371,435,441,453,465,479,492,509,528,549,574,601,631]){
g.beginPath();g.arc(500,570,r,0,2*Math.PI);g.strokeStyle=r===350?'#ffffed':r===355?color:'#ffffff39';g.lineWidth=r===350?7:r===355?5:1;g.shadowColor=color;g.shadowBlur=r===350?32:0;g.stroke();if(r===350){g.shadowBlur=60;g.stroke();g.stroke()}}
g.shadowBlur=0
g.fillStyle=grad(0,15,0,230,['#091426','#09142600']);g.fillRect(0,0,W,250)
text('B A D G E R',61,99,'bold 36px Arial','#fff','left');text('FIRST SHIFT     /     '+num(a.index),935,98,'bold 31px monospace','#fff','right')
g.save();g.beginPath();g.roundRect(75,174,850,855,26);g.clip();g.drawImage(img,75,174,850,850);g.restore()
g.fillStyle=grad(0,874,0,1060,['#08122100','#081221']);g.fillRect(0,874,W,205)
g.fillStyle='#081221';g.fillRect(0,1060,W,360)
text(a.mascot.toUpperCase(),500,1152,'224px Shift',grad(0,1000,0,1160,['#fffbe9','#f5f7f8','#bbcddb']),'center',836)
text(a.company.toUpperCase(),500,1229,'bold 42px Arial','#fff','center',835)
g.fillStyle=metal;g.fillRect(68,1271,864,2)
text(a.sector.toUpperCase(),68,1333,'bold 28px monospace',color,'left',535);text('BDG     ★ ★ ★',931,1333,'bold 27px monospace','#d4e2ef','right')
g.restore()
}
function openAt(i,init=false){
idx=(i+shown.length)%shown.length
const a=shown[idx],prev=shown[(idx+shown.length-1)%shown.length],next=shown[(idx+1)%shown.length],color=palette[(a.index-1)%12]
if(!init){if(d.open)history.replaceState(history.state,'','#'+slug(a));else history.pushState({inside:true},'','#'+slug(a))}
document.title=a.mascot+' · '+a.company+' — First Shift'
d.style.setProperty('--accent',color);d.style.setProperty('--aura',color+'3d')
d.innerHTML=`<header><b>BADGER</b><small>FIRST SHIFT &nbsp; / &nbsp; COLLECTION 01</small><button class="exit">Collection &nbsp; ×</button></header><section><div class="stage"><button class="tilt" aria-label="Flip ${a.mascot} card" aria-pressed="false"><span class="spin"><span class="face"><canvas></canvas></span><span class="reverse"><small>BADGER / 01 · ${num(a.index)}</small>${a.logo?`<img src="${a.logo}" alt="${a.company}">`:""}<span>${a.company}</span><small>${a.kind} • ${a.sector}</small></span></span></button><button class="hint">↻ &nbsp; Flip card</button></div><article><small class="serial">No. ${num(a.index)} &nbsp; / &nbsp; ${a.sector}</small><h2>${a.company}</h2><h3>${a.mascot}</h3><p>${a.focus}</p><div class="actions"><button class="save" disabled>Save card ↓</button><button class="send">Save profile ↓</button></div><div class="links"><a href="${a.website}" target="_blank" rel="noopener">Company site →</a>${a.logo?`<a href="${a.source}" target="_blank" rel="noopener">${a.kind} →</a>`:""}<a href="${a.file}" download="${a.mascot}.png">Original PNG ↓</a></div></article></section><footer><button class="prev">← <img src="${prev.file}" alt="">${prev.mascot}</button><small>${idx+1} / ${shown.length}</small><button class="next">${next.mascot}<img src="${next.file}" alt=""> →</button></footer>`
if(!d.open)d.showModal()
d.scrollTop=0
if(data.length===1){$('.exit').classList.add('solo');$('dialog footer').classList.add('solo')}
$('.exit').onclick=closeCard
$('.next').onclick=()=>openAt(idx+1);$('.prev').onclick=()=>openAt(idx-1)
let b=$('.tilt'),c=$('canvas'),pic=new Image(),save=$('.save')
pic.src=a.file
Promise.all([pic.decode(),document.fonts.load('224px Shift')]).then(()=>{paint(c,pic,a,color);save.disabled=false})
function download(url,file){let link=document.createElement('a');link.href=url;link.download=file;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
save.onclick=()=>c.toBlob(blob=>download(URL.createObjectURL(blob),'BDG-'+num(a.index)+'-'+a.mascot+'.png'))
$('.send').onclick=()=>{
const page=basePage+JSON.stringify([a]) + restPage
download(URL.createObjectURL(new Blob([page],{type:'text/html'})),a.mascot+'-Profile.html')}
b.onclick=$('.hint').onclick=()=>b.setAttribute('aria-pressed',b.classList.toggle('turned'))
b.onpointermove=e=>{let r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
b.style.setProperty('--x',x*100+'%');b.style.setProperty('--y',y*100+'%')
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)b.style.transform='rotateY('+(x-.5)*23+'deg) rotateX('+(0.5-y)*21+'deg)'}
b.onpointerleave=b.onpointercancel=()=>b.style.transform=''
}
const code=document.currentScript.textContent
const basePage='<!DOCTYPE html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>'+$('style').textContent+'</style><input hidden><select hidden></select><button id=reset hidden></button><main hidden></main><output hidden></output><dialog></dialog><script>const data='
const restPage=code.slice(code.indexOf('],$=s=>document')+1)+'</scr'+'ipt>'
function closeCard(){if(data.length===1)return;if(history.state?.inside)history.back();else{history.replaceState(null,'',location.href.split('#')[0]);route()}}
function route(){let a=data.find(a=>slug(a)===location.hash.slice(1))||(data.length===1?data[0]:null)
if(a){if(!shown.includes(a)){s.value=q.value='';render()}openAt(shown.indexOf(a),true)}else{d.close();d.innerHTML='';document.title='Badger • First Shift'}}
d.oncancel=e=>{e.preventDefault();closeCard()}
window.onhashchange=route
document.onkeydown=e=>{if(d.open&&['ArrowLeft','ArrowRight'].includes(e.key))openAt(idx+(e.key==='ArrowLeft'?-1:1))}
q.oninput=s.onchange=render;$('#reset').onclick=()=>{q.value=s.value='';render()};render();route()
</script>
