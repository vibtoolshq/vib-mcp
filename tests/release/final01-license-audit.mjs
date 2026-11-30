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
let projectLicense=null;try{projectLicense=normalize(await readFile('LICENSE','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
assert.equal(manifest.projectLicenseSha256,projectLicense===null?null:digest(projectLicense));
if(projectLicense!==null)assert.ok(tail.includes(comments('Project LICENSE\n'+projectLicense)));
else assert.ok(tail.includes('Project license attribution pending; not authorized for distribution.'));
const help=spawnSync(process.execPath,['dist/.vib-mcp/vib-mcp.mjs','--help'],{encoding:'utf8',timeout:10000});assert.ifError(help.error);assert.equal(help.status,0);assert.match(help.stdout,/Show the full tool object including input schema/);
assert.deepEqual((await readdir('dist/.vib-mcp')).sort(),['.env.example','servers.json','vib-mcp.mjs']);
console.log('FINAL-01 legal evidence '+JSON.stringify({status:'PASS',packages:manifest.packages.length,files:count,inputs:[...actual.values()].reduce((a,b)=>a+b,0),projectAttribution:projectLicense===null?'BLOCKED':'PRESENT_REQUIRES_OWNER_VERIFICATION',bundleSha256:digest(bundle),inventory:manifest.packages.map(p=>({key:p.key,version:p.version,license:p.license,files:p.files}))}));
