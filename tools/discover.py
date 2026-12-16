"""Collect first-party navigation links. Keep prior evidence if a request fails."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timezone
import argparse,json,re,urllib.parse as url
import requests
from bs4 import BeautifulSoup
ap=argparse.ArgumentParser()
ap.add_argument('--missing',action='store_true')
args=ap.parse_args()
def collect(p):
 a=json.loads(p.read_text());out=p.with_name('discovery.json')
 if args.missing and out.exists() and json.loads(out.read_text())['homepage_available']:return
 host=url.urlparse(a['website']).hostname.removeprefix('www.')
 for page in dict.fromkeys([a['website'],'https://'+host,'https://www.'+host]):
  try:
   r=requests.get(page,timeout=9);r.raise_for_status()
   if url.urlparse(r.url).hostname.removeprefix('www.')!=host:continue
   soup=BeautifulSoup(r.content,'html.parser')
   title=soup.title.get_text(strip=True) if soup.title else ''
   if re.search('just a moment|forbidden|access denied|captcha|security checkpoint',title,re.I):continue
   links={}
   for tag in soup.select('a[href]'):
    href=url.urljoin(r.url,tag['href']).split('#')[0]
    if not href.startswith('https://') or len(href)>220 or '?' in href:continue
    for kind,pat in dict(people='team|leadership|founders|about-us',careers='jobs|career|greenhouse|lever.co',news='news|press|blog|updates',social='^https://(www[.])?(x[.]com|twitter[.]com|linkedin[.]com/company|youtube[.]com)/',product='products|technology|platform',facility='facilities|locations|factory').items():
     if re.search(pat,href.lower()) and len(links.setdefault(kind,[]))<5 and href not in links[kind]:links[kind].append(href)
   if not links:continue
   out.write_text(json.dumps(dict(page=r.url,homepage_available=True,title=title[:180],candidates=links,review='pending',observed=datetime.now(timezone.utc).isoformat()),indent=2)+'\n')
   print(a['index'],len(links));return
  except requests.RequestException:continue
 print('Review',p.parent.name)
with ThreadPoolExecutor(6) as pool:list(pool.map(collect,Path(__file__).resolve().parents[1].glob('companies/*/company.json')))
