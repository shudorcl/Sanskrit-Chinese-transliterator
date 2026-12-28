const translators=['支謙','鳩摩羅什','玄奘']
const reviewed=[
  ['Vimalakīrti','vimalakīrtir','維摩詰','維摩詰','無垢稱','支谦栏中「漢言無垢稱」为括注释义，不是第二个音译。玄奘正文使用意译。','2-1'],
  ['Vaiśālī','vaiśālyāṃ','維耶離','毘耶離','廣嚴城','前两译音译，玄奘意译。'],
  ['bhikṣu','bhikṣusaṃghena','比丘','比丘','苾芻','取复合词前项，三译皆用音译。'],
  ['bhagavat','bhagavān','佛','佛','薄伽梵','此处「佛」为称谓替换，玄奘保留音译。'],
  ['Āmrapālī','āmrapālīvane','奈氏樹園','菴羅樹園','菴羅衛林','此处记录完整园名，樹園、林等成分不作对音。']
]
// Only whole, reviewed phonetic terms in the Zhi Qian column can break ties.
// No letter weights are learned from paragraph co-occurrence.
const reviewedPhonetic=new Set(['vaiśālī','bhikṣu','vimalakīrti'])
// Recover attested combinations overlooked by the five displayed spelling variants.
function spell(parts,text){
  const memo=new Map()
  function match(i,pos){
    if(i===parts.length)return pos===text.length?[]:null
    const key=i+':'+pos
    if(memo.has(key))return memo.get(key)
    for(const han of parts[i].names){
      if(!text.startsWith(han,pos))continue
      const rest=match(i+1,pos+han.length)
      if(rest)return [{...parts[i],han},...rest]
    }
    memo.set(key,null)
    return null
  }
  return match(0,0)
}
function applyEvidence(paths,lang,word,ipa){
  const term=word.trim().normalize().toLowerCase()
  if(lang!=='sa'||ipa!==iast(term))return paths
  const entry=reviewedPhonetic.has(term)&&reviewed.find(r=>r[0].toLowerCase()===term)
  const paperRow=evidenceData.article.find(r=>r[0]===term&&['asura','bhikṣuṇī','upāli','garuḍa','subhūti','sumeru','tuṣita','rāhula','upāsaka','upāsikā'].includes(term))
  if(!entry&&!paperRow)return paths
  const text=entry?entry[2]:paperRow[1]
  for(const path of paths){
    if(path.cost)continue
    const parts=spell(path.parts,text)
    if(!parts)continue
    const ref=entry?(entry[6]||'1-1'):paperRow[4]
    const url=entry?'https://bcbs.eduhk.hk/vimala/view/'+ref:'https://dlbs.liberal.ntu.edu.tw/FT/JA/592161.pdf#page='+(ref-236)
    const witness=entry?'支謙译例 · '+ref:'支謙译例 · 廖文第 '+ref+' 页'
    return [{...path,parts,text,witness,url},...paths.filter(x=>x.text!==text)].slice(0,5)
  }
  return paths
}
function sourceLink(parent,key){
  const link=add(parent,'a',key)
  link.href='https://bcbs.eduhk.hk/vimala/view/'+key
  link.target='_blank'
  link.rel='noopener noreferrer'
}
function columns(parent,values){
  const grid=add(parent,'div','','three')
  values.forEach((v,i)=>{
    const cell=add(grid,'div','')
    add(cell,'small',translators[i])
    add(cell,'div',v||'—')
  })
}
function evidence(parent,row,canTry){
  const item=add(parent,'article','','evidence')
  const bar=add(item,'div','','bar')
  add(bar,'strong',row[0])
  if(canTry)button(bar,'试拟此词 →',()=>{
    $('lang').value='sa'
    $('source').value=row[0]
    tab('home')
    read()
    run()
    $('form').scrollIntoView({block:'center'})
  })
  const key=row[6]||'1-1'
  add(item,'div','《維摩詰經》'+key+'　原文词形 '+row[1],'note')
  columns(item,row.slice(2,5))
  const note=add(item,'div',row[5]+'　核对段落 ','note')
  sourceLink(note,key)
}
function showAttested(){
  const panel=$('attested')
  panel.replaceChildren()
  const q=sanskritInput()
  const item=reviewed.find(r=>r[0].toLowerCase()===q||r[1]===q)
  panel.hidden=!item||$('lang').value!=='sa'
  if(!panel.hidden){
    add(panel,'h2','译本实见 · 供对照')
    evidence(panel,item,false)
    add(panel,'h2','按输入读音拟译')
  }
}
function compareTerms(){
  const q=$('filter').value.trim().normalize().toLowerCase()
  const target=$('comparisons')
  target.replaceChildren()
  for(const term of corpusData.terms){
    const cols=term.counts.map(entries=>entries.map(([w,n])=>w+' × '+n).join('、'))
    if(q&&![term.stem,...cols].some(s=>s.includes(q)))continue
    const item=add(target,'article','','evidence')
    add(item,'strong',term.stem+'　·　'+Object.keys(term.refs).length+' 段')
    columns(item,cols)
    const refs=add(item,'details','')
    add(refs,'summary','查看逐段记录')
    for(const [key,v] of Object.entries(term.refs)){
      const row=add(refs,'div','','ref')
      sourceLink(row,key)
      add(row,'span',v.map(a=>a.join('、')||'—').join('   /   '))
    }
  }
  if(!target.children.length)add(target,'p','预设词表中未找到匹配项。')
}
function showParallel(){
  $('coverage').textContent='香港教育大学梵漢對勘雙語語料庫 · '+(corpusData.total?'已分析 '+corpusData.total+' 段。':'')+'以下译例经人工核读。仅支谦整词音译可在直接匹配中优先。'
  $('verified').replaceChildren()
  for(const row of reviewed)evidence($('verified'),row,true)
  $('filter').oninput=compareTerms
  compareTerms()
}
