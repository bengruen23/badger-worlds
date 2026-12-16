"""Regenerate the collection and queue using only Python's standard library."""
import json,base64,csv,mimetypes,hashlib,collections
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(p):return (root/p).read_text()
def uri(p):
 m=mimetypes.guess_type(p.name)[0]
 return 'data:'+m+';base64,'+base64.b64encode(p.read_bytes()).decode()
rows=[];queue=[];digests=set();links=set()
for p in sorted(root.glob('companies/*/company.json')):
 a=json.loads(p.read_text())
 d=json.loads(p.with_name('discovery.json').read_text())
 assert a['index']==len(rows)+1 and a['website'].startswith('https://'),p
 for k in ['mascot','stable_id']:
  assert all(a[k].lower()!=b[k].lower() for b in rows),p
 for k in ['file','logo']:
  if a[k]:
   asset=root/'art'/a[k]
   if k=='file':
    h=hashlib.sha256(asset.read_bytes()).hexdigest()
    assert h not in digests
    digests.add(h)
   a[k]=uri(asset)
 q={k:a[k] for k in ['index','stable_id','company','website','sector','focus','mascot','kind','art_stage','world']}
 q.update(homepage=d['homepage_available'],review=d['review'],candidate_links=sum(map(len,d['candidates'].values())))
 queue.append(q)
 for v in d['candidates'].values():links.update(v)
 rows.append({k:v for k,v in a.items() if k not in ['concept','location','sources']})
with (root/'data/queue.csv').open('w',newline='') as f:
 w=csv.DictWriter(f,fieldnames=queue[0].keys());w.writeheader();w.writerows(queue)
print(len(rows),'cards',len(links),'unique candidate links',sum(x['homepage'] for x in queue),'homepages',collections.Counter(x['kind'] for x in rows))
css=read('templates/halo.css').replace('FONT',base64.b64encode((root/'site/stoke/BarlowCondensed_700Bold.ttf').read_bytes()).decode())
html=read('templates/base.html').replace('COUNT',str(len(rows))).replace('</style>',css+'</style>').replace('ROWS',json.dumps(rows).replace('<',r'\u003c'))
(root/'First-Shift-150.html').write_text(html+read('templates/halo.js'))
