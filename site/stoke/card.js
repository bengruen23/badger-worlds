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
