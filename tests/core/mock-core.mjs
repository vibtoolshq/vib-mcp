import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,dirname,basename,join} from 'node:path';
const [,,mode,target,marker,name,source]=process.argv;

async function faultProbe(mode,target,marker,source){
 const [,stage,errno,limitText]=mode.split(':');const limit=Number(limitText);
 const original={openSync:fs.openSync,lstatSync:fs.lstatSync,readFileSync:fs.readFileSync,renameSync:fs.renameSync,unlinkSync:fs.unlinkSync};
 // Compare parent identity, not target identity: lock/temp may not exist.
 // Capture realpath before installing hooks; do not follow the final component.
 const realParent=fs.realpathSync;
 const fold=p=>process.platform==='win32'?p.toLowerCase():p;
 const lexical=p=>fold(resolve(p));
 const canonical=p=>fold(join(realParent(dirname(resolve(p))),basename(p)));
 const expected=new Map([target,target+'.lock'].map(p=>[p,canonical(p)]));
 let aliasMatches=0;
 const same=(p,q)=>{
  if(typeof p!=='string'||fold(basename(p))!==fold(basename(q)))return false;
  let key;try{key=canonical(p);}catch{return false;}
  const matched=key===expected.get(q);
  // The old lexical matcher would have missed this exact match.
  if(matched&&lexical(p)!==lexical(q))aliasMatches++;
  return matched;
 };
 let securityDone=false,attempts=0,injected=0,code='OK',completed=false,canary=false,securityCollected=false;
 const hit=()=>{attempts++;if(injected<limit){injected++;throw Object.assign(Error('synthetic transient filesystem fault'),{code:errno});}};
 fs.openSync=(...args)=>{if(stage==='lock-open'&&same(args[0],target+'.lock')&&args[1]==='wx')hit();return original.openSync(...args);};
 fs.lstatSync=(...args)=>{if(stage==='stat'&&same(args[0],target))hit();return original.lstatSync(...args);};
 fs.readFileSync=(...args)=>{if(same(args[0],target)&&((stage==='security-read'&&!securityDone)||(stage==='locked-read'&&securityDone)))hit();return original.readFileSync(...args);};
 fs.renameSync=(...args)=>{if(stage==='rename'&&same(args[1],target)&&String(args[0]).includes('.tmp-'))hit();return original.renameSync(...args);};
 fs.unlinkSync=(...args)=>{if(stage==='lock-unlink'&&same(args[0],target+'.lock'))hit();return original.unlinkSync(...args);};
 syncBuiltinESMExports();
 try{
  const api=await import(source?pathToFileURL(source).href:'../../src/config.ts');
  const secrets=api.collectMutationConfigSecrets?await api.collectMutationConfigSecrets(target):api.collectConfigSecrets(target);
  securityCollected=secrets.includes('CORE_A01_SYNTHETIC_TOKEN');
  securityDone=true;
  await api.saveServer('added',{type:'http',url:'https://example.invalid/mcp'},target);
  completed=true;
 }catch(e){code=['EBUSY','EPERM','EACCES','EIO','EEXIST','ENOENT'].includes(e?.code)?e.code:'OTHER';canary=String(e?.message).includes('CORE_A01_SYNTHETIC_TOKEN');}
 finally{Object.assign(fs,original);syncBuiltinESMExports();}
 fs.writeFileSync(marker,JSON.stringify({stage,errno,attempts,injected,code,completed,canary,securityCollected,aliasMatches}));
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)&&mode?.startsWith('fault:')){
 await faultProbe(mode,target,marker,source);
}else if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const originalRename=fs.renameSync, originalOpen=fs.openSync;
 if(mode==='rename-fail'||mode==='interrupt'){
  fs.renameSync=(from,to)=>{
   if(String(from).includes('.tmp-')&&String(to).endsWith('servers.json')){
    fs.writeFileSync(marker,String(from));
    if(mode==='rename-fail')throw Object.assign(Error('synthetic rename failure'),{code:'EIO'});
    // Deliberate test-only suspension after temp flush, before rename.
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);
   }
   return originalRename(from,to);
  };
 }
 if(mode==='contend'){
  fs.openSync=(...args)=>{
   try{return originalOpen(...args)}catch(e){
    if(e.code==='EEXIST'&&String(args[0]).endsWith('.lock'))fs.writeFileSync(marker,'contended');
    throw e;
   }
  };
 }
 syncBuiltinESMExports();
 try{
  const {saveServer}=await import('../../src/config.ts');
  await saveServer(name??'added',{type:'http',url:'https://example.invalid/mcp'},target);
 }catch(e){
  if(mode==='rename-fail'&&e.message==='synthetic rename failure')process.exitCode=17;
  else {console.error('synthetic worker failed');process.exitCode=1;}
 }finally{
  fs.renameSync=originalRename;fs.openSync=originalOpen;syncBuiltinESMExports();
 }
}
