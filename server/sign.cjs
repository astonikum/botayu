const fs=require('node:fs'),crypto=require('node:crypto')
const dir='modules/'
const key=fs.readFileSync(process.env.BOTAYU_SIGNING_KEY)
const modules=require('../modules/catalog.json')
const before=['base'],after=['registry','studio','app']
// Only aggregate tag counts and rows with offline statements belong to the small module.
const read=name=>fs.readFileSync(dir+name+'.js','utf8')
const rows=JSON.parse(read('problems').split('const problemIndex=')[1])
const ids=new Set([...read('workshop').split('const practiceNotes={')[1].matchAll(/^ '([^']+)':'/gm)].map(m=>m[1]))
const local=rows.filter(r=>ids.has(r[1]))
const tags={}
for(const row of rows)for(const t of row[3])tags[t]=(tags[t]||0)+1
if(!local.length)throw Error('Missing local statements')
fs.writeFileSync(dir+'olindex.js','const olIndex='+JSON.stringify({count:rows.length,tags,local})+'\n')
const files={}
for(const name of new Set([...before,...modules.flatMap(m=>m.files),...after])){
 const data=fs.readFileSync(dir+name+'.js')
 files[name]={hash:crypto.createHash('sha256').update(data).digest('hex'),size:data.length}
}
const body=JSON.stringify({format:4,revision:Date.now(),modules,before,after,files})
const sig=crypto.sign('sha256',Buffer.from(body),{key,dsaEncoding:'ieee-p1363'}).toString('base64')
fs.writeFileSync(dir+'manifest-v4.json',JSON.stringify({body,sig}))
