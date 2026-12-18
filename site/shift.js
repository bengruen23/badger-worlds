const $=s=>document.querySelector(s),viewer=$('#viewer'),q=$('input'),sector=$('select'),content=$('#content'),modes=['collection','vault','world','terminal'],num=a=>('00'+a.index).slice(-3),slug=a=>'crew/'+num(a)+'-'+a.mascot.toLowerCase(),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let rows=[],filtered=[],mode='collection',active=null,news=[],archive={},view='front',lastMode='collection';
const feedNames={stoke:'Stoke Space',karman:'Karman Industries',fervo:'Fervo Energy'};
const facts=[
 ['Founders · Andy Lapsa and Tom Feldman','the-future-of-spaceflight-and-why-we-built-stoke'],
 ['Capital · $1B Series E initial close, Sep 2026','stoke-space-series-e'],
 ['Testing · Nova first-stage structural qualification','nova-stage-1-completes-proto-qualification-testing'],
 ['Contract · Defense Innovation Unit, 2024','stoke-awarded-contract-to-develop-critical-space-mobility-capabilities'],
 ['Customer · Planet multi-launch agreement','stoke-and-planet-announce-multi-launch-agreement']];
const link=(url,title)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+' ↗</a>';
function report(x){return '<a class="news" target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'"><small>'+esc(x.date)+' &nbsp; / &nbsp; '+feedNames[x.id]+(x.live?'':' · ARCHIVE')+'</small>'+esc(x.title)+' ↗</a>'}
async function signals(){
 try{archive=await (await fetch('backup.json')).json()}catch{}
 await Promise.all(Object.keys(feedNames).map(async id=>{
 let batch=archive[id]||[],live=false;
 try{let r=await (await fetch('/api/news?id='+id,{signal:AbortSignal.timeout(10000)})).json();if(r.rows?.length){batch=r.rows;live=true}}catch{}
 news.push(...batch.filter(x=>/^https:\/\//.test(x.url)&&x.title&&/^20\d\d-/.test(x.date)).map(x=>({...x,id,live})));
 news.sort((a,b)=>b.date.localeCompare(a.date));
 if(mode==='terminal'&&!active)draw();
 if(id==='stoke'){
 indicator();
 if($('#activity'))$('#activity').innerHTML=news.filter(x=>x.id===id).slice(0,2).map(report).join('')
 }
 }))
}
function foil(a,flip=false){
 return '<button class="foil" '+(flip?'aria-label="Flip '+esc(a.mascot)+' card" aria-pressed="false"':'data-index="'+a.index+'"')+'><span class="front"><small>BADGER &nbsp; / &nbsp; '+num(a)+'</small><img loading="lazy" alt="'+esc(a.mascot)+'" src="'+a.file+'"><b>'+esc(a.mascot)+'</b><strong>'+esc(a.company)+'</strong><small>'+esc(a.sector.toUpperCase())+'</small></span>'+(flip?'<span class="back"><small>FIELD NOTES &nbsp; / &nbsp; '+num(a)+'</small><b>'+esc(a.company)+'</b><span>'+esc(a.focus)+'</span>'+(a.index===4?'<span>Andy Lapsa + Tom Feldman</span><span>Kent, Washington · Founded 2019</span><span>$1B Series E initial close · Sep 2026</span><span>Nova · Stage 1 structural testing</span><span>DIU · Space mobility contract</span>':'<span>'+esc([a.sector,a.location].filter(Boolean).join(' · '))+'</span><span>'+esc(new URL(a.website).hostname)+'</span>')+'<small>↻ RETURN TO FRONT</small></span>':'')+'</button>'
}
function idle(a){let s=a.sector;return /Space|Aviation|Defense/.test(s)?'hoverjet':/Energy|Power|Nuclear|Batteries|Chips/.test(s)?'charge':/Maritime|Mining/.test(s)?'dive':/Mobility|Logistics/.test(s)?'patrol':'gear'}
function draw(){
 cancelRender();const term=q.value.trim().toLowerCase(),grid=mode==='collection'||mode==='vault';
 filtered=rows.filter(a=>(!sector.value||a.sector===sector.value)&&[a.company,a.mascot,a.focus,a.sector,a.location,num(a)].join(' ').toLowerCase().includes(term));
 $('#hero').hidden=mode!=='collection';$('#heading').textContent=mode[0].toUpperCase()+mode.slice(1);$('output').textContent=filtered.length+' / '+rows.length;
 document.querySelectorAll('nav a').forEach(el=>el.classList.toggle('active',el.hash==='#'+mode));
 content.className=grid?'grid '+mode:'';
 let signalsHTML=mode==='terminal'?'<div class="signals"><small>NEWSROOMS &nbsp; / &nbsp; STOKE · FERVO · KARMAN</small>'+news.filter(x=>(!sector.value||({stoke:'Space',fervo:'Energy',karman:'Energy'})[x.id]===sector.value)&&(x.title+' '+feedNames[x.id]).toLowerCase().includes(term)).slice(0,8).map(report).join('')+'</div>':'';
 if(!filtered.length){content.innerHTML=signalsHTML+'<div class="empty">No matching mascots. <button id="clear">Clear filters</button></div>';return}
 if(mode==='world'){content.innerHTML='<div class="world"><h2></h2><canvas aria-label="Drag to explore. Select a mascot for its card."></canvas></div><div class="actions"><button id="west">← Previous sector</button><button id="east">Next sector →</button><small>DRAG TO EXPLORE</small></div>';landscape(filtered);return}
 content.innerHTML=signalsHTML+filtered.map(a=>mode==='vault'?foil(a):mode==='terminal'?'<button class="row" data-index="'+a.index+'"><small>'+num(a)+'</small><img loading="lazy" src="'+a.file+'" alt=""><strong>'+esc(a.company)+'</strong><span>'+esc(a.sector)+'</span><em>'+esc(a.focus)+'</em>↗</button>':
 '<button data-index="'+a.index+'" class="unit" style="--idle:'+idle(a)+';--delay:-'+a.index%7*.4+'s;--speed:'+(1.35+a.index%6*.28)+'s"><small>'+num(a)+' / '+esc(a.mascot.toUpperCase())+'</small><img loading="lazy" alt="" src="'+a.file+'"><strong>'+esc(a.company)+'</strong><span class="k">'+esc(a.sector)+'</span></button>').join('');observeCards()
}
function visit(a){if(!a)return;location.hash=slug(a)}
function detail(a){
 view='front';viewer.innerHTML='<div class="bar"><button aria-label="Previous mascot" id="prev">←</button><small>BADGER &nbsp; / &nbsp; '+num(a)+' &nbsp; / &nbsp; '+esc(a.sector.toUpperCase())+'</small><button aria-label="Close" id="close">×</button></div><section class="detail"><div class="deck">'+foil(a,true)+'</div><article><small>NO. '+num(a)+' &nbsp; / &nbsp; '+esc(a.mascot.toUpperCase())+'</small><h2>'+esc(a.company)+'</h2><p>'+esc(a.focus)+'</p><div class="actions"><button class="primary" id="flip">Flip card ↻</button><button id="inspect">3D model</button><button id="next">Next →</button></div><div id="intel" hidden>'+(a.index===4?facts.map(([title,path])=>'<div class="news">'+link('https://www.stokespace.com/news/'+path,title)+'</div>').join(''):'<p>'+esc(a.sector)+' · '+esc(a.focus)+'</p>'+link(a.website,'Official company profile'))+'</div>'+(a.index===4?'<div id="activity">'+news.filter(x=>x.id==='stoke').slice(0,2).map(report).join('')+'</div>':'')+'<div class="actions">'+(a.index===4?'<button id="replay">Replay launch</button><a href="/stoke-space#Launch">Spaceville ↗</a>':'')+link(a.website,'Company')+'<a href="/classic.html#'+slug(a)+'">Card downloads ↓</a></div></article></section>';
 const intel=$('#intel');
 if(a.location)intel.insertAdjacentHTML('beforeend','<p>'+esc(a.location)+'</p>');
 for(let u of [...new Set(a.sources||[])].filter(u=>/^https:\/\//.test(u)&&!u.includes('r14now.com')&&u!==a.website).slice(0,3)){
 try{intel.insertAdjacentHTML('beforeend','<div class="news">'+link(u,new URL(u).hostname.replace('www.',''))+'</div>')}catch{}
 }
 batch(Math.floor((a.index-1)/10)).then(()=>{
 if(active!==a||!intel.isConnected)return;
 let lines=press.get(a.index)||[];if(lines.length)intel.insertAdjacentHTML('beforeend','<p>Recent press matches</p>'+lines.map(x=>'<div class="news"><small>'+esc(x.date)+'</small><br>'+link(x.url,x.title)+'</div>').join(''))
 });
 viewer.scrollTop=0;$('#close').onclick=exit;$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
 const card=$('.deck .foil'),flip=$('#flip'),inspect=$('#inspect');
 function reset(){cancelRender();$('#model')?.remove();$('#split')?.remove();card.hidden=false;inspect.textContent='3D model';view='front'}
 card.onclick=flip.onclick=()=>{if(view==='model')reset();tone(690,116);let back=card.classList.toggle('flipped');card.setAttribute('aria-pressed',back);$('#intel').hidden=!back;flip.textContent=back?'Front ↻':'Flip card ↻'};
 inspect.onclick=()=>{
 if(view==='model')return reset();
 if(card.classList.contains('flipped'))card.click();
 view='model';card.hidden=true;inspect.textContent='Card';card.insertAdjacentHTML('afterend','<canvas id="model"></canvas>');inspect.insertAdjacentHTML('afterend','<button id="split">Explode</button>');let split=false;
 $('#split').onclick=()=>{split=!split;tone(split?162:711,split?711:162);$('#split').textContent=split?'Assemble':'Explode'};renderModel($('#model'),a,()=>split)
 };
 if($('#replay'))$('#replay').onclick=()=>{cancelRender();sequence(a,()=>detail(a))};
 if(mode==='terminal')flip.click()
}
function move(step){let pool=filtered.includes(active)?filtered:rows;let a=pool[(pool.indexOf(active)+step+pool.length)%pool.length];if(a){history.replaceState(history.state,'','#'+slug(a));route()}}
function exit(){history.replaceState(null,'','#'+mode);route()}
function route(){
 stopFlight();cancelRender();let hash=location.hash.slice(1);active=rows.find(a=>slug(a)===hash);
 if(active){let a=active;document.title=a.company+' · Badger';if(!viewer.open)viewer.showModal();if(mode==='terminal'||(mode==='vault'&&a.index!==4))detail(a);else sequence(a,()=>detail(a));return}
 document.title='Badger — First Shift';viewer.close();viewer.innerHTML='';mode=modes.includes(hash)?hash:'collection';
 if(mode!==lastMode){q.value=sector.value='';window.scrollTo(0,0)}lastMode=mode;draw()
}
document.addEventListener('pointermove',e=>{let f=e.target.closest('.foil');if(!f||reduced.matches)return;let b=f.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;for(let [k,v]of Object.entries({rx:(.5-y)*21+'deg',ry:(x-.5)*22+'deg',x:100*x+'%',y:100*y+'%'}))f.style.setProperty('--'+k,v)});
document.addEventListener('pointerout',e=>{let f=e.target.closest('.foil');if(f&&!f.contains(e.relatedTarget))f.removeAttribute('style')});
content.onclick=e=>{let u=e.target.closest('[data-index]');if(u)visit(rows[+u.dataset.index-1]);if(e.target.id==='clear'){q.value=sector.value='';draw()}};
viewer.oncancel=e=>{e.preventDefault();exit()};document.onkeydown=e=>{if(active&&e.key.startsWith('Arrow')&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)};
document.addEventListener('click',e=>{if(e.target.closest('button,nav a'))tone(610,140,.055,.032,true)});
q.oninput=sector.onchange=draw;window.onhashchange=route;
fetch('gallery.json').then(r=>r.json()).then(list=>{rows=list;for(let s of [...new Set(rows.map(a=>a.sector))].sort())sector.add(new Option(s,s));$('#launch').onclick=()=>visit(rows[3]);route();signals()}).catch(e=>{console.error(e);content.innerHTML='<p>Collection unavailable. <a href="/classic.html">Open classic gallery →</a></p>'})
const press=new Map(),batches=new Map();
function indicator(){
 const fresh=new Set([...press.keys()]);
 if(news.some(n=>n.id==='stoke'&&n.live&&Date.now()-Date.parse(n.date)<30*86400000))fresh.add(4);
 for(let el of content.querySelectorAll('[data-index]'))if(fresh.has(+el.dataset.index)&&!el.querySelector('i'))el.insertAdjacentHTML('afterbegin','<i title="Recent coverage · last 30 days"></i>')
}
function batch(n){
 if(!batches.has(n))batches.set(n,fetch('/api/radar?batch='+n).then(r=>r.json()).then(r=>{
 for(let item of r.rows||[]){if(!press.has(item.index))press.set(item.index,[]);press.get(item.index).push(item)}
 indicator()
 }).catch(()=>{}));
 return batches.get(n)
}
const observeNews=new IntersectionObserver(entries=>{for(let item of entries)if(item.isIntersecting){batch(Math.floor((+item.target.dataset.index-1)/10));observeNews.unobserve(item.target)}});
function observeCards(){observeNews.disconnect();for(let el of content.querySelectorAll('[data-index]'))observeNews.observe(el);indicator()}
