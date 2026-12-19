"""Build offline tasks from cached ACMP pages and AtCoder tasks_print pages (lxml)."""
import base64
import hashlib
from copy import deepcopy
import json
import re
import sys
from pathlib import Path
from urllib.parse import urljoin

from lxml import html

pages, metadata, assets = map(Path, sys.argv[1:])
index = json.loads(Path('modules/problems.js').read_text().split('=', 1)[1])
labels = {r['contest_id']+'/'+r['id']: r['problem_index'] for r in json.loads(metadata.read_text())}
statements = {}
images = {}
missing = set()
titles = {'入力形式':'Ввод', '出力形式':'Вывод', '入力データ':'Ввод', '出力データ':'Вывод', '入力例・出力例':'Пояснение', '入出力例':'Пояснение', 'Inputs':'Ввод', 'Outputs':'Вывод', 'Input Format':'Ввод', 'Output Format':'Вывод', 'Problem':'Условие', '問題':'Условие', 'Problem Statement':'Условие', '問題文':'Условие', 'Constraints':'Ограничения',
          '制約':'Ограничения', 'Input':'Ввод', '入力':'Ввод', 'Output':'Вывод', '出力':'Вывод',
          'Входные данные':'Ввод', 'Выходные данные':'Вывод'}


def content(node):
    for br in node.xpath('.//br'):
        br.tail = '\n' + (br.tail or '')
    for sup in node.xpath('.//sup|.//sub'):
        sup.text = ('^' if sup.tag == 'sup' else '_') + '(' + (sup.text or '')
        sup.tail = ')' + (sup.tail or '')
    for child in node.xpath('.//p|.//li|.//tr|.//pre|.//div|.//h2|.//h3|.//h4'):
        child.tail = '\n' + (child.tail or '')
    for col in node.xpath('.//td|.//th'):
        col.tail = '  ' + (col.tail or '')
    return node.text_content().replace('\xa0',' ').strip()


def extract(root, base, tests):
    refs = []
    for tag in root.xpath('.//script|.//style|.//noscript'):
        tag.drop_tree()
    for img in root.xpath('.//img'):
        url = urljoin(base, img.get('src',''))
        key = hashlib.sha256(url.encode()).hexdigest()
        file = assets/key
        if file.exists():
            if key not in images:
                data = file.read_bytes()
                mime = 'webp' if data.startswith(b'RIFF') else 'svg+xml'
                images[key] = 'data:image/'+mime+';base64,' + base64.b64encode(data).decode()
        else:
            missing.add(url)
        refs.append(key)
        img.tail = f'\n[Рисунок {len(refs)}]\n' + (img.tail or '')
        img.drop_tag()
    for heading in root.xpath('.//h2|.//h3|.//h4'):
        name = heading.text_content().strip()
        if name in titles:
            heading.clear()
            heading.text = titles[name]
    lines = [line.rstrip() for line in content(root).splitlines() if line.strip()]
    lines = [line for line in lines if not re.fullmatch(r'(?:The )?[Ii]nput is given (?:from|via) [Ss]tandard [Ii]nput in the following format:|入力は以下の形式で標準入力から与えられる。', line.strip())]
    lines = [line for line in lines if not re.match(r'^\s*(?:Score\s*[:：]|配点\s*[:：]|前のページ|次のページ|説明ページに戻る|この問題は古い問題です)',line)]
    phrases = {
        'All input values are integers.':'Все входные числа целые.',
        'All values in input are integers.':'Все входные числа целые.',
        'All values in the input are integers.':'Все входные числа целые.',
        'N is an integer.':'N — целое число.',
        'Output the answer.':'Выведите ответ.',
        'Print the answer.':'Выведите ответ.',
        'Print the answer as an integer.':'Выведите целое число.',
        'Print the answer in one line.':'Выведите ответ в одной строке.',
    }
    lines = [phrases.get(line.strip(),line) for line in lines if not line.startswith('入力は以下の形式で標準入力から与えられ')]
    if lines[:2] == ['注意','Условие']:
        lines.pop(0)
    text = '\n'.join(lines).removeprefix('Условие\n')
    if text.count('Ограничения\n')==2 and '\nВвод\n' not in text:
        before, _, after = text.rpartition('Ограничения\n')
        text = before+'Ввод\n'+after
    symbols = {'leq':'≤','le':'≤','geq':'≥','ge':'≥','times':'×','ldots':'…','dots':'…','cdots':'…','vdots':'⋮','neq':'≠','infty':'∞','div':'÷','cdot':'×','sum':'∑','oplus':'⊕','rightarrow':'→','pi':'π','pm':'±'}
    text = re.sub(r'\\([a-z]+)\b', lambda m:symbols.get(m[1],m[0]), text)
    if len(text)<15:
        return None
    result = {'text':text}
    if tests:
        result['tests'] = tests
    if refs:
        result['images'] = refs
    return result


