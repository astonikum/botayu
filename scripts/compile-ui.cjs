const fs=require('node:fs')
const {transformSync}=require('esbuild')

// Inline handlers and other modules share global names.
function compile(source){
 return transformSync(source,{charset:'utf8',minifyWhitespace:true,minifySyntax:true,supported:{'template-literal':false}}).code
}
function compileUI(){
 fs.writeFileSync('www/loader.js',compile(fs.readFileSync('scripts/loader.js','utf8')))
 fs.mkdirSync('modules/ui',{recursive:true})
 const names=new Set()
 for(const file of fs.readdirSync('modules')){
  if(!file.endsWith('.js')||/^(bank|keys|statements|problems|figures|translations|cppRuntime|pythonRuntime)\.js$/.test(file))continue
  const source=fs.readFileSync('modules/'+file,'utf8')
  fs.writeFileSync('modules/ui/'+file,compile(source))
  names.add(file.slice(0,-3))
 }
 return names
}
module.exports={compileUI}
