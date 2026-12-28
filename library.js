const labels={
  lotus:'法華經 · 竺法護 / 鳩摩羅什',vimala:'維摩詰經 · 支謙 / 鳩摩羅什 / 玄奘',
  abhi:'俱舍論七 · 真諦 / 玄奘',jsl29:'俱舍論一 · 真諦 / 玄奘'
}
function readings(parent,word){
  const gloss=[...word].map(h=>h+' '+(evidenceData.lh[h]?.join('、')||'未收')).join('　')
  const line=add(parent,'div','','note')
  const link=add(line,'a','后汉拟音')
  link.href='https://zenodo.org/records/14567004'
  link.target='_blank'
  add(line,'span','　'+gloss)
}
function paper(parent,row){
  const [term,zhi,shi,xuan,page,n]=row
  const box=add(parent,'article','','evidence')
  add(box,'strong',term)
  columns(box,[zhi,shi,xuan])
  const a=add(box,'a','廖湘美（2018）第 '+page+' 页 · 例 '+n+' ↗','note')
  a.href='https://dlbs.liberal.ntu.edu.tw/FT/JA/592161.pdf#page='+(page-236)
  a.target='_blank'
}
function observed(parent,row){
  const [term,path,type,cols]=row
  const box=add(parent,'article','','evidence')
  add(box,'strong',term)
  add(box,'div',cols.map(x=>x||'—').join('　/　'))
  const a=add(box,'a',labels[path.split('/')[1]]+' · '+type+' · '+path.split('/').pop()+' ↗','note')
  a.href='https://bcbs.eduhk.hk'+path
  a.target='_blank'
}
function showExtras(panel,q){
  const entries=evidenceData.article.filter(r=>r[0]===q)
  const terms=evidenceData.observations.filter(r=>r[0].toLowerCase()===q&&r[2]==='词级对应')
  if(!entries.length&&!terms.length)return
  panel.hidden=false
  const details=add(panel,'details','', 'evidence')
  add(details,'summary','另见 '+(entries.length+terms.length)+' 条译例（含意译，点击对照）')
  entries.forEach(r=>paper(details,r))
  terms.slice(0,10).forEach(r=>observed(details,r))
}
function library(){
  const data=evidenceData
  $('progress').textContent=data.publicView?'教大词级短译例 '+data.observations.length+' 条 · 快照 '+data.latest+' UTC':Object.entries(data.counts).map(([k,n])=>k+' '+n).join('　')+
    '　·　已发现待处理 '+data.pending+' 页，异常 '+data.errors+' 页。快照 '+data.latest+' UTC。'
  const target=$('found')
  function search(limit=20){
    target.replaceChildren()
    const q=$('searchAll').value.normalize().trim().toLowerCase()
    const scope=$('scope').value
    const articles=scope&&scope!=='paper'?[]:data.article.filter(r=>r.slice(0,4).some(s=>s.includes(q)))
    const hits=data.observations.filter(r=>(!scope||r[1].startsWith('/'+scope+'/'))&&[r[0],...r[3]].some(s=>s.toLowerCase().includes(q)))
    add(target,'p','论文 '+articles.length+' 条 · 教大 '+hits.length+' 条')
    articles.slice(0,limit).forEach(r=>paper(target,r))
    hits.slice(0,Math.max(0,limit-articles.length)).forEach(r=>observed(target,r))
    if(articles.length+hits.length>limit)button(target,'显示更多 ↓',()=>search(limit+30))
  }
  $('searchAll').oninput=()=>search()
  $('scope').onchange=()=>search()
  search()
}
