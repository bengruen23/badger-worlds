const defs=''
function stage(c){return `<button class="actor" aria-label="Open ${c.pet} · ${c.name}"><canvas width="1050" height="1100"></canvas><strong>${c.name}</strong></button>`}
const clamp=x=>Math.max(0,Math.min(1,x)),{sin,cos,PI}=Math,ease=x=>.5-.5*cos(PI*clamp(x))
async function animate(el,id){
 const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d'),img=new Image()
 img.src='/'+data[id].pet.toLowerCase()+'.webp'
 await img.decode()
 const cut=(shape,reverse=false)=>{
 const part=document.createElement('canvas');part.width=part.height=840
 const brush=part.getContext('2d'),mask=new Path2D(shape)
 if(reverse)mask.rect(0,0,840,840)
 brush.clip(mask,'evenodd');brush.drawImage(img,0,0);return part}
 const soil='M0 664L103 675L150 724L195 746L228 702L286 657L352 645L410 669L495 720L544 698L603 711L625 732L697 698L747 626L840 568V840H0Z'
 const tail='M0 0H219L222 284L166 453L277 515L232 637L204 676L0 682Z'
 const flame='M0 500L135 535L159 556L154 582L172 575Q215 572 259 604L251 645L254 661L280 674L303 670L355 688L420 740V840H0Z'
 const foot1='M251 652L291 601Q325 619 363 624L342 654L309 672L281 670L258 659Z',foot2='M343 654L363 624Q405 640 443 637L451 687H343Z'
 const fixed=cut([soil,tail,flame+foot1+foot2][id],true),moving=cut([soil,tail,flame][id])
 const feet=id===2?[cut(foot1),cut(foot2)]:null
 const part=(p,x=0,y=0,r=0,u=420,v=420,a=1)=>{
 ctx.save();ctx.globalAlpha=clamp(a);ctx.translate(u+x,v+y);ctx.rotate(r);ctx.drawImage(p,-u,-v);ctx.restore()}
 const glow=(x,y,r,color,strength)=>{
 ctx.save();ctx.globalAlpha=clamp(strength);let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
 let last=-100,start=performance.now(),visible=true
 new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(el)
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 function frame(now){
 requestAnimationFrame(frame)
 if(!visible||document.querySelector('dialog[open]')||now-last<30)return
 last=now
 const t=still.matches?0:(now-start)/1000
 ctx.setTransform(1,0,0,1,105,210);ctx.clearRect(-105,-210,1050,1100)
 const s=t%9,flight=clamp((s-4.2)/1.14)**2,land=ease((s-5.55)/1.45),height=1120*(flight-land)
 const sx=id===2?425+120*clamp(s/4)-120*land:420
 ctx.save();ctx.translate(sx,827);ctx.scale(1,.083);glow(0,0,405,'#122033',.2*(id===2?clamp(1-height/700):1));ctx.restore()
 if(still.matches){part(img);return}
 if(id===0){
 const b=t%6.8,burrow=ease((b-4.55)/.63)-ease((b-5.39)/.62),beat=sin(6*t)
 ctx.save();ctx.clip(new Path2D('M-100 -200H950V624L690 760L456 785L210 763L0 698Z'))
 ctx.translate(0,beat*12+630*burrow);
 part(fixed,0,0,.035*beat,404,654)
 glow(559+19*beat,113,80,'#ffdc74',.33+.25*sin(3*t))
 ctx.restore();part(moving,0,-19);part(moving)
 for(let i=0;i<15;i++){let u=(t*1.1+i*.37)%1
 ctx.fillStyle=['#b54922','#6c301f','#d87c3d'][i%3];ctx.beginPath();ctx.arc(165-235*u+(i%4)*11,682-(200+i%5*58)*4*u*(1-u)+52*u, (5+i%6*2)*(1-u),0,7);ctx.fill()}
 }else if(id===1){
 let h=.5-.5*cos(2.1*t)
 part(moving,0,0,.052*sin(2*t),245,575);part(fixed)
 glow(140+22*sin(2*t),185,151,'#ffad17',.29+h*.45)
 for(let j=0;j<5;j++)glow(609,393+40*j,123,'#ffb413',h*.38)
 for(let i=0;i<11;i++){let u=(t*.56+i*.37)%1
 glow(128+46*sin(4*u+i),199-320*u,7+i%5*3,'#ff9600',sin(PI*u))}
 }else{
 const walk=1-ease((s-3.4)/.45),z=PI*2*s,ignition=ease((s-3.85)/.46)-ease((s-6.85)/.38)
 ctx.save();ctx.translate(-81+120*clamp(s/4)-120*land,143-143*ignition-height-17*Math.abs(sin(z))*walk)
 ctx.translate(385,634);ctx.rotate((-.25+.13*sin(z)*walk)*(1-ignition));ctx.translate(-385,-634)
 part(moving,0,0,0,0,0,ignition)
 if(ignition>0)glow(190,644,120,'#53dfff',ignition*(.58+.26*sin(37*t)))
 feet.forEach((f,i)=>{let q=z+i*PI;part(f,8*cos(q)*walk,-18*Math.max(0,sin(q))*walk,.33*cos(q)*walk,317+i*76,625)})
 part(fixed);ctx.restore()
 for(let i=0;i<14;i++){let u=(t*1.5+i*.31)%1;glow(205+(i%2?1:-1)*u*300,800-110*u,30+60*u,'#95cfff',ignition*(1-u)*clamp(1-height/360))}
 }
 }
 requestAnimationFrame(frame)
}
