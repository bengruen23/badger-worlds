const roster=require('./badger-roster.json')
const clean=x=>x.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'")
module.exports=async(req,res)=>{
 const offset=Number(req.query.batch)
 if(!Number.isInteger(offset)||offset<0||offset>=Math.ceil(roster.length/10))return res.status(400).json({error:'Unknown batch'})
 const subset=roster.slice(offset*10,offset*10+10)
 const query=subset.map(a=>'"'+a.company.replace(/[()"]/g,'')+'"').join(' OR ')
 try{
 let r=await fetch('https://news.google.com/rss/search?q='+encodeURIComponent('('+query+') when:30d')+'&hl=en-US&gl=US&ceid=US:en',{signal:AbortSignal.timeout(6500)})
 if(!r.ok)throw Error()
 const result=[],seen=new Set()
 for(const item of (await r.text()).split('<item>').slice(1)){
 let get=k=>clean(item.split('<'+k+'>')[1]?.split('</'+k+'>')[0]||'')
 let title=get('title'),url=get('link'),time=Date.parse(get('pubDate'))
 if(!url.startsWith('https://news.google.com/')||!time||time>Date.now()||Date.now()-time>30*86400000||seen.has(title))continue
 let a=subset.find(a=>a.company.length>4&&!['GUILD','Formic','Dexterity','Nominal','Freeform','Dirac','Vention','Tensr','Armada','Crusoe','Rangeview','Athanor'].includes(a.company)&&(' '+title.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ').includes(' '+a.company.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' '))
 if(a&&result.filter(o=>o.index===a.index).length<3){result.push({index:a.index,title,url,date:new Date(time).toISOString().slice(0,10)});seen.add(title)}
 }
 res.setHeader('Cache-Control','public, s-maxage=3600, stale-while-revalidate=86400');res.json({rows:result})
 }catch{res.status(503).json({rows:[]})}
}
