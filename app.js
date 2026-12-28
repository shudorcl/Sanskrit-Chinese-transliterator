const $=id=>document.getElementById(id)
function add(parent,tag,value,cls){
  const el=document.createElement(tag)
  el.textContent=value
  if(cls)el.className=cls
  parent.append(el)
  return el
}
function button(parent,label,fn,active=false){
  add(parent,'button',label,active?'on':'').onclick=fn
}
function read(){
  $('attested').hidden=true
  $('result').replaceChildren()
  $('ipaNote').textContent=''
  const s=$('source').value.trim().normalize().toLowerCase()
  const lang=$('lang').value
  let options=[]
  if(lang==='en')options=Object.hasOwn(words,s)?words[s]:[]
  else if(lang==='ja'&&/^[a-zāīūēō']+$/.test(s))options=[japanese(s)]
  else if(lang==='sa'&&sanskritInput())options=[iast(sanskritInput())]
  else if(lang==='ipa')options=[s]
  $('ipa').value=options[0]||''
  showScript()
  $('variants').replaceChildren()
  for(const v of options)add($('variants'),'option',v)
  $('variants').hidden=options.length<2
  if(!options.length) $('result').textContent='未找到读音，请检查输入语言或手填 IPA。'
}
const cite=r=>r[1]+' · '+r[18]+' · 序 '+r[19]+(r[9]?' · '+r[9]:'')
const isInferred=x=>x.parts.some(p=>p.sounds)
const formLabel=p=>p.sounds?p.sounds.get(p.han)+' *':p.form
function render(paths,index){
  const out=$('result'),path=paths[index]
  out.replaceChildren()
  const panel=add(out,'div','','panel'),bar=add(panel,'div','','bar')
  add(bar,'span',path.witness||(isInferred(path)?'古音推拟 * · 非原表对音':'现代拟译　/　'+(path.cost?'含近似':'逐段直接匹配')))
  const actions=add(bar,'div','')
  function copy(label,value){
    button(actions,label,async e=>{
      try{await navigator.clipboard.writeText(value);e.target.textContent='已复制'}
      catch{window.prompt('请复制',value)}
    })
  }
  copy('复制结果',path.text)
  copy('含出处',[path.text+'（'+(path.witness||(isInferred(path)?'含古音推拟':'现代拟译'))+'）', $('source').value+'  '+$('ipa').value,...(path.folded?[path.folded]:[]),
    ...(path.witness?[path.url]:[]),
    ...path.parts.map(p=>p.han+'　/'+p.from+'/ → '+formLabel(p)+'（'+(p.changes.join('、')||'直接')+'）　'+(p.sounds?'Schuessler 后汉拟音 https://zenodo.org/records/14567004':p.chars.get(p.han).map(cite).join('；'))),
    ...(path.parts.some(p=>!p.sounds)?['据俞敏《後漢三國梵漢對音譜》，古音小镜 http://www.kaom.net/sgy_fanhan.php']:[])].join('\n'))
  const strip=add(panel,'div','','segments')
  const anchors=[]
  for(const [i,p] of path.parts.entries()){
    const chip=add(strip,'button','','segment')
    add(chip,'span',p.han,'glyph')
    add(chip,'span',formLabel(p),'form')
    add(chip,'span','/'+p.from+'/','sound')
    chip.setAttribute('aria-label','查看 '+p.han+' 的依据')
    chip.onclick=()=>{anchors[i].scrollIntoView({block:'center'});anchors[i].focus({preventScroll:true})}
  }
  add(panel,'span','字头 · 对音或拟音 * · 输入音段　 /　点字查看出处','legend')
  const choices=add(out,'div','','choices')
  paths.forEach((x,i)=>{
    const option=add(choices,'button','',index===i?'on':'')
    option.onclick=()=>render(paths,i)
    option.setAttribute('aria-pressed',String(index===i))
    add(option,'span',x.text)
    const changed=x.parts.map(p=>p.end).join()!==paths[0].parts.map(p=>p.end).join()
    add(option,'small',x.custom?'已换字':isInferred(x)?'古音推拟':!i?'首选':changed?'另一切分':x.parts.map(p=>p.form).join()===paths[0].parts.map(p=>p.form).join()?'同音换字':'另一对音')
  })
  add(out,'h2','逐段考据')
  add(out,'p',path.witness?'支谦译文实见此词，优先展示。下方逐段切分由程序生成，各字对音可来自其他译者。':'直接指输入与谱中转写按当前规则相符。近似步骤由程序推算；同音选字使用编辑偏好，非历史频率。')
  path.parts.forEach(p=>{
    const row=add(out,'div','','row')
    anchors.push(row)
    row.tabIndex=-1
    add(row,'strong',p.han)
    const info=add(row,'div','')
    add(info,'div','/'+p.from+'/ → '+formLabel(p)+'　'+(p.cost?'近似':'直接'))
    readings(info,p.han)
    if(p.changes.length)add(info,'div',p.changes.join('　·　'),'changes')
    for(const r of p.chars.get(p.han))add(info,'div','原文 '+r[2]+' · '+cite(r),'note')
    if(p.chars.size>1){
      const sel=add(row,'select','')
      sel.setAttribute('aria-label','替换 '+p.han)
      for(const h of p.names)add(sel,'option',h+' · '+(p.sounds?'推拟 '+p.sounds.get(h):p.chars.get(h)[0][1])).value=h
      sel.value=p.han
      sel.onchange=()=>{
        const text=path.parts.map(x=>x===p?sel.value:x.han).join('')
        const duplicate=paths.findIndex(x=>x.text===text)
        if(duplicate>=0)return render(paths,duplicate)
        path.custom=true
        delete path.witness
        p.han=sel.value
        path.text=text
        render(paths,index)
      }
    }
  })
}
function renderStrictGaps(ipa){
  const out=$('result')
  out.replaceChildren()
  const panel=add(out,'div','','panel')
  add(panel,'span','严格对音 · □ 表示无直接对音，未补韵','legend')
  const strip=add(panel,'div','','segments')
  for(const p of strictGaps(ipa)){
    const chip=add(strip,'div','','segment')
    const han=p.missing?'□':p.names[0]
    add(chip,'span',han,'glyph')
    add(chip,'span',p.missing?'缺音':p.form,'form')
    add(chip,'span','/'+p.from+'/','sound')
    if(!p.missing)add(out,'p',han+' · '+p.chars.get(han).map(cite).join(' / '))
  }
  button(out,'切换到补韵展开',()=>{$('mode').selectedIndex=2;run()})
}
function run(){
  showScript()
  showAttested()
  if($('lang').value==='sa')showExtras($('attested'),sanskritInput())
  const ipa=$('ipa').value.trim().normalize()
  const mode=$('mode').selectedIndex
  $('modeHint').textContent=['保留整段对音，必要时拆分或补韵。','只接受谱中直接对音，不替音、不补韵。','优先拆开辅音丛，补 a 等元音。天城文仍按原读音拟写。'][mode]
  const raw=cleanIPA(ipa),folded=foldIPA(raw)
  $('ipaNote').textContent=mode!==1&&raw!==folded?'近似处理 · '+raw+' → '+folded+'（声调和部分附加特征不参与匹配）':''
  const range=$('range')
  if(mode===1&&range.value!=='table'){range.previousScope=range.value;range.value='table'}
  if(mode!==1&&range.previousScope){range.value=range.previousScope;delete range.previousScope}
  range.disabled=mode===1
  const scope=range.value||'enhanced'
  if(mode!==1)$('modeHint').textContent+=scope==='table'?' 只用谱中译字。':scope==='free'?' 优先推拟，保留实见整词，不筛字义。':' 原表优先，另列后汉拟音候选。'
  try{render(withLateHan(ipa,mode,scope,$('lang').value,$('lang').value==='sa'?sanskritInput():$('source').value),0)}
  catch(e){
    if(mode===1&&e.message.includes('无法匹配'))return renderStrictGaps(ipa)
    $('result').textContent=$('ipa').value?e.message:'请先输入读音，词典外的名字可手填 IPA。'}
}
$('form').onsubmit=e=>{e.preventDefault();run()}
$('source').oninput=read
$('lang').onchange=()=>{read();run()}
$('ipa').oninput=()=>{$('ipaNote').textContent='';showScript();$('attested').hidden=true;$('result').replaceChildren();$('variants').selectedIndex=-1}
$('variants').onchange=()=>{$('ipa').value=$('variants').value;run()}
$('mode').onchange=run
$('range').onchange=run
for(const [s,lang] of [['Mika','ja'],['Transformer','en'],['Christopher','en'],['bhikṣu','sa'],['संस्कृतम्','sa'],['Vaiśālī','sa'],['Kumāra','sa'],['ænˈθrɒp.ɪk','ipa'],['/mara/','ipa']]){
  button($('samples'),s,()=>{$('lang').value=lang;$('source').value=s;read();run()})
}
function lookup(){
  const q=$('query').value.trim().normalize().toLowerCase()
  const list=rows.filter(r=>!q||r[19]===q||r[3]===q||r[0].includes(q)||r[1].includes(q)||r[2]===q)
  const target=$('matches')
  target.replaceChildren()
  add(target,'p',list.length+' 条记录 · 原文与对音不同的条目仅供查阅')
  for(const r of list){
    const row=add(target,'div','','row')
    add(row,'strong',r[0])
    const info=add(row,'div','对音 '+r[3]+'　原文 '+r[2])
    readings(info,r[0])
    add(info,'div',cite(r),'note')
  }
}
$('query').oninput=lookup
function tab(id){
  for(const [buttonId,section] of [['home','tool'],['browse','catalog'],['compare','parallel'],['sources','archive']]){
    $(section).hidden=id!==buttonId
    $(buttonId).classList.toggle('on',id===buttonId)
  }
  if(id==='sources')library()
  if(id==='browse')lookup()
  if(id==='compare')showParallel()
}
for(const id of ['home','browse','compare','sources'])$(id).onclick=()=>tab(id)
if(!corpusData.total){
  $('sources').hidden=true
  $('comparisons').hidden=true
  $('filter').hidden=true
  $('parallel').querySelectorAll('h2, h2 + p').forEach(el=>el.hidden=true)
}
read()
run()
