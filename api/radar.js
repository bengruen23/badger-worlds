const roster=require('./badger-roster.json')
const clean=x=>x.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'")
const context={
 REGENT:'seaglider|wing.in.ground|REGENT Craft',Hadrian:'machining|defense|factory|aerospace|automation|manufacturing',Helion:'fusion|Helion Energy',Outrider:'yard|autonomous|logistics',Formic:'robot',Gatik:'truck|freight|driverless',Zipline:'drone|air delivery',GUILD:'manufacturing|factory automation',Pyka:'aircraft|electric aviation',Isembard:'manufacturing|factory|machining',Vast:'space station|Haven.1',VEIR:'superconduct',Rangeview:'casting|metal',Vention:'robot|factory|automation',Athanor:'chemical',Dexterity:'robot',Dirac:'manufactur|assembly',Freeform:'printing|additive|metal',Nominal:'hardware|test data',Nuro:'autonomous|driverless',Substrate:'lithography|semiconductor',xLight:'laser|lithography',Seabound:'carbon capture',Armada:'edge computing|data cent(er|re)',Castelion:'hypersonic|missile',Epirus:'microwave|drone',ICON:'3D.print|printed home',Navier:'hydrofoil|boat',RMFG:'manufacturing',Tensr:'health|medical',Valstad:'shipbuild',Westmag:'motor|magnet',Arc:'electric boat|Arc Boats',Crusoe:'data cent(er|re)|cloud|AI infrastructure'
}
const norm=t=>' '+t.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' '
const name=a=>a.company.split(' (')[0]
const relevant=(a,t)=>norm(t).includes(norm(name(a)))&&(!context[name(a)]||new RegExp(context[name(a)],'i').test(t))
module.exports=async(req,res)=>{
 const offset=Number(req.query.batch)
 if(!Number.isInteger(offset)||offset<0||offset>=Math.ceil(roster.length/10))return res.status(400).json({error:'Unknown batch'})
 const subset=roster.slice(offset*10,offset*10+10)
 const query=subset.map(a=>'"'+name(a)+'"'+(context[name(a)]?' "'+context[name(a)].split('|')[0].replaceAll('.',' ')+'"':'')).join(' OR ')
 try{
 let r=await fetch('https://news.google.com/rss/search?q='+encodeURIComponent('('+query+') when:30d')+'&hl=en-US&gl=US&ceid=US:en',{signal:AbortSignal.timeout(6500)})
 if(!r.ok)throw Error()
 const result=[],seen=new Set()
 for(const item of (await r.text()).split('<item>').slice(1)){
 let get=k=>clean(item.split('<'+k+'>')[1]?.split('</'+k+'>')[0]||'')
 let title=get('title'),url=get('link'),time=Date.parse(get('pubDate'))
 if(!url.startsWith('https://news.google.com/')||!time||time>Date.now()||Date.now()-time>30*86400000||seen.has(title))continue
 let a=subset.find(candidate=>relevant(candidate,title))
 if(a&&result.filter(o=>o.index===a.index).length<3){result.push({index:a.index,title,url,date:new Date(time).toISOString().slice(0,10)});seen.add(title)}
 }
 res.setHeader('Cache-Control','public, s-maxage=3600, stale-while-revalidate=86400');res.json({rows:result})
 }catch{res.status(503).json({rows:[]})}
}
