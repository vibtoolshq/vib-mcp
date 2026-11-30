import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const [,,mode,target,marker,name]=process.argv;
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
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
