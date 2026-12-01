import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
const manifest=JSON.parse(readFileSync('package.json','utf8'));
assert.equal(lock.lockfileVersion,3);
const names=[...Object.keys(manifest.dependencies??{}),...Object.keys(manifest.devDependencies??{})];
const direct=names.map(name=>{
 const expected=lock.packages['node_modules/'+name];const actual=JSON.parse(readFileSync('node_modules/'+name+'/package.json','utf8'));
 assert.equal(actual.version,expected.version);assert.equal(actual.name,name);
 return {name,version:actual.version,engines:actual.engines??null,license:actual.license??null};
});
let registry=0;
for(const [path,p] of Object.entries(lock.packages)){
 if(!path)continue;
 assert.ok(typeof p.integrity==='string'&&p.integrity.length>0,'lock integrity missing');
 assert.ok(typeof p.resolved==='string'&&new URL(p.resolved).origin==='https://registry.npmjs.org','noncanonical lock source');
 registry++;
}
console.log('REL dependency identity '+JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,registry,direct}));
function npm(args){
 return spawnSync('npm',args,{shell:process.platform==='win32',encoding:'utf8',timeout:120000,maxBuffer:12*1024*1024,windowsHide:true});
}
const ls=npm(['ls','--all','--json']);assert.ifError(ls.error);assert.equal(ls.status,0,'installed dependency tree invalid');
const listed=JSON.parse(ls.stdout);assert.ok(!listed.problems?.length,'npm ls problems');
let failed=false;
for(const mode of ['runtime','full']){
 const r=npm(['audit',...(mode==='runtime'?['--omit=dev']:[]),'--json','--audit-level=low']);
 let report;try{report=JSON.parse(r.stdout);}catch{}
 const counts=report?.metadata?.vulnerabilities;
 if(r.error||!counts||report.error||typeof counts.total!=='number'||!report.vulnerabilities){
  console.log('REL dependency audit '+JSON.stringify({mode,status:'BLOCKED',exit:r.status}));failed=true;continue;
 }
 const advisories=Object.entries(report.vulnerabilities).map(([name,v])=>({name,severity:v.severity,range:v.range,via:v.via.map(x=>typeof x==='string'?x:{source:x.source,title:x.title,severity:x.severity,url:x.url})}));
 const pass=r.status===0&&counts.total===0&&advisories.length===0;
 console.log('REL dependency audit '+JSON.stringify({mode,status:pass?'PASS':'FAIL',exit:r.status,counts,advisories}));if(!pass)failed=true;
}
if(failed)process.exitCode=1;
