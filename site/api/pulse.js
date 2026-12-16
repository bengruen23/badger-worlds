module.exports=async (req,res)=>{
 const grab=async url=>{let r=await fetch(url,{signal:AbortSignal.timeout(8500)});if(!r.ok)throw Error(r.status);return r.text()}
 const [news,jobs]=await Promise.allSettled([
 grab('https://www.stokespace.com/news').then(s=>s.split('<li ').flatMap(x=>{
 const t=x.match(/<time datetime="([^"]+)"/i)?.[1],u=x.match(/href="(\/news\/[^"]+)"/)?.[1],name=x.match(/<h2[^>]*>(.*?)<\/h2>/s)?.[1]
 return t&&u&&name?[[t.slice(0,10),'News',name.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&#x27;',"'"),'https://www.stokespace.com'+u,'Stoke newsroom']]:[]})),
 grab('https://boards-api.greenhouse.io/v1/boards/stokespacetechnologies/jobs').then(s=>JSON.parse(s).jobs.map(j=>[(j.first_published||j.updated_at).slice(0,10),'Hiring',j.title.trim(),j.absolute_url,j.location.name]))
 ])
 res.setHeader('Cache-Control','public,max-age=60,s-maxage=900,stale-while-revalidate=180')
 res.json({checked:Date.now(),news:news.value||[],jobs:jobs.value||null})
}
