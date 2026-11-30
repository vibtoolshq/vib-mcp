import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,readdir,open,unlink,stat,link,mkdir,symlink,realpath} from 'node:fs/promises';
import {join,resolve,dirname,basename} from 'node:path';
import {build} from 'esbuild';
import {spawn,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
import {fixture,cli,result,json,noCanary,stageCheck,safeEnv} from '../baseline/helpers.mjs';
import {remote} from '../baseline/fixtures/mock-mcp.mjs';
import {collectToolPages,withTimeout} from '../../src/client.ts';
const mock=fileURLToPath(new URL('./mock-core.mjs',import.meta.url));
const cfg={type:'http',url:'https://example.invalid/mcp'};
const add=(f,n,u=cfg.url)=>cli(f,['add',n,u,'--json']);
const remove=(f,n)=>cli(f,['remove',n,'--json']);
const clean=async f=>assert.deepEqual((await readdir(f.app)).filter(x=>x.endsWith('.lock')||x.includes('.tmp-')),[]);
async function setup(t,options){
 const m=await remote(options);t.after(()=>m.close());return fixture(t,{local:{type:'http',url:m.http}});
}
function worker(mode,f,marker,name,source){
 const child=spawn(process.execPath,['--import','tsx',mock,mode,f.config,marker,name??'added',...(source?[source]:[])],{env:safeEnv(),stdio:'ignore',windowsHide:true});
 let closed=false;const done=new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',(code,signal)=>{closed=true;resolve({code,signal})})});
 const timer=setTimeout(()=>{if(!closed)child.kill('SIGKILL')},10000);
 void done.then(()=>clearTimeout(timer),()=>clearTimeout(timer));
 return {child,done,closed:()=>closed};
}
async function ready(w,marker){
 const deadline=performance.now()+5000;
 while(performance.now()<deadline){try{return await readFile(marker,'utf8')}catch(e){if(e.code!=='ENOENT')throw e;}if(w.closed())break;await sleep(25);}
 throw Error('worker did not reach deterministic fault checkpoint');
}
async function stop(w){if(!w.closed())w.child.kill('SIGKILL');await w.done;}

/** Preserve every old assertion; report only allowlisted diagnostics, never child payloads. */
async function reconcileMutation(f,runs,expected,label){
 const results=await Promise.all(runs);
 let actual;
 try{actual=Object.keys((await f.read()).servers).sort();}catch{actual=null;}
 const diagnostics=results.map((r,i)=>{
  const msg=r.stderr;
  const code=msg.match(/\b(EBUSY|EACCES|EPERM|EEXIST|ENOENT|EIO|ENOTEMPTY)\b/)?.[1]??'UNKNOWN';
  const stage=/security context/i.test(msg)?'security-read':/lock cleanup/i.test(msg)?'lock-cleanup':/locked|inaccessible/i.test(msg)?'lock-acquire':/rename/i.test(msg)?'rename':/lstat/i.test(msg)?'stat':/open|read/i.test(msg)?'read/open':'unknown';
  return {index:i,exit:r.code,watchdog:r.timedOut,code,stage};
 });
 const failed=results.some(r=>r.code!==0||r.timedOut||r.tooLarge)||JSON.stringify(actual)!==JSON.stringify(expected);
 if(failed||label==='frozen-native'){
  // Synthetic names only; no config values, stdout or raw stderr.
  console.log('CORE-A01 reconciliation '+JSON.stringify({label,diagnostics,actual,expected}));
 }
 return {results,actual};
}
async function mutationResults(f,runs,expected){
 const {results,actual}=await reconcileMutation(f,runs,expected,'candidate');
 results.forEach(r=>result(r));assert.deepEqual(actual,expected);
}

test('CORE-01 first page list and output contract',async t=>{
 const f=await setup(t,{});const a=json(await cli(f,['list','local','--json']));assert.ok(a.some(x=>x.name==='echo'));assert.ok(a.every(x=>Object.keys(x).sort().join(',')==='description,name'));
});
test('CORE-02 later page list and describe',async t=>{
 const f=await setup(t,{pages:true});assert.deepEqual(json(await cli(f,['list','local','--json'])).map(x=>x.name),['echo','later']);assert.equal(json(await cli(f,['describe','local','later','--json'])).name,'later');
});
test('CORE-03 missing tool after complete traversal',async t=>{
 const f=await setup(t,{pages:true});assert.match(json(await cli(f,['describe','local','missing','--json']),1).error,/not found/i);
});
test('CORE-04 repeated cursor fails without partial output',async t=>{
 const f=await setup(t,{pages:true,repeat:true});for(const args of [['list','local'],['describe','local','echo']]){const r=await cli(f,[...args,'--json']);assert.match(json(r,1).error,/cursor/i);assert.equal(r.stdout,'');}
});
test('CORE-05 invalid cursors and shared deadline',async()=>{
 for(const nextCursor of ['',null,42]){
  await assert.rejects(withTimeout(options=>collectToolPages({listTools:async()=>({tools:[],nextCursor})},options),1000),/cursor/i);
 }
 let count=0;
 await assert.rejects(withTimeout(options=>collectToolPages({listTools:async(_params,opts)=>{assert.equal(opts.signal,options.signal);await sleep(60);return {tools:[],nextCursor:String(++count)};}},options),140),/timed out/i);
 assert.ok(count<4);
});
test('CORE-06 page limit and valid terminal page',async()=>{
 for(const endless of [false,true]){
  let count=0;const run=withTimeout(options=>collectToolPages({listTools:async(params)=>{assert.equal(params?.cursor,count?String(count):undefined);count++;return {tools:[{name:String(count)}],...(!endless&&count===1000?{}:{nextCursor:String(count)})};}},options),2000);
  if(endless)await assert.rejects(run,/page limit/i);else assert.equal((await run).length,1000);assert.equal(count,1000);
 }
});
test('CORE-07 concurrent independent adds',async t=>{
 const f=await fixture(t);const names=Array.from({length:16},(_,i)=>'a'+i);await mutationResults(f,names.map(n=>add(f,n)),names.sort());assert.deepEqual(Object.keys((await f.read()).servers).sort(),names.sort());await clean(f);
});
test('CORE-08 concurrent independent removes',async t=>{
 const names=Array.from({length:12},(_,i)=>'r'+i);const f=await fixture(t,Object.fromEntries(names.map(n=>[n,cfg])));await mutationResults(f,names.map(n=>remove(f,n)),[]);assert.deepEqual((await f.read()).servers,{});await clean(f);
});
test('CORE-09 mixed adds and removes preserve successful updates',async t=>{
 const f=await fixture(t,{keep:cfg,...Object.fromEntries(Array.from({length:8},(_,i)=>['r'+i,cfg]))});const names=Array.from({length:8},(_,i)=>'a'+i);const calls=names.flatMap((n,i)=>[add(f,n),remove(f,'r'+i)]);await mutationResults(f,calls,['keep',...names].sort());assert.deepEqual(Object.keys((await f.read()).servers).sort(),['keep',...names].sort());await clean(f);
});
test('CORE-10 preserve extensions and replace only upsert target',async t=>{
 const f=await fixture(t);const root={meta:{nested:[1,true,null]},servers:{keep:{...cfg,extension:{n:3}},replace:{...cfg,extension:'old'}}};await writeFile(f.config,JSON.stringify(root));result(await add(f,'replace','https://example.invalid/new'));let actual=await f.read();assert.deepEqual(actual.meta,root.meta);assert.deepEqual(actual.servers.keep,root.servers.keep);assert.deepEqual(actual.servers.replace,{type:'http',url:'https://example.invalid/new'});result(await remove(f,'replace'));assert.deepEqual(await f.read(),{meta:root.meta,servers:{keep:root.servers.keep}});await clean(f);
});
test('CORE-11 atomic replacement failure preserves bytes and cleans temp',async t=>{
 const f=await fixture(t,{keep:cfg});const old=await readFile(f.config);const marker=join(f.dir,'rename-failed');const w=worker('rename-fail',f,marker);try{assert.equal((await w.done).code,17);assert.ok(await readFile(marker,'utf8'));assert.deepEqual(await readFile(f.config),old);await clean(f);}finally{await stop(w);}
});
test('CORE-12 interrupted writer before rename preserves original and fails closed',async t=>{
 const f=await fixture(t,{keep:cfg});const old=await readFile(f.config);const marker=join(f.dir,'before-rename');const w=worker('interrupt',f,marker);
 try{const tmp=await ready(w,marker);assert.deepEqual(await readFile(f.config),old);assert.ok(JSON.parse(await readFile(tmp,'utf8')).servers.added);await stop(w);assert.deepEqual(await readFile(f.config),old);assert.ok((await readdir(f.app)).includes('servers.json.lock'));assert.ok((await readdir(f.app)).some(x=>x.includes('.tmp-')));
 const r=await cli(f,['add','blocked',cfg.url,'--json'],{deadline:9000});assert.match(json(r,1).error,/locked/i);assert.deepEqual(await readFile(f.config),old);
 // Explicit fixture-only recovery after known worker exit.
 await unlink(tmp);await unlink(f.config+'.lock');result(await add(f,'recovered'));await clean(f);
 }finally{await stop(w);}
});
test('CORE-13 deterministic lock contention and retry after owner release',async t=>{
 const f=await fixture(t,{keep:cfg});const old=await readFile(f.config);const marker=join(f.dir,'contended');const fd=await open(f.config+'.lock','wx');let released=false;const w=worker('contend',f,marker);
 try{assert.equal(await ready(w,marker),'contended');assert.deepEqual(await readFile(f.config),old);await fd.close();await unlink(f.config+'.lock');released=true;assert.equal((await w.done).code,0);assert.deepEqual(Object.keys((await f.read()).servers).sort(),['added','keep']);await clean(f);}
 finally{await stop(w);if(!released){await fd.close().catch(()=>{});await unlink(f.config+'.lock').catch(()=>{});}}
});
test('CORE-14 malformed input and hardlink rejected without mutation',async t=>{
 const f=await fixture(t);await writeFile(f.config,'{');result(await add(f,'x'),1);assert.equal(await readFile(f.config,'utf8'),'{');await clean(f);await f.write({keep:cfg});const alias=join(f.app,'alias.json');await link(f.config,alias);const old=await readFile(f.config);result(await add(f,'x'),1);assert.deepEqual(await readFile(f.config),old);assert.deepEqual(await readFile(alias),old);await clean(f);
});
test('CORE-15 valid HTTP/SSE URL and encoded data',async t=>{
 const f=await fixture(t,{a:{type:'http',url:'https://example.invalid/a%20b'},b:{type:'sse',url:'http://[::1]:8000/sse'}});assert.equal(json(await cli(f,['servers','--json'])).length,2);result(await add(f,'c','HTTPS://example.invalid/mcp'));await clean(f);
});
test('CORE-16 invalid URL rejected consistently without network',async t=>{
 const f=await fixture(t);for(const url of ['file:///tmp/a','ftp://example.invalid','http:example.invalid','http:///host','http://','https://bad host','http://example.invalid\\path','/relative']){
 await f.write({bad:{type:'http',url}});result(await cli(f,['servers','--json']),1);await f.write({});result(await add(f,'bad',url),2);assert.deepEqual((await f.read()).servers,{});}
});
test('CORE-17 config timeout bounds',async t=>{
 const f=await fixture(t);for(const timeout of [1,2147483647]){await f.write({local:{...cfg,timeout}});result(await cli(f,['servers','--json']));}
 for(const timeout of [0,-1,1.5,2147483648,Number.MAX_SAFE_INTEGER,'100']){await f.write({local:{...cfg,timeout}});result(await cli(f,['servers','--json']),1);}
});
test('CORE-18 CLI timeout bounds and max-chars independent',async t=>{
 const f=await fixture(t);for(const value of ['1','2147483647'])result(await cli(f,['--timeout',value,'servers','--json']));
 for(const value of ['0','-1','1.5','2147483648','Infinity'])for(const args of [['--timeout',value],['--timeout='+value]])result(await cli(f,[...args,'servers','--json']),2);
 result(await cli(f,['--max-chars=2147483648','servers','--json']));
});
test('CORE-19 unknown options and call positionals',async t=>{
 const f=await fixture(t);for(const args of [['call','--bad','echo'],['call','x','--bad'],['list','--bad'],['add','x',cfg.url,'--bad'],['servers','--bad']])result(await cli(f,[...args,'--json']),2);
});
test('CORE-20 blank required names',async t=>{
 const f=await fixture(t);for(const args of [['add',' ',cfg.url],['remove',''],['list',' '],['ping',''],['describe','x',' '],['call','x','']])result(await cli(f,[...args,'--json']),2);assert.deepEqual((await f.read()).servers,{});
});
test('CORE-21 missing values and excess arguments',async t=>{
 const f=await fixture(t);for(const args of [['call','x'],['call','x','echo','{}','extra'],['describe','x'],['remove','x','extra'],['--timeout'],['--config= '],['--config',' '],['add','x',cfg.url,'--type']])result(await cli(f,[...args,'--json']),2);
});
test('CORE-22 standalone help/version and invalid mixed invocation',async t=>{
 const f=await fixture(t);assert.match(result(await cli(f,['--help'])).stdout,/Usage:/);assert.equal(result(await cli(f,['-v'])).stdout.trim(),'1.0.0');
 for(const args of [['unknown','--help'],['call','--version','echo'],['--help','--version'],['servers','--help']])result(await cli(f,[...args,'--json']),2);
});
test('CORE-23 supported global flags and JSON arguments preserved',async t=>{
 const f=await setup(t,{});assert.ok(Array.isArray(json(await cli(f,['--json','list','local','--timeout=1500']))));
 const r=json(await cli(f,['call','local','echo',JSON.stringify({value:'--help --version --json'}),'--json']));assert.equal(r.output,'--help --version --json');assert.equal(r.truncated,false);
});
test('CORE-24 error classification, redaction and artifact integrity',async t=>{
 const f=await fixture(t);const v='CORE_SYNTHETIC_SECRET';await f.env('CORE_TOKEN='+v+'\n');const usage=await cli(f,['call','--'+v,'echo','--json']);assert.equal(typeof json(usage,2).error,'string');noCanary(usage,v);
 const missing=await cli(f,['list','constructor','--json']);assert.equal(typeof json(missing,1).error,'string');assert.equal(missing.stdout,'');await clean(f);await stageCheck();
});


// Compare the actual frozen pre-A01 source against the repaired implementation
// using the same one-shot fault. This is synthetic causal evidence, not proof
// that the historical Windows job encountered that precise errno.
const frozen='cb72d2e8b7442a09fab9f4849f9f5937562fdfc1';
async function baselineModule(f){
 const r=spawnSync('git',['show',frozen+':src/config.ts'],{encoding:'utf8',maxBuffer:2*1024*1024});
 assert.equal(r.status,0,'frozen source unavailable');const dest=join(f.dir,'frozen-config.mts');await writeFile(dest,r.stdout);return dest;
}
async function probe(t,stage,errno,limit,baseline=false,alias=false){
 const f=await fixture(t,{keep:cfg});await f.env('CORE_TOKEN=CORE_A01_SYNTHETIC_TOKEN\n');const before=await readFile(f.config);const marker=join(f.dir,'probe.json');
 let target=f;
 if(alias){
  const aliasDir=join(f.dir,'alias-app');
  await symlink(f.app,aliasDir,process.platform==='win32'?'junction':'dir');
  const aliasPath=join(aliasDir,basename(f.config));
  const actualPath=join(await realpath(dirname(aliasPath)),basename(aliasPath));
  assert.notEqual(resolve(aliasPath),resolve(actualPath),'lexical matcher must miss alias');
  assert.equal(actualPath,join(await realpath(f.app),basename(f.config)));
  target={...f,config:aliasPath};
 }
 const source=baseline?await baselineModule(f):undefined;const w=worker('fault:'+stage+':'+errno+':'+limit,target,marker,undefined,source);
 try{assert.equal((await w.done).code,0);const report=JSON.parse(await readFile(marker,'utf8'));assert.equal(report.stage,stage);assert.equal(report.errno,errno);assert.equal(report.canary,false);assert.ok(report.injected>=1);
  assert.ok(Number.isInteger(report.aliasMatches)&&report.aliasMatches>=0);
  if(alias)assert.ok(report.aliasMatches>=1,'alias must exercise a lexical mismatch');
  return {f,before,report,after:await f.read()};
 }finally{await stop(w);}
}
async function compareFault(t,stage,alias=false){
 for(const errno of process.platform==='win32'?['EBUSY','EPERM','EACCES']:['EBUSY']){
  const old=await probe(t,stage,errno,1,true,alias);assert.equal(old.report.completed,false);assert.equal(old.report.code,errno);assert.equal(old.report.injected,1);
  if(stage==='lock-unlink'){assert.ok(old.after.servers.added);assert.ok((await readdir(old.f.app)).includes('servers.json.lock'));}
  else{assert.deepEqual(await readFile(old.f.config),old.before);await clean(old.f);}
  const fixed=await probe(t,stage,errno,1,false,alias);assert.equal(fixed.report.completed,true);assert.equal(fixed.report.code,'OK');assert.equal(fixed.report.securityCollected,true);assert.equal(fixed.report.injected,1);assert.ok(fixed.report.attempts>=2);assert.deepEqual(fixed.after.servers,{keep:cfg,added:cfg});await clean(fixed.f);
  console.log('CORE-A01 synthetic baseline/repaired '+JSON.stringify({stage,errno,baseline:old.report.code,candidate:fixed.report.code,attempts:fixed.report.attempts}));
  console.log('REL-A01 alias evidence '+JSON.stringify({stage,errno,explicitAlias:alias,baselineAliasMatches:old.report.aliasMatches,candidateAliasMatches:fixed.report.aliasMatches,baselineInjected:old.report.injected,candidateInjected:fixed.report.injected}));
 }
}
test('A01-01 transient pre-lock security read baseline reproduction',async t=>compareFault(t,'security-read'));
test('A01-02 transient target stat baseline reproduction',async t=>{
 await compareFault(t,'stat');
 // Deterministic real directory alias, including absent lock paths.
 // Preserve the same baseline failure and candidate recovery assertions.
 for(const stage of ['stat','lock-open','locked-read','rename','lock-unlink'])await compareFault(t,stage,true);
});
test('A01-03 transient exclusive lock open baseline reproduction',async t=>compareFault(t,'lock-open'));
test('A01-04 transient locked read baseline reproduction',async t=>compareFault(t,'locked-read'));
test('A01-05 transient rename baseline reproduction',async t=>compareFault(t,'rename'));
test('A01-06 transient lock unlink baseline reproduction',async t=>compareFault(t,'lock-unlink'));
test('A01-07 permanent and exhausted rename fail closed without replay',async t=>{
 for(const [errno,limit] of [['EIO',1],['EBUSY',1000]]){
  const x=await probe(t,'rename',errno,limit);assert.equal(x.report.completed,false);assert.equal(x.report.code,errno);assert.deepEqual(await readFile(x.f.config),x.before);await clean(x.f);
  if(errno==='EIO')assert.equal(x.report.attempts,1);else assert.ok(x.report.attempts>1&&x.report.attempts<1000);
 }
});
async function frozenBundle(f){
 const src=join(f.dir,'frozen-src');await mkdir(src);
 for(const name of ['config.ts','cli.ts','client.ts','types.ts']){
  const r=spawnSync('git',['show',frozen+':src/'+name],{encoding:'utf8',maxBuffer:2*1024*1024});
  assert.equal(r.status,0,'frozen CLI source unavailable');await writeFile(join(src,name),r.stdout);
 }
 const bundle=join(f.dir,'frozen-cli.mjs');
 await build({entryPoints:[join(src,'cli.ts')],outfile:bundle,bundle:true,platform:'node',target:'node20',format:'esm',nodePaths:[join(process.cwd(),'node_modules')],banner:{js:"import { createRequire } from 'node:module'; const require=createRequire(import.meta.url);"}});
 return bundle;
}
test('A01-08 native repeated mixed and remove contention with final reconciliation',async t=>{
 const holder=await fixture(t);const oldBundle=await frozenBundle(holder);
 // Run the original implementation natively under the same workload. It is
 // intermittent, so report observations without requiring an old failure.
 for(let round=0;round<3;round++){
  const names=Array.from({length:8},(_,i)=>'r'+i);const f=await fixture(t,{keep:cfg,...Object.fromEntries(names.map(n=>[n,cfg]))});
  const old={...f,bundle:oldBundle};const adds=names.map((_,i)=>'a'+i);
  const mixed=await reconcileMutation(old,names.flatMap((n,i)=>[cli(old,['remove',n,'--config',f.config,'--json']),cli(old,['add',adds[i],cfg.url,'--config',f.config,'--json'])]),['keep',...adds].sort(),'frozen-native');
  // Always reconcile actual state. Do not interpret a failed exit as proof
  // that a mutation was not committed.
  assert.equal(mixed.results.length,16);assert.ok(Array.isArray(mixed.actual),'frozen config corrupted');
  const g=await fixture(t,Object.fromEntries(names.map(n=>[n,cfg])));const oldRemove={...g,bundle:oldBundle};
  const removed=await reconcileMutation(oldRemove,names.map(n=>cli(oldRemove,['remove',n,'--config',g.config,'--json'])),[],'frozen-native');
  assert.equal(removed.results.length,8);assert.ok(Array.isArray(removed.actual),'frozen config corrupted');
 }

 for(let round=0;round<3;round++){
  const names=Array.from({length:8},(_,i)=>'r'+i);const f=await fixture(t,{keep:cfg,...Object.fromEntries(names.map(n=>[n,cfg]))});
  const adds=names.map((_,i)=>'a'+i);await mutationResults(f,names.flatMap((n,i)=>[remove(f,n),add(f,adds[i])]),['keep',...adds].sort());await clean(f);
  await mutationResults(f,adds.map(n=>remove(f,n)),['keep']);await clean(f);
 }
});
