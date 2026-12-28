const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
class Element{
  querySelectorAll(){return []}
  children=[]
  value=''
  selectedIndex=0
  classList={toggle(){}}
  append(el){this.children.push(el)}
  replaceChildren(){this.children=[]}
  setAttribute(){}
}
const elements={}
const document={createElement:()=>new Element(),getElementById:id=>elements[id]??=new Element()}
document.getElementById('lang').value='ja'
document.getElementById('source').value='Mika'
const context=vm.createContext({document,assert})
for(const file of ['rows','words','engine','corpus-data','parallel','evidence','library','sanskrit','app'])vm.runInContext(fs.readFileSync(file+'.js','utf8'),context)
vm.runInContext(`
assert.equal(rows.length,1016)
for(const [roman,dev] of [['bhikṣu','भिक्षु'],['saṃskṛtam','संस्कृतम्'],['vaiśālī','वैशाली'],['buddha','बुद्ध'],['śrī','श्री'],['kṛṣṇaḥ','कृष्णः'],['auṣadha','औषध'],['prajñā','प्रज्ञा']]){
  assert.equal(devanagari(roman),dev)
  $('source').value=dev
  assert.equal(sanskritInput(),roman)
}
$('lang').value='sa'
$('source').value='भिक्षु'
read();run()
assert.equal($('ipa').value,iast('bhikṣu'))
assert.equal($('scriptBox').children[0].children[1].textContent,'भिक्षु')
assert.equal(approximateSanskrit(words.transformer[0]),'transphormar')
assert.equal(devanagari(approximateSanskrit(japanese('mika'))),'मिक')
assert.equal(approximateSanskrit('/a?b/'),'')
for(const [ipa,roman] of [['ænˈθrɒp.ɪk','anthropik'],['/ˈwɜːd/','vād'],['[t͡ʃɒk]','cok'],['ləʊ','lo']]){
  assert.equal(approximateSanskrit(ipa),roman)
  const path=solve(ipa,false)[0]
  assert.equal(path.parts.map(p=>p.from).join(''),cleanIPA(ipa).replace(/[ˈˌ.]/g,''))
  assert.ok(path.cost>0)
}
assert.equal(devanagari('anthropik'),'अन्थ्रोपिक्')
assert.throws(()=>solve('ænˈθrɒp.ɪk',true))
assert.equal(solve('ænˈθrɒp.ɪk',false)[0].parts.map(p=>p.form).join(' '),'an ta ro pe ka')
assert.equal(solve('tra',false,true)[0].parts.map(p=>p.form).join(' '),'ta ra')
assert.equal(solve('tra',false)[0].parts[0].form,'tra')
for(const sample of ['ˈbɒt.l̩','ˈbʌt.n̩','ˈbʌʔn̩','ˈɹɪð.m̩','ʈʂʰa','mǎ','çø']){
  assert.ok(solve(sample,false)[0].folded)
  assert.ok(devanagari(approximateSanskrit(sample)))
  assert.throws(()=>solve(sample,true))
}
assert.throws(()=>solve('ǃa',false))
const inferred=withLateHan('ænˈθrɒp.ɪk',0,'enhanced','ipa','')
assert.equal(inferred[0].text,'安多樓毗迦')
for(const [han,sound] of [['璧','piek'],['壁','pek']]){
  const match=inferred.find(p=>p.text==='安多樓'+han).parts.at(-1)
  assert.equal(match.from,'pɪk')
  assert.equal(match.sounds.get(han),sound)
  assert.ok(evidenceData.lh[han].includes(sound))
}
assert.ok(withLateHan('ka',0,'table','ipa','').every(p=>!isInferred(p)))
assert.ok(withLateHan('ka',1,'free','ipa','').every(p=>!isInferred(p)))
assert.ok(isInferred(withLateHan('ka',0,'free','ipa','')[0]))
assert.ok(withLateHan(iast('bhikṣu'),0,'free','sa','bhikṣu')[0].witness)
assert.equal(strictGaps('maθka').map(p=>p.missing?'□':p.form).join(''),'ma□ka')
assert.ok(solve('ænˈθrɒp.ɪk',false)[0].parts.some(p=>p.changes.includes('ɒ → o')))
$('lang').value='ja'
$('source').value='Mika'
read();run()
assert.ok(evidenceData.lh['提'].includes('de'))
const bh=iast('bhikṣu')
if(corpusData.total){
  assert.equal(evidenceData.article.length,99)
  $('sources').onclick()
  $('searchAll').value='羅云'
  $('searchAll').oninput()
  assert.ok($('found').children.length>=2)
  $('home').onclick()
  for(const [term,text] of [['asura','阿須倫'],['bhikṣuṇī','比丘尼']]){
    const ipa=iast(term)
    const best=applyEvidence(solve(ipa,true),'sa',term,ipa)[0]
    assert.equal(best.text,text)
    assert.ok(best.url.includes('592161'))
    assert.ok(best.parts.every(p=>p.chars.has(p.han)))
  }
}else{
  assert.ok($('sources').hidden)
  assert.equal(evidenceData.observations.length,0)
}
assert.equal(applyEvidence(solve(bh,true),'sa','bhikṣu',bh)[0].text,'比丘')
assert.ok(!applyEvidence(solve(bh,true),'ipa','bhikṣu',bh)[0].witness)
assert.ok(!applyEvidence(solve(bh,true),'sa','bhikṣu','mi')[0].witness)
assert.ok(!applyEvidence(solve(iast('bhagavat'),false),'sa','bhagavat',iast('bhagavat'))[0].witness)
$('compare').onclick()
assert.equal($('verified').children.length,5)
if(corpusData.total)assert.ok(corpusData.terms.some(t=>t.stem==='bhikṣu'&&t.refs['1-1'][2].includes('苾芻')))
$('home').onclick()
for(const entry of lex){
  assert.equal(solve(iast(entry.form),true)[0].cost,0)
}
assert.equal(solve('a',true)[0].parts[0].chars.size,1)
assert.throws(()=>solve('mi?',false),/？|[?]/)
assert.throws(()=>solve(words.christopher[0],true))
assert.equal(solve(words.christopher[0],false)[0].parts.map(p=>p.from).join(''),words.christopher[0])
const result=$('result')
const output=()=>result.children[0].children[1].children.map(c=>c.children[0].textContent).join('')
assert.equal(output(),'彌迦')
const sel=result.children.at(-1).children.at(-1)
sel.value='加'
sel.onchange()
assert.equal(output(),'彌加')
const afterSwap=result.children[1].children.map(el=>el.children[0].textContent)
assert.equal(new Set(afterSwap).size,afterSwap.length)
$('samples').children[1].onclick()
assert.ok(output().startsWith('多羅'))
const trans=solve(words.transformer[0],false)
assert.equal(trans[0].parts[0].form,'tra')
assert.ok(trans[0].parts[0].chars.has('提'))
assert.ok(trans.some(p=>p.parts.map(x=>x.end).join()!==trans[0].parts.map(x=>x.end).join()))
assert.ok(!edges(units('tɹ'),0,false).some(p=>p.form==='dhṛ'))
assert.equal(solve(iast('dhṛ'),true)[0].text,'提')
assert.equal(solve('mara',true)[0].text,'摩羅')
assert.equal(solve(japanese('mika'),true)[0].text,'彌迦')
assert.equal(solve(iast('kumāra'),true)[0].text,'鳩摩羅')
for(const name of 'transformer christopher john smith london computer google william apple thomas robert david'.split(' ')){
  const ipa=words[name][0]
  const matches=solve(ipa,false)
  assert.equal(new Set(matches.map(x=>x.text)).size,matches.length)
  for(const x of matches){
    assert.equal(x.parts.map(p=>p.from).join(''),ipa)
    assert.ok(x.parts.every(p=>p.chars.has(p.han)))
  }
}
$('lang').value='en'
$('source').value='read'
read()
assert.ok($('variants').children.length>1)
$('query').value='mi'
lookup()
assert.equal($('matches').children[1].children[0].textContent,'彌')
`,context)
console.log('OK')
