import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const embed=f=>JSON.stringify(read(f)).replaceAll('<','\\u003c')
writeFileSync('WilsonsFire.html',read('index.html').split('<script type=module')[0]+`
<script type=module>
const moduleURL=src=>URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
const core=moduleURL(${embed('vendor/three.core.js')})
const three=moduleURL(${embed('vendor/three.module.js')}.replaceAll('./three.core.js',core))
await import(moduleURL(${embed('game.js')}.replace('./vendor/three.module.js',three)))
</script>`)

import {mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('dist/vendor',{recursive:true})
for(const file of ['index.html','game.js','vendor/three.core.js','vendor/three.module.js','vendor/LICENSE']){
 copyFileSync(file,'dist/'+file)
}
