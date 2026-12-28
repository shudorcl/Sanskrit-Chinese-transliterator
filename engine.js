function convert(s,map){
  const pattern=new RegExp(Object.keys(map).sort((a,b)=>b.length-a.length).join('|'),'gu')
  return s.replace(pattern,k=>map[k])
}
const sans={kh:'kʰ',gh:'ɡʱ',ch:'tʃʰ',jh:'dʒʱ',ṭh:'ʈʰ',ḍh:'ɖʱ',th:'tʰ',dh:'dʱ',ph:'pʰ',bh:'bʱ',g:'ɡ',c:'tʃ',j:'dʒ',y:'j',ā:'aː',ī:'iː',ū:'uː',ñ:'ɲ',ṅ:'ŋ',ṭ:'ʈ',ḍ:'ɖ',ṇ:'ɳ',ṛ:'r̩',ś:'ɕ',ṣ:'ʂ',ṃ:'ṃ',ḥ:'h',ḷ:'l̩',ṝ:'r̩ː',ḹ:'l̩ː'}
function iast(s){return convert(s.replaceAll("'",''),sans).replace(/ṃ/g,'m̽')}
function japanese(s){
  return convert(s.replace(/n'/g,'ɴ').replace(/([bcdfghjkmprstz])\1/g,'$1ː'),
    {shi:'ɕi',chi:'tɕi',sh:'ɕ',ch:'tɕ',ts:'ts',fu:'ɸɯ',j:'dʑ',g:'ɡ',y:'j',r:'ɾ',u:'ɯ',ā:'aː',ī:'iː',ū:'ɯː',ē:'eː',ō:'oː'}).replace(/n(?=[^aeiouɯj]|$)/g,'ɴ')
}
const units=s=>s.match(/(?:tʃ|dʒ|tɕ|dʑ|.[̩̽]?)[ʰʱ]?ː?/gu)||[]
const groups=new Map()
for(const row of rows){
  if(row[2]!==row[3]) continue
  if(!groups.has(row[3]))groups.set(row[3],new Map())
  const chars=groups.get(row[3])
  if(!chars.has(row[0]))chars.set(row[0],[])
  chars.get(row[0]).push(row)
}
const lex=[...groups].map(([form,chars])=>({form,chars,phones:units(iast(form))}))
// Editorial tie-breaks only. The source is an inventory, not frequency data.
const preferred={ma:'摩',mā:'摩',na:'那',ra:'羅',la:'羅',ka:'迦',tra:'多羅',dra:'陀羅',sa:'沙',va:'婆',ta:'多',ri:'利',ś:'師',vi:'毗',ya:'耶'}
for(const entry of lex){
  const rank=h=>h===preferred[entry.form]?0:1
  entry.names=[...entry.chars.keys()].sort((a,b)=>rank(a)-rank(b))
}
const families=['aɑæʌə','aɛæ','iɪeɛ','oɔɑ','uʊɯo','əɚɝ','lɾrɹ','bpv','pfɸ','vwf','szθ','tθdð','sɕʂʃʒ','tʃ tɕ','dʒ dʑ ʒ','nŋɲɳɴ','mnɴŋ','tdʈɖ','kɡ','jʝ'].map(x=>x.includes(' ')?x.split(' '):[...x])
const vowel=x=>/^[aeiouɑæʌəɛɪɔʊɯɚɝɒɜ]|̩/.test(x)
const near={'ɹ':'r','ɾ':'r','ɯ':'u','ɴ':'n','ɪ':'i','ʊ':'u','ɒ':'o','ɜ':'a','ɜː':'a','ɔ':'o','æ':'a','ɑ':'a','ʌ':'a','ə':'a','ɚ':'a','ɝ':'a','ʃ':'ɕ','f':'pʰ','ɸ':'pʰ','w':'v','ŋ':'n','z':'s','ð':'d','θ':'tʰ','tɕ':'tʃ','dʑ':'dʒ'}
function distance(a,b){
  if(a==='əʊ'||a==='oʊ')return b==='o'?1:Infinity
  if(a===b)return 0
  if(a==='θ'&&b==='t')return 1
  if(vowel(a)!==vowel(b))return Infinity
  if(near[a]===b)return 1
  const base=x=>x.replace(/[ʰʱː̽]/g,'')
  const x=base(a),y=base(b)
  if(x===y)return 1
  if((x==='ɚ'||x==='ɝ')&&y==='e')return 3
  if(near[x]===y||families.some(c=>c.includes(x)&&c.includes(y)))return 2+(b!==y?1:0)
  return Infinity
}
function edges(input,i,strict){
  const list=[]
  for(const entry of lex){
    const p=entry.phones
    for(const extra of [0,1]){
      const size=p.length-extra
      if(!size||i+size>input.length)continue
      if(extra&&(strict||size!==1||!['a','i','u','e','o'].includes(p[1])||vowel(p[0])))continue
      const from=input.slice(i,i+size)
      let cost=extra?(p[1]==='a'?5:7):0
      const changes=[]
      for(let j=0;j<size;j++){
        cost+=distance(from[j],p[j])
        if(from[j]!==p[j])changes.push(from[j]+' → '+p[j])
      }
      if(!Number.isFinite(cost)||strict&&cost)continue
      if(extra)changes.push('增补 '+p[1])
      // Avoid stranding an onset before its vowel, e.g. sv | o.
      const breaksCluster=extra&&/^[tkpbdɡ]$/.test(from[0])&&/^[rɹɾl]$/.test(input[i+1])
      const split=!vowel(p.at(-1))&&i+size<input.length&&vowel(input[i+size])
      list.push({...entry,from:from.join(''),end:i+size,cost,changes,penalty:split?3:breaksCluster?2:0})
    }
  }
  return list
}
// Lossy IPA fallback. Preserve the original input for display and strict lookup.
const ipaFallback={
  y:'i',ɨ:'i',ʉ:'u',ʏ:'ɪ',ø:'e',ɘ:'ə',ɵ:'o',ɤ:'o',œ:'ɛ',ɞ:'ɔ',ɐ:'a',ɶ:'a',
  c:'k',ɟ:'ɡ',q:'k',ɢ:'ɡ',ɱ:'m',ʙ:'b',ʀ:'r',ⱱ:'v',ɽ:'r',β:'v',ʐ:'ʒ',ç:'ɕ',ʝ:'j',
  x:'h',ɣ:'ɡ',χ:'h',ʁ:'r',ħ:'h',ʕ:'h',ɬ:'l',ɮ:'l',ʋ:'v',ɻ:'r',ɰ:'w',ɭ:'l',ʎ:'l',ʟ:'l',ɫ:'l',
  ʍ:'w',ɥ:'j',ʜ:'h',ʢ:'h',ʡ:'h',ɦ:'h',ʑ:'ʒ',ɺ:'l',ɧ:'ʃ',ɓ:'b',ɗ:'d',ʄ:'ɡ',ɠ:'ɡ',ʛ:'ɡ',
}
function foldIPA(text){
  return text.replaceAll('ç','ɕ').normalize('NFD').replace(/[ɫ]/gu,'l')
    .replace(/([mnl])̩/gu,'ə$1')
    .replace(/[̴̥̬̹̜̟̠̯̤̰̼̝̞̘̙̪̺̻̈̽̃̚ˠˤʼ]/gu,'')
    .replace(/[˥˦˧˨˩ꜜꜛ↗↘̋́̄̀̏̌̂᷄᷅᷈]/gu,'')
    .replace(/[ˑ̆]/gu,'').replace(/^ʔ(?=[aeiouɑɒæɛəʌɜɚɝɪʊɔ])/u,'h').replace(/[|‖‿ʔ]/gu,'.')
    .replace(/[͜͡]/gu,'').replace(/˞/gu,'r').replace(/ʷ/gu,'w').replace(/ʲ/gu,'j')
    .replace(/ⁿ/gu,'n').replace(/ˡ/gu,'l')
    .replace(/ʈʂʰ/gu,'tʃʰ').replace(/ʈʂ/gu,'tʃ')
    .replace(/./gu,c=>ipaFallback[c]??c)
}
function cleanIPA(ipa){
  return ipa.trim().normalize().replace(/^\/(.*)\/$|^\[(.*)\]$/,'$1$2')
    .replaceAll('g','ɡ').replace(/([td])[͜͡](?=[ʃʒɕʑ])/gu,'$1')
}
function solve(ipa,strict,expand=false,infer=false){
  const raw=cleanIPA(ipa)
  const clean=strict?raw:foldIPA(raw)
  const folded=raw!==clean
  const input=clean.split(/[ˈˌ.]/).flatMap(part=>{
    const phones=units(part)
    if(!strict)for(let i=1;i<phones.length;i++){
      if(phones[i]==='ʊ'&&['ə','o'].includes(phones[i-1]))phones.splice(i-1,2,phones[i-1]+'ʊ')
    }
    return phones
  })
  if(/\s/.test(clean))throw Error('一次只拟译一个词，请去掉空格。')
  if(!input.length||input.length>48)throw Error('请输入 1 至 48 个音素的单词。')
  // Search segmentations first so spelling alternatives cannot crowd them out.
  const dp=Array.from({length:input.length+1},()=>[])
  dp[0]=[{cost:0,score:0,parts:[]}]
  let far=0
  const compare=(a,b)=>(expand||infer?0:Number(!!a.cost)-Number(!!b.cost))||a.score-b.score||a.parts.length-b.parts.length
  for(let i=0;i<input.length;i++){
    if(!dp[i].length)continue
    dp[i].sort(compare)
    const keep=dp[i].slice(0,24)
    const available=edges(input,i,strict)
    if(infer)available.push(...inferredEdges(input,i))
    for(const edge of available){
      far=Math.max(far,edge.end)
      const inserted=edge.changes.some(c=>c.startsWith('增补'))
      const cluster=edge.phones.slice(1).some((p,j)=>!vowel(p)&&!vowel(edge.phones[j]))
      const beforeVowel=vowel(input[i+1]||'')
      const onset=inserted&&!beforeVowel
      let bias=infer==='free'?(edge.sounds?0:1.3):edge.sounds?1:0
      if(expand){
        if(cluster)bias+=7
        if(onset)bias-=edge.changes.includes('增补 a')?4.5:5
        if(!inserted&&!vowel(edge.phones.at(-1))&&!/[mnŋɴṃ]/u.test(edge.phones.at(-1)))bias+=3
        if(onset&&edge.penalty===2)bias-=2
      }else if(cluster&&edge.from.startsWith('θ')&&edge.phones[0]==='s'){
        // Do not favor s+r solely to avoid giving dental θ its own vowel.
        bias+=5
      }
      for(const path of keep){
        const score=path.score+edge.cost+edge.penalty+bias+0.35
        dp[edge.end].push({score,cost:path.cost+edge.cost,parts:[...path.parts,edge]})
      }
    }
  }
  const paths=dp.at(-1).sort(compare)
  if(!paths.length)throw Error('从「'+input.slice(far).join('')+'」起无法匹配，请修改读音或使用近似模式。')
  const seen=new Set(),out=[]
  function offer(path,slot=-1,rank=0){
    const parts=path.parts.map((p,i)=>({...p,han:p.names[i===slot?rank:0]}))
    const text=parts.map(p=>p.han).join('')
    if(!seen.has(text)&&out.length<5){
      seen.add(text)
      out.push({...path,parts,text,cost:path.cost+Number(folded),folded:folded?raw+' → '+clean:''})
    }
  }
  const best=paths[0]
  const shortlist=paths.filter(p=>p.score<=best.score+2.5&&(best.cost||!p.cost)).slice(0,24)
  offer(best)
  for(const p of shortlist){
    if(out.length>=3)break
    if(p.parts.map(e=>e.end).join()!==best.parts.map(e=>e.end).join()||
       (infer&&p.parts.some((e,i)=>e.sounds&&e.form!==best.parts[i]?.form)))offer(p)
  }
  for(let rank=1;rank<=5&&out.length<5;rank++){
    best.parts.forEach((p,i)=>{if(p.names[rank])offer(best,i,rank)})
  }
  for(const p of shortlist)offer(p)
  return out
}

// Maximize covered phones without inventing a reading for an unattested segment.
function strictGaps(ipa){
  const input=cleanIPA(ipa).split(/[ˈˌ.]/).flatMap(units)
  const dp=[{missing:0,parts:[]}]
  for(let i=0;i<input.length;i++){
    const choices=edges(input,i,true)
    choices.push({from:input[i],end:i+1,missing:true})
    for(const edge of choices){
      const missing=dp[i].missing+Number(!!edge.missing)
      const old=dp[edge.end]
      if(!old||missing<old.missing||(missing===old.missing&&dp[i].parts.length+1<old.parts.length)){
        dp[edge.end]={missing,parts:[...dp[i].parts,edge]}
      }
    }
  }
  return dp.at(-1).parts
}

// A coarse retrieval key only. Always display the actual Late Han reconstruction.
const lhFold={'ɪ':'i','ɯ':'u','ʊ':'u','ɔ':'o','ɒ':'o','æ':'a','ɑ':'a','ə':'a','ʌ':'a','ɛ':'e','ɡ':'g','ɹ':'l','ɾ':'l','r':'l','ɕ':'ś','ʂ':'ṣ','ʃ':'ś','ʈ':'ṭ','ɖ':'ḍ','ɳ':'ṇ','ɲ':'ń'}
function lhKey(s){
  return s.replace(/[ᴮᶜː]/gu,'').replace(/^ʔ/,'').replace(/./gu,c=>lhFold[c]??c)
}
let lateHan
function lateIndex(){
  if(lateHan)return lateHan
  lateHan=new Map()
  for(const [han,readings] of Object.entries(evidenceData.lh)){
    if(!/^\p{Script=Han}$/u.test(han))continue
    for(const sound of readings){
      const key=lhKey(sound)
      if(!lateHan.has(key))lateHan.set(key,[])
      lateHan.get(key).push({han,sound})
    }
  }
  return lateHan
}
function inferredEdges(input,i){
  const out=[]
  for(let n=1;n<=3&&i+n<=input.length;n++){
    const phones=input.slice(i,i+n)
    const from=phones.join(''),key=lhKey(from)
    if(!/^[^aeiou]?([aeiou])[nmŋptk]?$/.test(key))continue
    if(i+n<input.length&&vowel(input[i+n])&&/[ptk]$/.test(key))continue
    const keys=[key]
    if(/i[ptk]$/.test(key))keys.push(key.replace(/i(?=[ptk]$)/,'ie'),key.replace(/i(?=[ptk]$)/,'e'))
    for(const k of keys){
      const hits=lateIndex().get(k)
      if(!hits)continue
      const chars=new Map(),sounds=new Map()
      const rank=({han,sound})=>Number(sound!==from)*4+Number(/[ᴮᶜ]/u.test(sound))*2+Math.min(3,evidenceData.lh[han].length-1)
      for(const {han,sound} of hits.slice().sort((a,b)=>rank(a)-rank(b))){
        if(chars.has(han)||groups.get(key)?.has(han))continue
        chars.set(han,[])
        sounds.set(han,sound)
        if(chars.size===8)break
      }
      if(!chars.size)continue
      const names=[...chars.keys()]
      out.push({from,phones,end:i+n,names,chars,sounds,form:k,cost:1+(k!==key?1:0),penalty:0,
        changes:['后汉拟音反查 · 非该段实见对音',...(k!==key?['近韵 '+key+' → '+k]:[])]})
    }
  }
  return out
}
function withLateHan(ipa,mode,scope,lang,term){
  const tableOnly=mode===1||scope==='table'
  let original
  try{original=applyEvidence(solve(ipa,mode===1,mode===2),lang,term,ipa)}
  catch(e){
    if(tableOnly||!e.message.includes('无法匹配'))throw e
    return solve(ipa,false,mode===2,scope)
  }
  if(tableOnly)return original
  const extras=how=>solve(ipa,false,mode===2,how).filter(x=>x.parts.some(p=>p.sounds))
  const extra=extras(scope)
  if(!extra.length&&scope==='enhanced')extra.push(...extras('free'))
  const ordered=scope==='free'&&!original[0].witness?[...extra.slice(0,3),...original]:[original[0],...extra.slice(0,2),...original.slice(1)]
  return ordered.filter((x,i)=>ordered.findIndex(y=>x.text===y.text)===i).slice(0,5)
}
