// Classical Sanskrit, with independent vowels and dependent signs in matching order.
const saVowels='a ā i ī u ū ṛ ṝ ḷ ḹ e ai o au'.split(' ')
const saLetters='अआइईउऊऋॠऌॡएऐओऔ'
const saSigns=' ा ि ी ु ू ृ ॄ ॢ ॣ े ै ो ौ'.split(' ')
const saStops='k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v ś ṣ s h'.split(' ')
const saGlyphs='कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह'
function devanagari(s){
  let out='',pending=false
  for(const t of s.match(/ai|au|[kgcjṭḍtdpb]h|./gu)||[]){
    const v=saVowels.indexOf(t),c=saStops.indexOf(t)
    if(c>=0)out+=(pending?'्':'')+saGlyphs[c]
    else if(v>=0)out+=pending?saSigns[v]:saLetters[v]
    else if(!pending && /[ṃḥ']/u.test(t) && out)out+=t==='ṃ'?'ं':t==='ḥ'?'ः':'ऽ'
    else return ''
    pending=c>=0
  }
  return out+(pending?'्':'')
}
function sanskritInput(){
  const s=$('source').value.trim().normalize().toLowerCase().replaceAll('ṁ','ṃ').replaceAll('’',"'")
  if(!/[\u0900-\u097f]/.test(s))return devanagari(s)?s:''
  const chars=[...s.replace(/[\u200c\u200d]/g,'').replaceAll('ॐ','ओं')]
  let out=''
  for(let i=0;i<chars.length;i++){
    const t=chars[i],c=saGlyphs.indexOf(t),v=saLetters.indexOf(t)
    if(c>=0){
      out+=saStops[c]
      const sign=saSigns.indexOf(chars[i+1])
      if(chars[i+1]==='्')i++
      else if(sign>0){out+=saVowels[sign];i++}
      else out+='a'
    }else if(v>=0)out+=saVowels[v]
    else if('ंःऽ'.includes(t))out+="ṃḥ'"['ंःऽ'.indexOf(t)]
    else return ''
  }
  return devanagari(out)===chars.join('')?out:''
}
const saApprox={'ɹ':'r','ɾ':'r','ɴ':'n','ɯ':'u','ɪ':'i','ʊ':'u','ɒ':'o','ɜ':'a','ɔ':'o','æ':'a','ɑ':'ā','ʌ':'a','ə':'a','ɛ':'e',
  'ɚ':'ar','ɝ':'ar','ʃ':'ś','ʒ':'j',f:'ph','ɸ':'ph',w:'v',z:'s','ð':'d','θ':'th','tɕ':'c','dʑ':'j','ɦ':'h','ɳ':'ṇ'}
const saPhones=new Map([...saStops,...saVowels,'ṃ'].map(t=>[iast(t),t]))
function approximateSanskrit(ipa){
  const input=foldIPA(cleanIPA(ipa)).replace(/eɪ/g,'e').replace(/[oə]ʊ/g,'o').replace(/[ˈˌ.]/g,'')
  let out=''
  for(const p of units(input)){
    const base=p.replace(/ː$/,'')
    const t=saPhones.get(base)||saApprox[base]
    if(!t)return ''
    out+=p===base?t:({a:'ā',i:'ī',u:'ū',ṛ:'ṝ',ḷ:'ḹ',e:'e',o:'o'}[t]||t+t)
  }
  return out.replace(/n(?=[kg])/g,'ṅ').replace(/n(?=[cj])/g,'ñ')
}
function showScript(){
  const box=$('scriptBox'),ipa=$('ipa').value.trim().normalize()
  const original=$('lang').value==='sa'?sanskritInput():''
  const exact=original && iast(original)===ipa
  const roman=exact?original:approximateSanskrit(ipa)
  const text=devanagari(roman)
  box.replaceChildren()
  box.hidden=!ipa
  if(!ipa)return
  if(!text){add(box,'span','含未支持的音标，无法完整拟写天城文。','note');return}
  const body=add(box,'div','')
  add(body,'small',exact?'梵语正字 · 天城文':'迫真梵写 · 依读音近拟')
  add(body,'div',text,'deva').lang='sa'
  add(body,'span',roman+'　·　IAST','note')
  if(!exact)add(body,'div','按梵语音系取近音，未核实为梵语词。','note')
  const actions=add(box,'div','')
  for(const [label,value] of [['复制天城文',text],['复制 IAST',roman]]){
    button(actions,label,async e=>{
      try{await navigator.clipboard.writeText(value);e.target.textContent='已复制'}
      catch{window.prompt('请复制',value)}
    })
  }
  if(!exact)button(actions,'用梵写拟译 →',()=>{
    $('lang').value='sa';$('source').value=roman;read();run()
  })
}
