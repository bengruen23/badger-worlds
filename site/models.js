// Parametric, freely rotating concept models. Coordinates in model space.
let cancelRender=()=>{};
function renderModel(c,a,explode){
 cancelRender();
 const g=c.getContext('2d'),w=c.width=760,h=c.height=900;
 let yaw=-.53,tilt=.27,raf,grab=null,t=0,sep=0,lines=[];
 const groups={
 rocket:[3,4,122,144],satellite:[17,42,60,71,111],capsule:[5,31,91,97],tower:[1,6,9,12,23,29,54,63,66,90,108,116,120,149],chip:[61,68,80,94,105,109,136],arm:[14,27,30,33,62,73,75,78,92,114,117,126,139],robot:[26,36,74],jet:[2,40,49,53,85,86,113,127],drone:[37,47,123,132,143],boat:[21,38,46,110,112,125,131,142,146],truck:[18,20,39,41,43,59,65,88,101,124,147],ring:[8,11,67,83,98,100,130],drill:[13,44,45,50,84,129,135,145],engine:[57,141,148],screen:[55,70,93,95,99,107,133],radar:[82,121,134,150],wire:[72,104],tank:[7,15,16,34,64,69,87,102,103,106,115,140],rover:[19,28,76,89],mill:[10,22,24,25,32,35,48,51,52,56,58,79,81,96,118,137,138],cell:[77,119,128]};
 const kind=Object.keys(groups).find(k=>groups[k].includes(a.index))||'cell';
 function line(A,B,id){lines.push([A,B,id])}
 function box(x,y,z,l,m,n,id){
 let p=Array.from({length:8},(_,i)=>[x+(i&1?1:-1)*l/2,y+(i&2?1:-1)*m/2,z+(i&4?1:-1)*n/2]);
 p.forEach((v,i)=>{for(let bit of [1,2,4])if(!(i&bit))line(v,p[i+bit],id)})
 }
 function drum(y,r,R,len,id,x=0,z=0){
 let at=(i,j)=>[x+cos(i*PI/12)*(j?R:r),y+j*len,z+sin(i*PI/12)*(j?R:r)];
 for(let i=0;i<24;i++){for(let j=0;j<2;j++)line(at(i,j),at(i+1,j),id);if(i%2===0)line(at(i,0),at(i,1),id)}
 }
 const B=box,D=drum;
 switch(kind){
 case 'rocket':case 'engine':case 'drill':case 'capsule':
 let r=kind==='rocket'?.31:kind==='engine'?.61:.48;
 D(-1.5,r*1.25,r*.62,.48,-2);D(-1.02,r,r,1,-1);D(-.02,r*1.04,r*1.04,.12,0);D(.1,r,r,.81,1);D(.91,r,kind==='engine'?.43:.05,.63,2);
 if(a.index===4)for(let j=0;j<12;j++)D(.11,.034,.023,.1,1,.32*cos(j*PI/6),.32*sin(j*PI/6));
 if(kind==='drill')for(let j=0;j<70;j++)line([r*cos(j),j/50-1,r*sin(j)],[r*cos(j+1),(j+1)/50-1,r*sin(j+1)],-1);break;
 case 'jet':case 'boat':case 'drone':case 'truck':case 'rover':
 B(0,0,0,.72,.48,2.45,0);B(0,.39,.22,.55,.36,.8,1);
 for(let j of [-1,1]){
 if(kind==='jet'){for(let i=0;i<8;i++)line([j*.32,0,i*.2-.45],[1.7*j,0,-.9+i*.05],j);B(0,.31,-1,.09,.62,.42,2)}
 else if(kind==='boat'){line([j*.36,.24,1.22],[0,0,1.76],0);B(0,.87,0,.04,.8,.04,2);B(j*.5,-.25,0,.11,.21,2,-1)}
 else for(let z of [-.85,.85]){B(j*.55,0,z,.61,.08,.1,0);if(kind==='drone')D(.05,.55,.55,.08,1,j*.83,z);else B(j*.47,-.2,z,.28,.56,.56,-1)}
 }break;
 case 'satellite':case 'chip':case 'screen':case 'radar':
 B(0,0,0,1.35,kind==='screen'?1.22:.44,1.22,0);
 for(let j of [-1,1])for(let i=0;i<8;i++)B(j*(kind==='satellite'?1.2:.86),0,(i-3.5)*.15,kind==='satellite'?1:.35,.07,.1,j);
 if(kind==='radar')D(.23,.1,.98,.45,1);else if(kind==='screen'){B(0,-.9,0,.12,.6,.12,-1);B(0,-1.18,0,1.4,.06,.72,-2)}else B(0,.31,0,.86,.17,.86,2);break;
 case 'robot':case 'arm':case 'mill':
 B(0,-1,0,1.5,.23,1.2,-2);
 if(kind==='arm'){D(-.85,.42,.34,.35,-1);B(0,0,0,.25,1,.24,0);B(.47,.56,0,1.23,.22,.27,1);B(.96,.28,0,.14,.42,.15,2)}
 if(kind==='robot'){B(0,.25,0,.78,.8,.42,0);B(0,.94,0,.51,.45,.45,2);for(let j of [-1,1]){B(.22*j,-.55,0,.25,.77,.34,-1);B(.59*j,.11,0,.2,.96,.24,1)}}
 if(kind==='mill'){for(let j of [-1,1])B(.68*j,0,-.4,.14,1.9,.18,0);B(0,.88,-.22,1.52,.18,.8,2);D(.1,.05,.19,.71,1);B(0,-.56,0,1,.28,.76,-1)}break;
 case 'ring':case 'tank':case 'wire':
 for(let i=-2;i<=2;i++){D(i*.44-.16,i%2?.65:.83,.84,.31,i);D(i*.44-.16,.42,.42,.31,i)}break;
 default:for(let i=-2;i<=2;i++){B(0,i*.4,0,1.65,.36,1.2,i);for(let j=-3;j<=3;j++)B(j*.21,i*.4,.61,.16,.31,.02,i)}}
 c.onpointerdown=e=>{grab=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(grab){yaw+=(e.clientX-grab[0])*.014;tilt+=(e.clientY-grab[1])*.012;grab=[e.clientX,e.clientY]}};
 c.onlostpointercapture=()=>grab=null;
 function frame(){
 if(!grab&&!reduced.matches)yaw+=.004;
 sep+=((explode()?1:0)-sep)*(reduced.matches?1:.13);
 function project([x,y,z],i){
 y+=i*sep*.38;
 let X=x*cos(yaw)-z*sin(yaw),Z=z*cos(yaw)+x*sin(yaw),Y=y*cos(tilt)-Z*sin(tilt),d=(175-32*sep)*6/(6+Z*cos(tilt)+y*sin(tilt));
 return [w/2+X*d,h/2-Y*d]
 }
 g.clearRect(0,0,w,h);
 g.strokeStyle='#2856ad55';g.beginPath();g.arc(w/2,h/2,321,0,PI*2);g.stroke();
 g.lineWidth=1.45;g.globalCompositeOperation='lighter';
 for(let [a,b,i] of lines){
 let A=project(a,i),B=project(b,i);
 g.strokeStyle=i%2?'#3790ffbd':'#82d9ffbd';g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke();g.fillStyle='#96e3ff';g.fillRect(...A,3,3)
 }
 g.textAlign='center';g.fillStyle='#87aeeb';g.font='21px mono';g.fillText('CONCEPT MODEL   /   '+kind.toUpperCase()+'   ·   DRAG TO ROTATE',w/2,h-27);
 raf=requestAnimationFrame(frame)
 }
 cancelRender=()=>cancelAnimationFrame(raf);frame()
}
function landscape(list){
 cancelRender();const c=document.querySelector('.world canvas'),ctx=c.getContext('2d');let raf,drag,shift=0,targets=[],images=new Map();
 const groups=[...new Set(list.map(a=>a.sector))];
 let area=0;
 function enter(i){area=(i+groups.length)%groups.length;shift=0;document.querySelector('.world h2').textContent=groups[area]}
 enter(0);
 document.querySelector('#west').onclick=()=>enter(area-1);document.querySelector('#east').onclick=()=>enter(area+1);
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[e.clientX,shift,e.clientY]};
 c.onpointermove=e=>{if(drag)shift=drag[1]+(e.clientX-drag[0])/c.clientWidth};
 c.onpointerup=e=>{if(drag&&Math.abs(drag[0]-e.clientX)<5){let b=c.getBoundingClientRect();let hit=targets.find(([x,y,r])=>Math.hypot(x-e.clientX+b.left,y-e.clientY+b.top)<r);if(hit)visit(hit[3])}drag=null};
 c.onlostpointercapture=()=>drag=null;
 function frame(t){
 raf=requestAnimationFrame(frame);
 let w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
 if(c.width!==w*2||c.height!==h*2){c.width=w*2;c.height=h*2}ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h);
 const name=groups[area],space=/Space|Aviation|Defense/.test(name),heat=/Energy|Materials|Mining|Nuclear/.test(name),sea=name==='Maritime',color=heat?'#f96b48':sea?'#36eace':'#4282ff';
 if(reduced.matches)t=0;
 let bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#01020b');bg.addColorStop(.62,color+'44');bg.addColorStop(1,'#03040b');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#cee6ff';for(let j=0;j<380;j++)ctx.fillRect((j*789.43)%w,(j*j*3.08+t*.003)%h,1,1);
 ctx.strokeStyle=color+'66';ctx.lineWidth=.8;
 if(space){for(let j=0;j<16;j++){ctx.beginPath();ctx.ellipse(w*.54,h*1.52,w*(1+j*.026),h*(.8+j*.01),-.11,0,PI*2);ctx.stroke()}}
 else{for(let j=0;j<32;j++){ctx.beginPath();for(let k=0;k<=110;k++){let v=(k/110+shift)*13;let y=h*(.55+j*.014)+(sea?8:32)*sin(v+j*.06+t*.0006)*cos(v*.45+j*.13);ctx.lineTo(w*k/110,y)}ctx.stroke()}}
 let rows=list.filter(a=>a.sector===name),n=rows.length,r=Math.min(82,w*.154,h*.15),gap=r*2.75;
 shift=Math.min(.28,Math.max(-Math.max(0,(n-1)*gap/w-.45),shift));
 targets=[];
 rows.forEach((a,i)=>{
 let x=w*(n===1?.5:.23)+i*gap+shift*w,y=h*(.43+.1*sin(i*4+t*.0012));if(x<-r||x>w+r)return;
 if(!images.has(a.index)){let m=new Image();m.src=a.file;images.set(a.index,m)}
 let m=images.get(a.index);
 if(m.naturalWidth)ctx.drawImage(m,x-r,y-r,2*r,2*r);
 ctx.fillStyle='white';ctx.font='bold '+Math.min(15,r*.2)+'px Arial';ctx.textAlign='center';ctx.fillText(a.company,x,y+r+22,2.5*r);targets.push([x,y,r+17,a])
 })
 }
 raf=requestAnimationFrame(frame);cancelRender=()=>cancelAnimationFrame(raf)
}
