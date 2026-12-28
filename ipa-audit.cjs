const fs=require('node:fs')
const read=f=>fs.readFileSync(f,'utf8')
const fan=true
const groups={
 '元音':[...'iyɨʉɯuɪʏʊeøɘɵɤoəɛœɜɞʌɔæɐaɶɑɒ'],
 '肺气流辅音':[...'pbtdʈɖcɟkɡqɢʔmɱnɳɲŋɴʙrʀⱱɾɽɸβfvθðszʃʒʂʐçʝxɣχʁħʕhɦɬɮʋɹɻjɰlɭʎʟ'],
 '非肺气流':['ʘ','ǀ','ǃ','ǂ','ǁ','ɓ','ɗ','ʄ','ɠ','ʛ','pʼ','tʼ','kʼ','sʼ'],
 '其他符号':[...'ʍwɥʜʢʡɕʑɺɧ','k͡p','t͡s','t͜ʃ'],
 '附加符号':'n̥ d̥ s̬ tʰ ɔ̹ ɔ̜ u̟ e̠ ë e̽ n̩ e̯ ə˞ b̤ b̰ t̼ tʷ tʲ tˠ tˤ ɫ e̝ e̞ e̘ e̙ t̪ t̺ t̻ ẽ dⁿ dˡ d̚'.split(' '),
 '韵律声调':'ˈma ˌma maː maˑ mă ma.ma ma|ma ma‖ma ma‿ma ma̋ má mā mà mȁ mǎ mâ ma᷄ ma᷅ ma᷈ ma˥ ma˦ ma˧ ma˨ ma˩ ma˩˥ ma˥˩ ma˦˥ ma˩˨ ma˧˦˧ ꜜma ꜛma ↗ma ↘ma'.split(' '),
 '英语':'ænˈθrɒp.ɪk /ˈwɜːd/ [t͡ʃɒk] ˈbəʊt ˈbɒt.l̩ ˈbʌt.n̩ ˈbʌʔn̩ ˈkæɾi tɹæns.ˈfɔɹ.mɚ ˈɪŋ.ɡlɪʃ ˈlɪt.ɫ̩ ˈɹɪð.m̩'.split(' '),
 '其他语言':'bʱikʂu saṃskṛta ɕi tɕi ɸɯ ɾa ʁɔʒe ʃøn ty ŋa xɑn ɡʊə ʈʂʰa'.replace('saṃskṛta','sɐ̃skr̩tɐ').split(' ')
}
let test,dict
{
 const api=new Function(['rows','words','engine','sanskrit'].map(x=>read(x+'.js')).join('\n')+`
 // Cache pure distances and skip entries with impossible initial phones in large sweeps.
 const all=lex.slice(),dist=distance,orig=edges,cache=new Map(),byStart=new Map()
 distance=(a,b)=>{
   const k=a+'|'+b
   if(!cache.has(k))cache.set(k,dist(a,b))
   return cache.get(k)
 }
 edges=(input,i,strict)=>{
   const a=input[i]
   if(!byStart.has(a))byStart.set(a,all.filter(e=>Number.isFinite(distance(a,e.phones[0]))))
   lex.length=0
   for(const e of byStart.get(a))lex.push(e)
   return orig(input,i,strict)
 }
 return {solve,words,approximateSanskrit,devanagari,cleanIPA,foldIPA}`)()
 dict=Object.entries(api.words).flatMap(([w,ps])=>ps.map(p=>[w,p]))
 test=ipa=>{
   const roman=api.approximateSanskrit(ipa),script=api.devanagari(roman)
   try{
     const best=api.solve(ipa,false)[0]
     if(best.parts.map(p=>p.from).join('')!==api.foldIPA(api.cleanIPA(ipa)).replace(/[ˈˌ.]/g,''))throw Error('IPA loss '+ipa)
     return {han:best.text,strict:!best.cost,script,roman}
   }catch(e){if(!e.message.includes('无法匹配'))throw e;return {script,roman,error:e.message}}
 }
}
const report={}
function sweep(group,rows,detail){
 const stats=report[group]={total:rows.length,han:0,strict:0,script:0,both:0,...fan?{}:{vowels:0,mismatch:0}}
 const cases=[],issues={}
 for(const [word,ipa,orig] of rows){
  const r=test(ipa,orig)
  for(const key of ['han','strict','script','vowels','mismatch'])if(r[key])stats[key]++
  if(r.han&&r.script)stats.both++
  if(detail)cases.push({ipa,...r})
  else if(!r.han||!r.script||r.mismatch){
    const code=r.error||(!r.script?'script':'mismatch')
    const item=issues[code]??={count:0,examples:[]}
    item.count++
    if(item.examples.length<3)item.examples.push([word,ipa])
  }
 }
 console.log(group,JSON.stringify(stats))
 if(detail)stats.cases=cases
 else stats.issues=issues
}
for(const [name,items] of Object.entries(groups))sweep(name,items.map(s=>['',name.includes('辅音')||name==='非肺气流'||name==='其他符号'?s+'a':s]),true)
sweep('CMUdict',dict,false)
fs.writeFileSync('ipa-report.json',JSON.stringify(report,null,2)+'\n')


