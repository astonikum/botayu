const fs=require('node:fs'),crypto=require('node:crypto')
const {version}=require('../src-tauri/tauri.conf.json')
const key=fs.readFileSync(process.env.BOTAYU_SIGNING_KEY)
const installers={}
for(const platform of ['Android-arm64.apk','macOS-arm64.dmg','Windows-x64-setup.exe']){
 const name='Botayu-'+version+'-'+platform
 const hash=crypto.createHash('sha256').update(fs.readFileSync('builds/'+name)).digest('base64')
 installers[platform]=crypto.sign('sha256',Buffer.from(name+'\n'+hash),{key,dsaEncoding:'ieee-p1363'}).toString('base64')
}
const url='https://31.76.27.247/releases/Botayu-'+version+'-Android-arm64.apk'
const info={version,androidVersion:version,android:url,mac:null,release:version,installers}
fs.writeFileSync('www/version.json',JSON.stringify(info)+'\n')
