import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const spawn=require('cross-spawn');
assert.equal(require('cross-spawn/package.json').version,'7.1.0');
const dir=await mkdtemp(join(tmpdir(),'vib spawn compatibility '));
try {
 const fixture=join(dir,'echo args.cjs');
 await writeFile(fixture,'process.stdout.write(JSON.stringify(process.argv.slice(2)))\n');
 const args=['plain','two words','', 'literal & value','100%','bang!','unicode-β'];
 const env={...process.env,Path:process.env.Path??process.env.PATH};
 const opts={cwd:dir,env,encoding:'utf8',timeout:10000,windowsHide:true,shell:false};
 function sync(command,argv,expected){
  const r=spawn.sync(command,argv,opts);
  assert.ifError(r.error);assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),expected);
 }
 async function asyncSpawn(command,argv,expected){
  const child=spawn(command,argv,{cwd:dir,env,windowsHide:true,shell:false});
  let out='',err='';
  child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');
  child.stdout.on('data',x=>out+=x);child.stderr.on('data',x=>err+=x);
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{child.kill();reject(Error('spawn timeout'))},10000);
   child.once('error',e=>{clearTimeout(timer);reject(e)});
   child.once('close',code=>{clearTimeout(timer);try{assert.equal(code,0,err);assert.deepEqual(JSON.parse(out),expected);resolve()}catch(e){reject(e)}});
  });
 }
 sync(process.execPath,[fixture,...args],args);
 await asyncSpawn(process.execPath,[fixture,...args],args);
 if(process.platform==='win32'){
  const batch=join(dir,'forward args.cmd');
  await writeFile(batch,'@"'+process.execPath+'" "'+fixture+'" %*\r\n');
  const batchArgs=['plain','two words','literal & value','100%','bang!'];
  sync(batch,batchArgs,batchArgs);
  await asyncSpawn(batch,batchArgs,batchArgs);
  assert.throws(()=>spawn.sync(batch,['line\nbreak'],opts),TypeError);
 }
 console.log('CROSS-SPAWN compatibility PASS '+JSON.stringify({version:'7.1.0',platform:process.platform,direct:true,batch:process.platform==='win32'}));
} finally {await rm(dir,{recursive:true,force:true});}