{
const fs=require('fs')
const r=require('./ipa-report.json')
const rows=['# IPA 覆盖测试 · '+(r.CMUdict.vowels?'蒙汉':'梵汉'),'','在项目根目录用 Node 24 运行 `node ipa-audit.cjs`。逐例输入、输出、缺字及词典失败分类见 [ipa-report.json](ipa-report.json)。','','| 测试组 | 总数 | 完整汉字 | 严格 | 字母文字 | 两项完整 |','|---|---:|---:|---:|---:|---:|']
for(const [k,g] of Object.entries(r))rows.push('| '+[k,g.total,g.han,g.strict,g.script,g.both].join(' | ')+' |')
rows.push('','## 统计口径','',
'以国际音标协会 [IPA 表](https://www.internationalphoneticassociation.org/content/ipa-chart) 为框架。单元音独测，辅音后接 a；附加符号、声调和组合音采用代表性载体。组合数量无上限，这里不声称穷举所有语音。英语及其他语言难例是人工压力测试，不代表语言分布。完整仅指有输出，不能据此判断音近、拼写正确或有文献依据。','',
r.CMUdict.vowels?'CMUdict 按安装包的所有条目计数，含变读。先由站内函数生成 IPA，再走手填读音解析。完整汉字要求默认方案每一格都有候选。严格指不补元音；补元音方案完整 '+r.CMUdict.vowels+' 条。老蒙文独立统计，要求没有未识别字符。去重音后 ARPAbet 往返不一致 '+r.CMUdict.mismatch+' 条。':'CMUdict 按 words.js 中的词与去重读音对计数，含变读。完整汉字要求首选覆盖全部输入音段，严格要求零近似成本。天城文按读音独立拟写。批量测试缓存距离、跳过首音距离为无穷大的候选。','',
'## 难例与缺口','')
for(const [k,g] of Object.entries(r)){
 if(!g.cases)continue
 rows.push('### '+k,'','| IPA | 汉字 | 转写 | 字母文字 |','|---|---|---|---|')
 for(const c of g.cases)rows.push('| '+[c.ipa,c.han,c.roman,c.script].map(x=>x?x.replaceAll('|','&#124;'):'—').join(' | ')+' |')
 rows.push('')
}
rows.push('## 词典问题分类（按次数取前 20 项）','')
for(const [k,v] of Object.entries(r.CMUdict.issues).sort((a,b)=>b[1].count-a[1].count).slice(0,20))rows.push('- '+k+'（'+v.count+'） '+v.examples.map(e=>e.join(' ')).join('、'))
fs.writeFileSync('IPA-AUDIT.md',rows.join('\n')+'\n')
}
