const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function gate(auto){
 document.body.className='entry'
 document.title='Booster · Stoke Space — Badger'
 main.innerHTML=`<section class="ticket">
 <div class="lathe"></div><div class="letters" aria-hidden="true"><span>STOKE</span><span>SPACE</span></div>
 <div class="rail"><a href="/">← &nbsp; Badger</a><span>First Shift &nbsp; / &nbsp; 004</span></div>
 <div class="carrier">${card()}</div>
 <button class="enter">Enter Stoke Spaceville &nbsp; →</button>
 <button class="skip" onclick="go('Explore')">Skip to research</button>
 </section>`
 let stage=$('.ticket'),b=$('.halo'),loading=attach(),busy=false
 b.ariaLabel='Enter Stoke Spaceville with Booster'
 b.removeAttribute('aria-pressed')
 async function launch(){
  if(busy||!stage.isConnected)return
  busy=true
  if(!still()){
   await loading.catch(()=>{})
   stage.classList.add('firing')
   await new Promise(r=>setTimeout(r,1770))
  }
  if(!stage.isConnected)return
  if(auto){history.replaceState(null,'',location.pathname+'#Spaceville');route()}else go('Spaceville')
 }
 b.onclick=$('.enter').onclick=launch
 if(auto&&!still())loading.then(()=>setTimeout(launch,1050))
}
function port(){
 document.body.className='town'
 document.title='Stoke Spaceville — Badger'
 const stops=[[51,70,'Hangar','Atlas/0'],[62,64,'Radio','Terminal'],[76.7,40,'Pathfinder','Atlas/4'],[88.6,21,'Launch complex','Atlas/2']]
 main.innerHTML=`<section class="waterfront">
 <div class="bay"><div class="coast"><i class="trail"></i>
 ${stops.map(([x,y,label,to])=>`<button class="pin" style="left:${x}%;top:${y}%" onclick="go('${to}')"><b>${label}</b></button>`).join('')}
 ${[[69.2,38],[78.9,31.5],[88.6,19.5],[92.8,34]].map(([x,y],i)=>`<i class="beacon" style="left:${x}%;top:${y}%;animation-delay:-${i*.4}s"></i>`).join('')}
 </div></div>
 <div class="rail"><a href="/">← &nbsp; Badger</a><button onclick="go('')">Replay card ↻</button></div>
 <div class="post"><em>Greetings from</em><h1>Stoke<br>Spaceville</h1></div>
 <div class="crew">${person(0)+person(1)}</div>
 <div class="pan"><button aria-label="Pan left" onclick="panBy(-1)">←</button><button aria-label="Pan right" onclick="panBy(1)">→</button></div>
 <div class="dock">${modes.slice(1).map((k,i)=>`<button onclick="go('${k}')"><small>0${i+1}</small> ${i===0?'Overview':k}</button>`).join('')}</div>
 </section>`
 let bay=$('.bay'),start
 bay.scrollLeft=innerWidth<720 ? bay.scrollWidth*.824-bay.clientWidth*.5 : (bay.scrollWidth-bay.clientWidth)*.96
 bay.onpointerdown=e=>{if(e.pointerType==='mouse'&&!e.target.closest('button')){bay.setPointerCapture(e.pointerId);start=bay.scrollLeft+e.clientX}}
 bay.onpointermove=e=>{if(bay.hasPointerCapture(e.pointerId)&&e.pointerType==='mouse'&&start!=null)bay.scrollLeft=start-e.clientX}
 bay.onlostpointercapture=()=>start=null
}
function panBy(d){$('.bay').scrollBy({left:innerWidth*.55*d,behavior:still()?'instant':'smooth'})}
