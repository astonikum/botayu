"""Generate the signed module's public problem index. Only metadata and original URLs."""
import json,re,time,html,sys
from pathlib import Path
from urllib.request import urlopen
from tempfile import TemporaryDirectory
cache=TemporaryDirectory()
folder=Path(sys.argv[1]) if len(sys.argv)>1 else Path(cache.name)
def fetch(name,url):
    p=folder/name
    if not p.exists():
        p.parent.mkdir(parents=True,exist_ok=True)
        with urlopen(url,timeout=60) as response:
            data=response.read()
        p.write_bytes(data)
        time.sleep(2)
    return p.read_bytes()

records=[]
for i in range(20):
    page=fetch(f'bot-acmp/{i}',f'https://acmp.ru/index.asp?main=tasks&page={i}&id_type=0').decode('cp1251')
    for row in page.split('</tr>'):
        link=re.search(r'main=task&id_task=(\d+)>(.*?)</a>\s*</td>\s*<td align=center>(.*?)</td>',row,re.S)
        if not link:continue
        number,title,tag=link.groups()
        pct=re.search(r'>(\d+)%',row)
        records.append(['ACMP',number,html.unescape(title),[html.unescape(tag.strip())],int(pct[1]) if pct else None])
assert len(records)==1000,len(records)
cf=json.loads(fetch('codecat0','https://codeforces.com/api/problemset.problems?lang=ru'))
for q in cf['result']['problems']:
    records.append(['Codeforces',str(q['contestId'])+'/'+q['index'],q['name'],q['tags'] or ['Без темы'],q.get('rating')])
base='https://kenkoooo.com/atcoder/resources/'
models=json.loads(fetch('codecat4',base+'problem-models.json'))
for q in json.loads(fetch('codecat1',base+'problems.json')):
    cid=q['contest_id']
    series=next((v for k,v in [('abc','Beginner'),('arc','Regular'),('agc','Grand'),('ahc','Heuristic'),('typical90','Typical 90'),('dp','Динамическое программирование'),('practice','Практика')] if cid.lower().startswith(k)),'Другие турниры')
    records.append(['AtCoder',cid+'/'+q['id'],q['name'],[series],models.get(q['id'],{}).get('difficulty')])
assert len({(r[0],r[1]) for r in records})==len(records)
assert all(isinstance(r[2],str) for r in records)
print(len(records))
Path('modules/problems.js').write_text('const problemIndex='+json.dumps(records,ensure_ascii=False,separators=(',',':')).replace('·','×')+'\n')
