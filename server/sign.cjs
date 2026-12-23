const fs=require('node:fs'),crypto=require('node:crypto')
const dir='modules/'
const key=fs.readFileSync(process.env.BOTAYU_SIGNING_KEY)
const modules=require('../modules/catalog.json')
const translations=require('../scripts/short-ru.json')
fs.writeFileSync(dir+'translations.js','const shortRussian='+JSON.stringify(translations)+'\n')
const before=['base'],after=['registry','studio','profile','app']
const compiled=require('../scripts/compile-ui.cjs').compileUI()
const deferred=['cppRuntime','pythonRuntime','figures']
const files={}
function describe(name){
 const data=fs.readFileSync(dir+name+'.js')
 return {hash:crypto.createHash('sha256').update(data).digest('hex'),size:data.length}
}
for(const name of new Set([...before,...modules.flatMap(m=>m.files),...after])){
 files[name]=describe(name)
 if(compiled.has(name))files[name].ui=describe('ui/'+name)
}
const body=JSON.stringify({format:4,revision:Date.now(),modules,before,after,files,deferred})
const sig=crypto.sign('sha256',Buffer.from(body),{key,dsaEncoding:'ieee-p1363'}).toString('base64')
fs.writeFileSync(dir+'manifest-v4.json',JSON.stringify({body,sig}))
