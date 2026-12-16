const sources={fervo:'https://fervoenergy.com/feed/',karman:'https://www.karmanindustries.com/newsroom',stoke:'https://www.stokespace.com/news'}
function clean(t=''){return t.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,'').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n)).replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&nbsp;',' ').trim()}
function parse(id,html){
 let rows=[]
 function add(title,url,date){if(!title||!url||!Date.parse(date))return
 let link=new URL(clean(url),sources[id]);if(link.protocol!=='https:')return
 if(id==='fervo')link.search=''
 rows.push({title:clean(title),url:link.href,date:new Date(date).toISOString().slice(0,10)})}
 if(id==='fervo')for(let x of html.split('<item>').slice(1))add(x.match(/<title>(.*?)<\/title>/s)?.[1],x.match(/<link>(.*?)<\/link>/)?.[1],x.match(/<pubDate>(.*?)<\/pubDate>/)?.[1])
 if(id==='karman')for(let x of html.split('news-collection-item w-dyn-item').slice(1))add(x.match(/<h2[^>]*>(.*?)<\/h2>/s)?.[1],x.match(/href="([^"]+)"/)?.[1],x.match(/[A-Z][a-z]+ \d{1,2}, 20\d\d/)?.[0])
 if(id==='stoke')for(let x of html.split('<li '))if(x.includes('<time '))add(x.match(/<h2[^>]*>(.*?)<\/h2>/s)?.[1],x.match(/href="(\/news\/[^"]+)"/)?.[1],x.match(/<time datetime="([^"]+)"/i)?.[1])
 return rows.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6)
}
module.exports=async(req,res)=>{
 const id=req.query.id
 if(!Object.hasOwn(sources,id))return res.status(404).end()
 try{
 const r=await fetch(sources[id],{signal:AbortSignal.timeout(8500),headers:{'User-Agent':'BadgerCollection/1.0 (+https://badger-collection.vercel.app)'}})
 if(!r.ok)throw Error(r.status)
 const rows=parse(id,await r.text());if(!rows.length)throw Error('empty')
 res.setHeader('Cache-Control','public, max-age=60, s-maxage=900, stale-while-revalidate=300')
 res.json({rows,checked:new Date().toISOString()})
 }catch(e){console.error(e.message);res.status(503).json({error:'Source unavailable'})}
}
module.exports.parse=parse
