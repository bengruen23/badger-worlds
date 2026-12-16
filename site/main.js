const data=[
['Fervo Energy','Digby','Geothermal power','Houston, TX','Fervo drills horizontal wells deep into hot rock, circulating water through the rock to bring heat back to the surface for electricity generation.','Geothermal mole','fervoenergy.com','#12635c','#9ee8d6','https://fervoenergy.com/feed/'],
['Karman Industries','Kelvin','Thermal systems','Los Angeles, CA','Karman uses carbon dioxide as a refrigerant to move heat out of data centers and deliver high-temperature heat for industrial processes.','Industrial salamander','www.karmanindustries.com','#9b371e','#ffbd76','https://www.karmanindustries.com/newsroom'],
['Stoke Space','Booster','Spaceflight','Kent, WA','Stoke is building Nova, a rocket designed to return both stages to Earth for reuse. A regeneratively cooled heat shield protects the upper stage during reentry.','Rocket-powered penguin','www.stokespace.com','#273b9a','#a8c8ff','https://www.stokespace.com/news']
].map(([name,pet,sector,city,about,species,host,ink,light,source],i)=>({name,pet,sector,city,about,species,host,ink,light,source,i,id:name.split(' ')[0].toLowerCase(),path:'/'+name.toLowerCase().replace(' ','-')}))
const $=s=>document.querySelector(s),page=location.pathname.replace(/\/$/,'')||'/',d=data.find(x=>x.path===page),updates=page==='/updates'
$('nav a'+(updates?':last-child':':first-child')).className='on'
function scene(c){
let lines=''
for(let i=0;i<48;i++)lines+='<path d="M180 210L168 -90H192Z" fill="white" opacity=".19" transform="rotate('+i*7.5+' 180 210)"/>'
for(let i=0;i<24;i++)lines+='<circle cx="180" cy="210" r="'+(85+i*5)+'" fill="none" stroke="white" stroke-opacity=".33" stroke-width=".8"/>'
return '<svg class="rays" viewBox="0 0 360 460">'+lines+'</svg>'
}
function card(c){
const contents=`<div class="foil ${c.id}" style="--ink:${c.ink};--light:${c.light}"><div class="art">${scene(c)}
<div class="serial"><span>✦ BDG &nbsp; / &nbsp; 00${c.i+1}</span><span>★ ★ ★</span></div>
<div class="sprite"><img alt="${c.species}" src="/${c.pet.toLowerCase()}.webp">${Array.from({length:9},(_,i)=>`<i style="--n:${i};--dx:${Math.sin(i*5)*64}px"></i>`).join('')}</div>
<b class="star">✦</b><b class="star two">✦</b><b class="star three">✦</b>
<div class="caption"><strong>${c.pet}</strong><span>${c.name}</span></div>
</div></div>`
return `<button class="tilt" aria-label="Play ${c.pet}’s animation">${contents}</button>`
}
function news(c){return `<section id="${c.id}"><div class="newshead"><h2>${updates?'<a href="'+c.path+'">'+c.name+' →</a>':'Company updates'}</h2><small>Checking source…</small></div><div class="rows"></div></section>`}
if(d){
document.title=d.name+' · '+d.pet+' — Badger'
$('main').innerHTML=`<div class="bar"><a href="/">← Collection</a><a href="${data[(d.i+1)%3].path}">Next · ${data[(d.i+1)%3].name} →</a></div><div class="profile"><aside>${card(d)}<div class="action">Tap to animate &nbsp; / &nbsp; <a download="${d.pet}.webp" href="/${d.pet.toLowerCase()}.webp">Save mascot ↓</a></div></aside><div><div class="kicker">${d.sector} &nbsp;·&nbsp; ${d.city}</div><h1>${d.name}</h1><p>${d.about}</p><a class="website" href="https://${d.host}" target="_blank" rel="noopener">Visit website →</a>${news(d)}</div></div>`
 }else if(updates) $('main').innerHTML='<div class="all">'+data.map(news).join('')+'</div>'
else{
document.body.classList.add('gallery')
$('main').innerHTML=defs+'<div class="lineup">'+data.map(stage).join('')+'</div>'
document.querySelectorAll('.actor').forEach((el,i)=>{
animate(el,i)
el.onclick=()=>{if(i===2)location.assign('/stoke-space#Launch');else showCard(data[i])}
})
}
function showCard(c){
const dialog=$('dialog')
dialog.innerHTML='<button class="close" aria-label="Close card">×</button>'+card(c)+'<a class="visit" href="'+c.path+'">'+c.name+' →</a>'
dialog.showModal()
dialog.querySelector('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
bind(dialog.querySelector('.tilt'))
}
document.querySelectorAll('.tilt').forEach(bind)
function bind(a){
const f=a.firstElementChild
a.onpointermove=e=>{let r=a.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
f.style.setProperty('--x',100*x+'%');f.style.setProperty('--y',100*y+'%')
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)f.style.transform='rotateY('+(x-.5)*27+'deg) rotateX('+(0.5-y)*25+'deg) scale(1.026)'}
a.onpointerleave=a.onpointercancel=()=>f.removeAttribute('data-active')|| (f.style.transform='')
a.onclick=()=>{f.classList.remove('play');void f.offsetWidth;f.classList.add('play')}
}
async function refresh(c){
const box=$('#'+c.id),status=box.querySelector('small'),rows=box.querySelector('.rows')
let items
try{let r=await fetch('/api/news?id='+c.id,{signal:AbortSignal.timeout(12000)});let j=await r.json();if(!j.rows?.length)throw Error()
items=j.rows;status.textContent='Checked '+new Date(j.checked).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});status.className='ok'
}catch{status.className='';if(rows.children.length){status.textContent='Offline · cached';return}
status.textContent='Archive · Dec 15, 2026';items=(await (await fetch('/backup.json')).json())[c.id]}
rows.replaceChildren(...items.map(m=>{let a=document.createElement('a');a.href=m.url;a.target='_blank';a.rel='noopener';a.innerHTML='<time></time><span></span><b>→</b>';a.querySelector('time').textContent=new Date(m.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});a.querySelector('span').textContent=m.title;return a}))
}
if(d||updates){let run=()=> (d?[d]:data).forEach(refresh);run();setInterval(run,900000)}
