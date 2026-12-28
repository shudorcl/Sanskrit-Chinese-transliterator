from pathlib import Path
from email import message_from_bytes
import csv, json, re, html, hashlib

files = list(Path('.').glob('*後漢三國*.mhtml'))
if len(files) != 1:
    raise SystemExit('请在项目根目录放置一份文件名含「後漢三國」的 .mhtml 文件。详见 SOURCES.md。')
source = files[0].read_bytes()
part = next(x for x in message_from_bytes(source).walk() if x.get_content_type()=='text/html')
doc = part.get_payload(decode=True).decode()
rows = []
for tr in re.findall(r'(?s)<tr.*?>(.*?)</tr>',doc):
    row = [html.unescape(re.sub('<[^>]*>','',x)).strip() for x in re.findall('(?s)<td.*?>(.*?)</td>',tr)]
    if row and row[-1].isdigit():
        assert len(row)==20
        rows.append(row)
assert [int(r[-1]) for r in rows]==list(range(1,1017))
assert [len(set(r[i] for r in rows)) for i in (3,0)]==[508,441]
print(hashlib.sha256(source).hexdigest(),len(rows))
phones = dict(zip('AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(),
'ɑ æ ʌ ɔ aʊ aɪ b tʃ d ð ɛ ɝ eɪ f ɡ h ɪ i dʒ k l m n ŋ oʊ ɔɪ p ɹ s ʃ t θ ʊ u v w j z ʒ'.split()))
words={}
for line in Path('cmudict.dict').read_text(encoding='utf8').splitlines():
    key,*sounds = line.split('#')[0].split()
    ipa=''.join({'AH0':'ə','ER0':'ɚ'}.get(p,phones[p.rstrip('012')]) for p in sounds)
    variants=words.setdefault(key.split('(')[0],[])
    if ipa not in variants:
        variants.append(ipa)
print(len(words))
# A fresh clone contains no research snapshots. Leave existing local data intact.
if not Path('evidence.js').exists():
    table = Path('research/LHantab.tsv')
    if not table.exists():
        raise SystemExit('缺少 research/LHantab.tsv，详见 SOURCES.md。')
    lh = {}
    with table.open(encoding='utf-8-sig') as f:
        for r in csv.DictReader(f, delimiter='\t'):
            sound = r['syl_bok']
            if sound and sound not in lh.setdefault(r['zi'], []):
                lh[r['zi']].append(sound)
    evidence = dict(publicView=True, lh=lh, article=[], observations=[])
    Path('evidence.js').write_text('const evidenceData='+json.dumps(evidence, ensure_ascii=False)+';\n',encoding='utf8')
if not Path('corpus-data.js').exists():
    Path('corpus-data.js').write_text('const corpusData={total:0,terms:[]};\n',encoding='utf8')
for name,data in [('rows',rows),('words',words)]:
    Path(name+'.js').write_text('const '+name+'='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
