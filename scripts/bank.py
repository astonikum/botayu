"""python3 scripts/bank.py /path/to/cache (requires beautifulsoup4)"""
import re, json, sys, subprocess
from pathlib import Path
from bs4 import BeautifulSoup
from html import escape

url='https://ege.fipi.ru/bank/questions.php?proj=AF0ED3F2557F8FFC4C06F80B6803FD26'
cache=Path(sys.argv[1])
cache.mkdir(exist_ok=True)
bank=[]
def clean(el):
    for tag in el.find_all(['script','style','select','button']):
        tag.decompose()
    for tag in el.find_all(True):
        if tag.name=='span' and 'underline' in tag.get('style',''):
            tag.name='u'
        if tag.name not in ['b','strong','i','em','u','sup','sub','br','p','tr','td','table','tbody']:
            tag.unwrap()
        else:
            tag.attrs={}
    return re.sub(r'\s+',' ',el.decode_contents().replace('\xa0',' ')).strip()
page=0
while True:
    path=cache/str(page)
    if not path.exists():
        subprocess.run(['curl','-fsSL','--retry','3',url+f'&page={page}&pagesize=100','-o',str(path)],check=True)
    raw=path.read_bytes().decode('cp1251','replace')
    total=int(re.search(r'setQCount\((\d+)',raw)[1])
    passage=''
    for chunk in raw.replace('qblock hide-form','qblock').split('class="qblock"')[1:]:
        if chunk.startswith('>'):
            passage=clean(BeautifulSoup(chunk.split('</script>',1)[1].split('</div>')[0],'html.parser'))
            continue
        q=BeautifulSoup('<div '+chunk.split('</form>')[0]+'</div>','html.parser')
        if '№' not in q.select_one('.hint').text:
            passage=''
        body=clean(q.select_one('.cell_0'))
        options=[clean(row.find_all('td')[-1]) for row in q.select('.active-distractor')]
        bank.append([q.div['id'][1:],body,options,passage])
    page+=1
    if page*100>=total: break
assert len(bank)==len(set(row[0] for row in bank))==total
Path('modules/bank.js').write_text('const bank='+json.dumps(bank,ensure_ascii=False,indent=1))
