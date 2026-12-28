const fs = require('node:fs')
const path = require('node:path')
process.chdir(__dirname)
const files = ['index.html','style.css','rows.js','words.js','engine.js','corpus-data.js',
  'parallel.js','library.js','sanskrit.js','app.js','CMU-LICENSE.txt']
fs.mkdirSync('dist',{recursive:true})
for(const name of fs.readdirSync('dist')){
  if(!files.includes(name) && name !== 'evidence.js') throw Error('Unexpected asset: '+name)
}
for(const file of files) fs.copyFileSync(file,path.join('dist',file))
const raw = fs.readFileSync('evidence.js','utf8').trim()
const {article,lh,observations,latest} = JSON.parse(raw.slice(raw.indexOf('{')).replace(/;$/,''))
const terms = observations.filter(r=>r[2]==='词级对应' && r[3].every(s=>!s || s.length<=10))
const data = {article,lh,observations:terms,latest,publicView:true}
fs.writeFileSync('dist/evidence.js','const evidenceData='+JSON.stringify(data)+';\n')
