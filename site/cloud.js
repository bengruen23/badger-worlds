const reduced=matchMedia('(prefers-reduced-motion: reduce)');
(async()=>{
const el=document.querySelector('#cloud'),c=el.firstChild,ctx=c.getContext('2d'),img=new Image();
img.src='badger.webp';await img.decode();
const W=1200,H=800;
c.width=W;c.height=H;c.style.objectFit='contain';
ctx.drawImage(img,0,0,W,H);
const pixels=ctx.getImageData(0,0,W,H),p=pixels.data,buf=ctx.createImageData(W,H),out=buf.data,ids=[];
for(let i=0;i<p.length;i+=4)if(p[i+2]>17)ids.push(i/4);
const count=Math.min(200000,ids.length),x=new Float32Array(count),y=x.slice(),z=x.slice(),vx=x.slice(),vy=x.slice(),dx=x.slice(),dy=x.slice(),col=new Uint32Array(count),packed=new Uint32Array(p.buffer),dst=new Uint32Array(out.buffer);
for(let n=0;n<count;n++){
 let i=Math.floor(Math.random()*ids.length),j=ids[i];ids[i]=ids.at(-1);ids.pop();
 x[n]=j%W;y[n]=j/W|0;z[n]=Math.random()*2-1;col[n]=packed[j];
}
const r=Math.random;
let mx=-1000,my=0,press=false,active=true,last=0,task,boost=0;
function point(e){
 let b=c.getBoundingClientRect(),s=Math.min(b.width/W,b.height/H);
 mx=(e.clientX-b.left-b.width/2)/s+W/2;my=(e.clientY-b.top-b.height/2)/s+H/2;
}
c.onpointermove=point;c.onpointerdown=e=>{point(e);press=true;boost=1;c.setPointerCapture(e.pointerId)};
c.onpointerleave=()=>{mx=-1000};c.onlostpointercapture=e=>{press=false;if(e.pointerType!=='mouse')mx=-1000};
function run(t){
 task=0;if(!active||document.hidden||reduced.matches)return;
 task=requestAnimationFrame(run);if(document.querySelector('dialog[open]'))return;if(t-last<27)return;
 const step=Math.min(1.65,(t-last)/32);last=t;
 dst.fill(0xff000000);
 const s=Math.sin(t*.0016),b=Math.cos(t*.0011),radius=press?54000:16800,damp=Math.pow(.81,step);
 for(let i=0;i<count;i++){
 let X=x[i],Y=y[i],Z=z[i],a=X-mx,h=Y-my,d=a*a+h*h,fx=0,fy=0;
 if(d<radius){let k=(1-d/radius)**2*(press?.85:.22);fx=(a-Z*h)*k+boost*Z*95;fy=(h+Z*a)*k+boost*(r()-.5)*180}
 vx[i]=(vx[i]+(fx-dx[i]*.12)*step)*damp;vy[i]=(vy[i]+(fy-dy[i]*.12)*step)*damp;
 dx[i]+=vx[i]*step;dy[i]+=vy[i]*step;
 let j=(X+dx[i]+Z*s*1.3+(Y-400)*b*.009)|0,k=(Y+dy[i]+s*(X/130+1)+Z*b)|0;
 if(j<0||j>=W-1||k<0||k>=H-1)continue;
 let pos=k*W+j;dst[pos]=col[i];if((i&3)!==0)dst[pos+1]=col[i];if(i%2===0)dst[pos+W]=col[i]
 }
 boost=0;ctx.putImageData(buf,0,0);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.52;ctx.filter='blur(5px)';ctx.drawImage(c,0,0);ctx.restore()
}
function start(){if(reduced.matches){ctx.drawImage(img,0,0,W,H);return}if(!task)task=requestAnimationFrame(run)}
el.style.background='black';new IntersectionObserver(([a])=>{active=a.isIntersecting;start()}).observe(el);
document.addEventListener('visibilitychange',start);reduced.onchange=start;start()
})();
