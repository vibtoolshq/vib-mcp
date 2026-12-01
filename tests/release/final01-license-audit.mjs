import assert from 'node:assert/strict';
import {readFile, readdir, lstat, realpath} from 'node:fs/promises';
import {join,resolve,relative,sep,isAbsolute} from 'node:path';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {spawnSync} from 'node:child_process';
const root=process.cwd();
const lock=JSON.parse(await readFile('package-lock.json','utf8')).packages;
const bundle=await readFile('dist/.vib-mcp/vib-mcp.mjs','utf8');
const digest=text=>createHash('sha256').update(text,'utf8').digest('hex');
const normalize=text=>text.replace(/\r\n?|\u2028|\u2029/g,'\n');
const comments=text=>text.split('\n').map(line=>'// '+line).join('\n');
const markers=bundle.split('\n// VIB-MCP-LEGAL-BEGIN\n');
assert.equal(markers.length,2);
const tail=markers[1];
assert.ok(tail.endsWith('\n// VIB-MCP-LEGAL-END\n'));
const line=tail.split('\n')[0];
assert.ok(line.startsWith('// VIB-MCP-LEGAL-MANIFEST '));
const manifest=JSON.parse(line.slice('// VIB-MCP-LEGAL-MANIFEST '.length));
assert.ok(Array.isArray(manifest.packages)&&manifest.packages.length>0);
// Independent read-only esbuild input discovery; no additional staged artifact.
const result=await build({absWorkingDir:root,entryPoints:[resolve(root,'src/cli.ts')],outfile:resolve(root,'dist/.vib-mcp/vib-mcp.mjs'),bundle:true,platform:'node',target:'node20',format:'esm',minify:false,write:false,metafile:true});
const modules=await realpath(join(root,'node_modules'));
const source=await realpath(join(root,'src'));
const keys=Object.keys(lock).filter(k=>k.startsWith('node_modules/')).sort((a,b)=>b.length-a.length);
const actual=new Map();
for(const input of Object.keys(result.metafile.inputs)){
 const absolute=await realpath(resolve(root,input));
 const path=relative(modules,absolute).split(sep).join('/');
 if(path==='..'||path.startsWith('../')||isAbsolute(path)){
  const local=relative(source,absolute);
  assert.ok(local!=='..'&&!local.startsWith('..'+sep)&&!isAbsolute(local),'unmapped own input');
  continue;
 }
 const key=keys.find(k=>('node_modules/'+path).startsWith(k+'/'));
 assert.ok(key,'unlocked bundle input');actual.set(key,(actual.get(key)??0)+1);
}
assert.deepEqual(manifest.packages.map(p=>p.key),[...actual.keys()].sort());
const legalName=/^(?:licen[cs]e|copying|copyright|notice|third[-_ ]party[-_ ](?:licen[cs]es?|notices?))(?:[._ -].*)?$/i;
async function list(root,dir=root){
 const out=[];
 for(const e of await readdir(dir,{withFileTypes:true})){
  if(e.name==='node_modules'||e.name==='.git')continue;
  const p=join(dir,e.name);
  if(e.isSymbolicLink()){assert.ok(!legalName.test(e.name),'linked notice');continue;}
  if(e.isDirectory())out.push(...await list(root,p));
  else if(e.isFile()&&legalName.test(e.name))out.push(relative(root,p).split(sep).join('/'));
 }
 return out.sort();
}
let count=0;
for(const record of manifest.packages){
 const expected=lock[record.key],dir=join(modules,record.key.slice('node_modules/'.length));
 const pkg=JSON.parse(await readFile(join(dir,'package.json'),'utf8'));
 assert.equal(record.inputs,actual.get(record.key));assert.equal(record.name,pkg.name);assert.equal(record.version,expected.version);assert.equal(pkg.version,expected.version);assert.equal(record.license,expected.license);assert.equal(pkg.license,expected.license);assert.ok(!expected.dev&&['MIT','ISC','BSD-2-Clause','BSD-3-Clause'].includes(record.license));
 assert.deepEqual(record.files.map(f=>f.path).sort(),await list(dir));
 assert.ok(record.files.some(f=>/^(?:licen[cs]e|copying)(?:[._ -].*)?$/i.test(f.path.split('/').at(-1))));
 for(const f of record.files){
  const text=normalize(await readFile(join(dir,f.path),'utf8'));
  assert.equal(f.sha256,digest(text));assert.ok(tail.includes(comments('Package: '+record.key+'@'+record.version+' | '+f.path+' | SHA256 '+f.sha256+'\n'+text)),'notice bytes absent');
  count++;
 }
}
const projectLicense=normalize(await readFile('LICENSE','utf8'));
assert.ok(projectLicense.startsWith('MIT License\n\nCopyright (c) 2026 VibTools\n'),'owner-confirmed MIT attribution missing');
assert.ok(projectLicense.includes('Permission is hereby granted, free of charge')&&projectLicense.includes('THE SOFTWARE IS PROVIDED "AS IS"'));
assert.equal(manifest.projectLicenseSha256,digest(projectLicense));
assert.ok(tail.includes(comments('Project LICENSE\n'+projectLicense)));
assert.ok(!tail.includes('Project license attribution pending; not authorized for distribution.'));
const notices=await readFile('THIRD_PARTY_NOTICES.md','utf8');
const documented=notices.split(/\r?\n/).filter(l=>l.startsWith('| \x60')).map(l=>{
 const m=l.match(/^\| \x60([^\x60]+)\x60 \| ([^|]+) \| ([^|]+) \| \x60([^\x60]+)\x60 \| \x60([a-f0-9]{64})\x60 \|$/);
 assert.ok(m,'malformed notice record');return [m[1],m[2],m[3],m[4],m[5]].join('|');
}).sort();
const measured=manifest.packages.flatMap(p=>p.files.map(f=>[p.key.slice('node_modules/'.length),p.version,p.license,f.path,f.sha256].join('|'))).sort();
assert.deepEqual(documented,measured,'measured notices must match committed index');
const help=spawnSync(process.execPath,['dist/.vib-mcp/vib-mcp.mjs','--help'],{encoding:'utf8',timeout:10000});assert.ifError(help.error);assert.equal(help.status,0);assert.match(help.stdout,/Show the full tool object including input schema/);
assert.deepEqual((await readdir('dist/.vib-mcp')).sort(),['.env.example','servers.json','vib-mcp.mjs']);
const releaseEvent=JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH,'utf8'));
if(releaseEvent.pull_request?.base.sha==='e43fefd1695103ce7f9d353adb2ea3f4060f7376'){
 const expected={".env.example":"9883b5cd6febf4aff881014a5b2e0610488f0d8685cac7a7c89d76846d9157f4","servers.json":"1879949236da6f2038b383ffc943d9cc667bc2aee0e534d61c6e184580c726d1","vib-mcp.mjs":"b12cead4e01375ab4d3e035343639cbc3b3fc616a7b8505e4fb005a0ea8d8ae0"};
 const dir='release/v1.0.0/.vib-mcp';
 assert.deepEqual((await readdir(dir)).sort(),Object.keys(expected).sort());
 const measuredRelease=[];
 for(const name of Object.keys(expected).sort()){
  assert.ok((await lstat(join(dir,name))).isFile());
  const tracked=spawnSync('git',['show','HEAD:'+dir+'/'+name],{maxBuffer:4*1024*1024});
  assert.ifError(tracked.error);assert.equal(tracked.status,0);
  assert.equal(createHash('sha256').update(tracked.stdout).digest('hex'),expected[name],'immutable tracked release bytes');
  const fresh=await readFile(join('dist/.vib-mcp',name));
  if(name==='vib-mcp.mjs')assert.deepEqual(fresh,tracked.stdout);
  else if(process.platform==='win32')assert.equal(fresh.toString('utf8').replace(/\r\n/g,'\n'),tracked.stdout.toString('utf8'));
  else assert.deepEqual(fresh,tracked.stdout);
  measuredRelease.push({name,bytes:tracked.stdout.length,sha256:expected[name]});
 }
 console.log('OFFICIAL RELEASE artifact identity '+JSON.stringify(measuredRelease));
}
console.log('FINAL-01 legal evidence '+JSON.stringify({status:'PASS',packages:manifest.packages.length,files:count,inputs:[...actual.values()].reduce((a,b)=>a+b,0),projectAttribution:'OWNER_CONFIRMED_MIT_EMBEDDED',projectLicenseSha256:digest(projectLicense),bundleSha256:digest(bundle),inventory:manifest.packages.map(p=>({key:p.key,version:p.version,license:p.license,files:p.files}))}));
