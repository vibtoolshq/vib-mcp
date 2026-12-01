import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,cp,copyFile,writeFile,readFile,lstat,readdir,symlink,link,unlink,chmod} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fixture,cli,result,json,noCanary,stageCheck,stdioConfig,safeEnv} from '../baseline/helpers.mjs';
import {remote} from '../baseline/fixtures/mock-mcp.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const stage=join(root,'dist','.vib-mcp');
const names=['.env.example','servers.json','vib-mcp.mjs'];
const canary='REL_QA_SYNTHETIC_PRIVATE_9B8F';
async function disposable(t){
 const dir=await mkdtemp(join(tmpdir(),'vib-rel-'));
 t.after(async()=>{await rm(dir,{recursive:true,force:true,maxRetries:3,retryDelay:100});await assert.rejects(lstat(dir),{code:'ENOENT'});});
 return dir;
}
async function buildFixture(t){
 const dir=await disposable(t);
 await copyFile(join(root,'build.mjs'),join(dir,'build.mjs'));
 await copyFile(join(root,'package-lock.json'),join(dir,'package-lock.json'));
 try { await copyFile(join(root,'LICENSE'),join(dir,'LICENSE')); } catch(error) { if(error.code!=='ENOENT')throw error; }
 await cp(join(root,'src'),join(dir,'src'),{recursive:true});
 await cp(join(root,'templates'),join(dir,'templates'),{recursive:true});
 await symlink(join(root,'node_modules'),join(dir,'node_modules'),process.platform==='win32'?'junction':'dir');
 return {dir,stage:join(dir,'dist','.vib-mcp')};
}
function buildAt(dir,success=true){
 const r=spawnSync(process.execPath,[join(dir,'build.mjs')],{cwd:dir,encoding:'utf8',env:safeEnv(),timeout:60000,maxBuffer:2*1024*1024,windowsHide:true});
 assert.ifError(r.error);assert.equal(r.signal,null);
 if(success){assert.equal(r.status,0,'build failed');assert.equal(r.stderr,'');}
 else{assert.notEqual(r.status,0,'unsafe staging accepted');assert.match(r.stderr,/staging|template/i);}
 assert.ok(!((r.stdout??'')+(r.stderr??'')).includes(canary),'private staging contents leaked');
 return r;
}
async function inventory(path){
 assert.deepEqual((await readdir(path)).sort(),names);
 return Promise.all(names.map(async name=>{
  const p=join(path,name);const info=await lstat(p);assert.ok(info.isFile()&&!info.isSymbolicLink()&&info.nlink===1);
  const bytes=await readFile(p);assert.ok(bytes.length>0);return {name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
 }));
}
test('REL-01 fresh exact staging and immutable templates',async t=>{
 const f=await buildFixture(t);buildAt(f.dir);await inventory(f.stage);
 for(const name of names.slice(0,2))assert.deepEqual(await readFile(join(f.stage,name)),await readFile(join(root,'templates',name)));
 assert.deepEqual(await readdir(join(f.dir,'dist')),['.vib-mcp']);
 await assert.rejects(lstat(join(f.dir,'release')),{code:'ENOENT'});
});
test('REL-02 stale file/directory and populated env reject without deletion',async t=>{
 const f=await buildFixture(t);await mkdir(f.stage,{recursive:true});
 const sentinel=join(f.stage,'.env');await writeFile(sentinel,canary);
 buildAt(f.dir,false);assert.equal(await readFile(sentinel,'utf8'),canary);
 await unlink(sentinel);await mkdir(join(f.stage,'extra'));buildAt(f.dir,false);
 assert.ok((await lstat(join(f.stage,'extra'))).isDirectory());assert.deepEqual(await readdir(f.stage),['extra']);
 await rm(join(f.stage,'extra'),{recursive:true});const outer=join(f.dir,'dist','stale.txt');await writeFile(outer,canary);buildAt(f.dir,false);assert.equal(await readFile(outer,'utf8'),canary);
});
test('REL-03 linked and nonregular staging reject without target modification',async t=>{
 const f=await buildFixture(t);const target=join(f.dir,'outside');await mkdir(target);
 const sentinel=join(target,'vib-mcp.mjs');await writeFile(sentinel,canary);
 await symlink(target,join(f.dir,'dist'),process.platform==='win32'?'junction':'dir');buildAt(f.dir,false);
 assert.equal(await readFile(sentinel,'utf8'),canary);await rm(join(f.dir,'dist'));
 await mkdir(f.stage,{recursive:true});await link(sentinel,join(f.stage,'vib-mcp.mjs'));buildAt(f.dir,false);
 assert.equal(await readFile(sentinel,'utf8'),canary);await unlink(join(f.stage,'vib-mcp.mjs'));
 await mkdir(join(f.stage,'servers.json'));buildAt(f.dir,false);assert.ok((await lstat(join(f.stage,'servers.json'))).isDirectory());
});
test('REL-04 repeat build deterministic bytes and executable mode',async t=>{
 const f=await buildFixture(t);buildAt(f.dir);const first=await inventory(f.stage);
 if(process.platform!=='win32')await chmod(join(f.stage,'vib-mcp.mjs'),0o600);
 buildAt(f.dir);assert.deepEqual(await inventory(f.stage),first);
 if(process.platform!=='win32')assert.equal((await lstat(join(f.stage,'vib-mcp.mjs'))).mode&0o777,0o755);
});
test('REL-05 portable local CLI golden outputs outside node_modules',async t=>{
 const f=await fixture(t);await assert.rejects(lstat(join(f.dir,'node_modules')),{code:'ENOENT'});
 assert.match(result(await cli(f,['--help'])).stdout,/Usage:/);
 assert.equal(result(await cli(f,['--version'])).stdout.trim(),'1.0.0');
 assert.deepEqual(json(await cli(f,['servers','--json'])),[]);
 assert.equal(json(await cli(f,['add','demo','https://example.invalid/mcp','--token-env','REL_TOKEN','--json'])).ok,true);
 assert.equal((await f.read()).servers.demo.headers.Authorization,'Bearer '+'$'+'{REL_TOKEN}');
 assert.equal(json(await cli(f,['remove','demo','--json'])).ok,true);
 assert.deepEqual((await f.read()).servers,{});
 assert.equal(typeof json(await cli(f,['call','--bad','echo','--json']),2).error,'string');
 assert.equal(typeof json(await cli(f,['list','absent','--json']),1).error,'string');
});
test('REL-06 standalone synthetic transport smoke and redaction',async t=>{
 const m=await remote({pages:true});t.after(()=>m.close());
 const f=await fixture(t,{http:{type:'http',url:m.http},sse:{type:'sse',url:m.sse},local:stdioConfig()});
 await f.env('REL_TOKEN='+canary+'\n');
 for(const server of ['http','sse','local']){
  assert.equal(json(await cli(f,['ping',server,'--json'])).ok,true);
  assert.ok(json(await cli(f,['list',server,'--json'])).some(x=>x.name==='echo'));
  assert.equal(json(await cli(f,['describe',server,'echo','--json'])).name,'echo');
  const r=await cli(f,['call',server,'echo',JSON.stringify({value:canary}),'--json']);assert.equal(typeof json(r).output,'string');assert.ok(json(r).output.length>0);noCanary(r,canary);
 }
});
test('REL-07 staged SHA256 inventory, credential exclusion and direct POSIX execution',async t=>{
 await stageCheck();const data=await inventory(stage);
 for(const item of data){assert.match(item.sha256,/^[a-f0-9]{64}$/);const text=await readFile(join(stage,item.name),'utf8');assert.ok(!text.includes(canary));}
 const cfg=JSON.parse(await readFile(join(stage,'servers.json'),'utf8'));assert.ok(cfg.servers);
 const env=await readFile(join(stage,'.env.example'),'utf8');assert.deepEqual(env,await readFile(join(root,'templates','.env.example'),'utf8'));
 if(process.platform!=='win32'){
  const dir=await disposable(t);const path=join(dir,'vib-mcp.mjs');await copyFile(join(stage,'vib-mcp.mjs'),path);await chmod(path,0o755);
  assert.equal((await lstat(join(stage,'vib-mcp.mjs'))).mode&0o777,0o755);
  const r=spawnSync(path,['--version'],{cwd:dir,env:safeEnv(),encoding:'utf8',timeout:10000});assert.ifError(r.error);assert.equal(r.status,0);assert.equal(r.stdout.trim(),'1.0.0');
 }
 console.log('REL artifact inventory '+JSON.stringify(data));
});
test('REL-08 documentation tables and locked command/exit contract',async()=>{
 const spec=await readFile(join(root,'project','SPEC.md'),'utf8');const cliDoc=await readFile(join(root,'docs','cli-commands.md'),'utf8');const readme=await readFile(join(root,'README.md'),'utf8');
 for(const text of [spec,cliDoc,readme]){
  let columns=0;
  for(const line of text.split(/\r?\n/)){
   if(!line.startsWith('|')){columns=0;continue;}
   const n=line.split(/(?<!\\)\|/).length-2;
   if(!columns)columns=n;
   assert.equal(n,columns,'inconsistent Markdown table columns');assert.ok(n>=2);
  }
  for(const cmd of ['servers','list','describe','call','ping','add','remove'])assert.ok(text.includes(String.fromCharCode(96)+cmd),'missing documented command '+cmd);
 }
 assert.match(spec,/0.*success/i);assert.match(spec,/1.*runtime/i);assert.match(spec,/2.*invalid CLI usage/i);
});
