const clamp=n=>Math.min(1,Math.max(0,n)),smooth=n=>clamp(n)**2*(3-2*clamp(n));
let soundOn=false,audio,stopFlight=()=>{};
function tone(a,b,d=.12,vol=.055,noise=false){
 if(!soundOn||!audio)return;
 let o=noise?audio.createBufferSource():audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 if(noise){let buf=audio.createBuffer(1,audio.sampleRate*d,audio.sampleRate),v=buf.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=2*Math.random()-1;o.buffer=buf;let f=audio.createBiquadFilter();f.frequency.value=a;f.frequency.exponentialRampToValueAtTime(b,t+d);o.connect(f);f.connect(g)}
 else{o.frequency.value=a;o.frequency.exponentialRampToValueAtTime(b,t+d);o.connect(g)}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.04,d/4));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 g.connect(audio.destination);o.start();o.stop(t+d)
}
const audioButton=document.querySelector('#sound');
audioButton.onclick=()=>{audio??=new AudioContext();soundOn=!soundOn;audioButton.setAttribute('aria-pressed',soundOn);audioButton.lastChild.textContent=soundOn?' SOUND ON':' SOUND OFF';if(soundOn){audio.resume();tone(200,680)}else audio.suspend()};
const pilot=new Image();pilot.src='booster.webp';
const {sin,cos,PI,random}=Math;
function sequence(a,done){
 stopFlight();if(reduced.matches)return done();
 const special=a.index===4;
 viewer.innerHTML='<canvas id="scene"></canvas><button class="skip">Skip →</button>';
 const c=viewer.firstChild,g=c.getContext('2d'),W=c.width=Math.min(1700,innerWidth*1.4),H=c.height=W*innerHeight/innerWidth,S=Math.min(W*.79,H*.69),cx=W/2,cy=H/2;
 let raf,dead=false,start=0,phase=-1;
 const finish=()=>{if(dead)return;stopFlight();done()};
 stopFlight=()=>{dead=true;cancelAnimationFrame(raf)};viewer.lastChild.onclick=finish;viewer.lastChild.focus();
 const sprite=new Image();sprite.src=a.file;
 function cut(path,reverse){
 const part=document.createElement('canvas');part.width=part.height=840;let ctx=part.getContext('2d'),mask=new Path2D(path);if(reverse)mask.rect(0,0,840,840);ctx.clip(mask,'evenodd');ctx.drawImage(pilot,0,0);return part
 }
 let body,feet;
 const sparks=Array.from({length:4200},(_,i)=>{
 let side=i%4,q=random()-.5,u=side<2?q:(side===2?-.5:.5),v=side>=2?q:(side===0?-.5:.5);
 return [random()*6.28,random(),random(),u*S*.76,v*S*1.064]
 });
 const clouds=Array.from({length:115},()=>[random()*2-1,random(),random()]);
 function glow(x,y,r,color,k){
 let gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,color+'00');g.globalAlpha=clamp(k);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1
 }
 function frame(now){
 if(dead)return;
 if(!start)start=now;
 let t=(now-start)/1000;
 if(t>(special?5.1:1.05))return finish();
 raf=requestAnimationFrame(frame);
 let stage=special?(t<1.52?0:t<2.34?1:t<3.32?2:3):3;
 if(stage!==phase){
 phase=stage;
 if(phase===0)tone(95,38,.32);
 if(phase===1){tone(80,750,1.3,.07);tone(200,2400,1.2,.24,true)}
 if(phase===2){tone(85,24,1.9,.24);tone(4600,130,2.2,.65,true)}
 if(phase===3){tone(140,36,.74,.22);tone(1600,400,.8,.08,true)}
 }
 g.fillStyle='#01030a';g.fillRect(0,0,W,H);
 let jet=clamp((t-2.34)/.92)**2,lift=smooth((t-1.48)/.94),blast=special?(t-3.32)/1.78:t/1.05;
 for(let i=0;i<510;i++){let [u,v,r]=sparks[i];g.fillStyle=i%7?'#5378b6':'white';g.globalAlpha=.23+r*.52;g.fillRect(u/6.28*W,((v+jet*r*2+t*.008)%1)*H,1+r,1+r+jet*65*(1-smooth(blast*5)))}
 g.globalAlpha=1;
 if(special&&t<3.34){
 let walk=1-smooth((t-1.3)*4),step=t*12,base=cy+S*.34,xx=cx-S*.64*(1-smooth(t/1.58))+jet*S*.16,yy=base-Math.abs(sin(step))*S*.029*walk-lift*S*.115-jet*H*1.1;
 let shake=lift*(1-jet)*S*.012;
 g.save();g.translate((random()-.5)*shake,(random()-.5)*shake);
 glow(cx,base,S*.88,'#063eae',.4+lift*.5);
 g.fillStyle=g.strokeStyle='#598cef50';g.lineWidth=1;
 for(let i=-24;i<25;i++){g.beginPath();g.moveTo(cx+i*W/34,base);g.lineTo(cx+i*W/8,H);g.stroke()}
 for(let j=0;j<17;j++)g.fillRect(0,base+(H-base)*(j/17)**2,W,1);
 g.fillStyle='#badaff';g.font='bold '+Math.max(13,S*.026)+'px mono';g.textAlign='center';g.fillText(['004   /   BOOSTER','IGNITION','LIFTOFF'][stage]||'',cx,H*.105);
 g.save();g.translate(xx,yy);g.scale(S/840,S/840);g.rotate(-.34+sin(step)*.115*walk-.34*lift);g.translate(-380,-673);
 if(lift>0){
 g.save();g.translate(200,555);g.rotate(.37);g.globalCompositeOperation='lighter';
 for(let i=0;i<400;i++){
 let u=random(),x=(random()-.5)*(82+u*180),y=u*lift*1150;
 g.fillStyle=i%4?'#0860ff':'#96edff';g.globalAlpha=(1-u)*lift;g.fillRect(x,y,random()*5,random()*85)
 }
 for(let i=0;i<24;i++)glow(0,i*18*lift,(65-i*1.8)*(1+random()*.4),'#329dff',lift*(1-i/24));
 glow(0,0,155,'#b4eeff',lift);g.restore()
 }
 if(body){
 feet.forEach((p,i)=>{let q=step+i*PI;g.save();g.translate(330+76*i+13*cos(q)*walk,625-31*Math.max(0,sin(q))*walk);g.rotate(.4*cos(q)*walk);g.drawImage(p,-330-i*76,-625);g.restore()});g.drawImage(body,0,0)
 }else if(sprite.naturalWidth)g.drawImage(sprite,0,0,800,800);
 g.restore();
 for(const [u,v,r] of clouds){let k=clamp((t-1.75-v*.7)*1.4);if(k)glow(cx+u*S*k,base-S*k*r*.19,S*(.09+k*.21),r<.5?'#80bcff':'#15469d',.25*sin(k*PI))}
 g.restore()
 }
 if(blast>=0){
 const fade=smooth(blast*2.5),lock=smooth((blast-.28)/.72);
 glow(cx,cy,S,'#145fff',.7*(1-lock));glow(cx,cy,S*1.4,'#d4faff',special?1-smooth(blast*6):0);
 if(sprite.naturalWidth){
 g.save();g.translate(cx,cy);g.rotate((1-lock)*PI*2);g.scale(lock,lock);g.globalAlpha=lock;g.drawImage(sprite,-S*.34,-S*.34,S*.68,S*.68);g.restore()
 }
 g.globalCompositeOperation='lighter';
 for(let i=0;i<sparks.length;i++){let [a,r,k,x,y]=sparks[i],d=(.18+r)*fade*S*(1-lock),ang=a+blast*5*k;
 g.fillStyle=i%6?'#1862ff':'#a0f3ff';g.globalAlpha=.35+.65*k;g.fillRect(cx+cos(ang)*d+x*lock,cy+sin(ang)*d+y*lock,1+k*2,1+k*2)}
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
 }
 }
 function begin(){
 if(dead)return;
 if(special&&pilot.naturalWidth){
 let flame='M0 500L135 535L159 556L154 582L172 575Q215 572 259 604L251 645L254 661L280 674L303 670L355 688L420 740V840H0Z',left='M251 652L291 601Q325 619 363 624L342 654L309 672L281 670L258 659Z',right='M343 654L363 624Q405 640 443 637L451 687H343Z';
 body=cut(flame+left+right,true);feet=[cut(left),cut(right)]
 }
 raf=requestAnimationFrame(frame)
 }
 if(special&&!pilot.complete)Promise.race([pilot.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1200))]).then(begin);else begin()
}