def acmp(page):
    raw = page.read_bytes().decode('cp1251','replace')
    raw = raw.split('<h1>',1)[1].split('</h1>',1)[1]
    raw = raw.split('google_ad_section_end',1)[0]
    raw = re.sub(r'<h2>Конструктор лабиринта</h2>.*?(?=<h2>Входные данные)', '', raw, flags=re.S)
    root = html.fragment_fromstring(raw,create_parent='div')
    tests = []
    for table in root.xpath('.//table[.//th[contains(., "INPUT")]]'):
        for row in table.xpath('.//tr'):
            cells = row.xpath('./td')
            if len(cells)>=3:
                tests.append([content(c) for c in cells[1:3]])
        table.drop_tree()
    for h in root.xpath('.//h2[starts-with(normalize-space(.),"Пример")]'):
        h.drop_tree()
    result = extract(root,'https://acmp.ru/',tests)
    if result:
        result['text'] = re.sub(r'^\(Время:.*?Сложность:.*?%\)\s*', '', result['text'])
        result['text'] = re.sub(r'(?i)в единственной строке входного файла INPUT\.TXT (?:записан[ыоа]?|задан[ыоа]?) ', '', result['text'])
        result['text'] = re.sub(r'(?i)в (?:единственную строку выходного файла|выходной файл) OUTPUT\.TXT (?:необходимо |нужно |следует |требуется )?(?:вывести|выведите) ', '', result['text'])
    return result


def atcoder(node):
    choices = node.xpath('.//*[contains(concat(" ", normalize-space(@class), " "), " lang-en ")]')
    japanese = node.xpath('.//*[contains(concat(" ", normalize-space(@class), " "), " lang-ja ")]')
    root = choices[0] if choices and len(choices[0].text_content().strip())>30 else node
    if japanese and not root.xpath('.//h3[normalize-space()="Input"]') and japanese[0].xpath('.//h3[normalize-space()="入力"]') and re.search('[ぁ-ん]',root.text_content()):
        root = japanese[0]
    tests = []
    pending = None
    for heading in root.xpath('.//h3'):
        label = heading.text_content().strip()
        match = re.match(r'(Sample Input|Sample Output|Output for (?:the )?Sample Input|Input Example|Output Example|入力例|出力例)',label,re.I)
        if not match:
            continue
        pre = heading.xpath('following::pre[1]')
        if not pre or root not in pre[0].iterancestors():
            continue
        value = pre[0].text_content().strip('\r\n')
        if match[1].lower() in ('sample input','input example','入力例'):
            pending = value
        elif pending is not None:
            tests.append([pending,value])
            pending = None
        else:
            continue
        section = heading.getparent()
        if section.tag=='section' and len(section.xpath('.//h3'))==1 and not section.xpath('.//img'):
            section.drop_tree()
        else:
            pre[0].drop_tree()
            heading.drop_tree()
    return extract(root,'https://atcoder.jp/',tests)


translations = json.loads(Path('scripts/short-ru.json').read_text())
contests = {}
for site, key, name, *_ in index:
    if site=='ACMP':
        page = pages/('acmp-'+key)
        if page.exists():
            statements[key] = acmp(page)
        continue
    cid, task = key.split('/')
    label = labels[key]
    if cid.startswith('adt') or not (pages/cid).exists():
        original, _, letter = task.rpartition('_')
        if re.fullmatch(r'abc[0-9]+',original) and (pages/original).exists():
            cid = original
            label = letter.upper() if not letter.isdigit() else chr(64+int(letter))
    page = pages/cid
    single = pages/('single-'+task)
    if not page.exists() and single.exists():
        doc = html.fromstring(single.read_text())
        nodes = doc.xpath('//*[@id="task-statement"]')
        if nodes:
            statements[key] = atcoder(nodes[0])
        continue
    if not page.exists():
        continue
    if cid not in contests:
        doc = html.fromstring(page.read_text())
        nodes = {}
        for node in doc.xpath('//*[@id="task-statement"]'):
            title = node.xpath('preceding::span[@class="h2"][1]')
            if title:
                position = title[0].text_content().split(' - ',1)[0].strip()
                nodes[position] = deepcopy(node)
        contests[cid] = nodes
    node = contests[cid].get(label)
    if node is not None:
        statements[key] = atcoder(deepcopy(node))
    if not statements.get(key) and labels[key].endswith('-Final'):
        base = contests[cid].get(label.split('-')[0])
        if base is not None:
            statements[key] = atcoder(deepcopy(base))
statements.update(json.loads((pages/'jag.json').read_text()))
statements = {k:v for k,v in statements.items() if v}
for key,entry in statements.items():
    short = translations.get(key.split('/')[-1])
    if short:
        figures = ['[Рисунок '+str(n+1)+']' for n in range(len(entry.get('images',[])))]
        if figures:
            short[0]+='\n'+'\n'.join(figures)
        entry['text'] = short[0]+'\nВвод\n'+short[1]+'\nВывод\n'+short[2]
assert set(statements).issubset({row[1] for row in index})
assert len(statements)>=11137, 'Incomplete offline collection'
assert sum(k.isdigit() for k in statements)==1000
assert all(v.get('tests') for k,v in statements.items() if k.isdigit())
assert len({r[1] for r in index}) == len(index)
assert all(all(len(t)==2 for t in s.get('tests',[])) for s in statements.values())
def encode(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':'))
Path('modules/statements.js').write_text('const practiceNotes='+encode(statements)+'\n')
Path('modules/figures.js').write_text('const problemImages='+encode(images)+'\n')
(pages.parent/'missing-images.txt').write_text('\n'.join(sorted(missing)))
print(len(statements), 'tasks,',sum(k.isdigit() for k in statements),'ACMP,',sum(len(q.get('tests',[])) for q in statements.values()),'samples,',len(images),'images,',len(missing),'missing images')
