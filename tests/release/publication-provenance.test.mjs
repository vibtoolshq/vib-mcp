import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';

const workflow=readFileSync(new URL('../../.github/workflows/release-v100.yml',import.meta.url),'utf8').replace(/\r\n/g,'\n');
const start='          # BEGIN publication provenance validator\n';
const end='\n          # END publication provenance validator';
assert.equal(workflow.split(start).length,2);
assert.equal(workflow.split(end).length,2);
const validator=workflow.split(start)[1].split(end)[0].split('\n').map(line=>line.slice(10)).join('\n');
assert.ok(workflow.indexOf('identities.append(identity)')<workflow.indexOf("tested=api('git/commits/'+merge)"));
assert.ok(workflow.indexOf("tested=api('git/commits/'+merge)")<workflow.indexOf("print('Publication PR association: '+validate_publication_provenance("));
assert.ok(workflow.indexOf("print('Publication PR association: '+validate_publication_provenance(")<workflow.indexOf("arts=api(f'actions/runs/{rid}/artifacts"));
const program='import json, re, sys\n'+validator+'\nargs=json.load(sys.stdin)\nprint(validate_publication_provenance(*args))\n';
const head='a'.repeat(40),base='b'.repeat(40),tree='c'.repeat(40),merge='d'.repeat(40);
const fixture=()=>[{pull_requests:[{number:1,head:{sha:head},base:{sha:base}}]},Array.from({length:6},()=>({head,base,tree,merge,number:1,initialDelivery:true})),{tree:{sha:tree},parents:[{sha:base},{sha:head}]},head,base,tree,merge];
function evaluate(mutate,expected){
  const args=fixture();
  mutate(args);
  const result=spawnSync(process.env.PYTHON??'python3',['-c',program],{input:JSON.stringify(args),encoding:'utf8',timeout:10000});
  assert.ifError(result.error);
  assert.equal(result.signal,null);
  if(expected===null){
    assert.notEqual(result.status,0);
    assert.match(result.stderr,/AssertionError|KeyError|TypeError/);
  }else{
    assert.equal(result.status,0,result.stderr);
    assert.equal(result.stdout.trim(),expected);
  }
}
test('empty post-merge association with all durable evidence',()=>evaluate(a=>{a[0].pull_requests=[]},'absent; durable evidence verified'));
test('omitted association with all durable evidence',()=>evaluate(a=>{delete a[0].pull_requests},'absent; durable evidence verified'));
test('exact nonempty association',()=>evaluate(()=>{},'present and verified'));
test('wrong PR number',()=>evaluate(a=>{a[0].pull_requests[0].number=2},null));
test('wrong associated head',()=>evaluate(a=>{a[0].pull_requests[0].head.sha='e'.repeat(40)},null));
test('wrong associated base',()=>evaluate(a=>{a[0].pull_requests[0].base.sha='e'.repeat(40)},null));
test('mixed valid and contradictory associations',()=>evaluate(a=>{a[0].pull_requests.push({number:2,head:{sha:head},base:{sha:base}})},null));
test('malformed association array',()=>evaluate(a=>{a[0].pull_requests=null},null));
test('malformed association entry',()=>evaluate(a=>{a[0].pull_requests=[{number:1,head:null,base:{sha:base}}]},null));
test('empty association cannot excuse absent CI identity',()=>evaluate(a=>{a[0].pull_requests=[];a[1].pop()},null));
test('empty association cannot excuse mismatched CI identity',()=>evaluate(a=>{a[0].pull_requests=[];a[1][5].head='e'.repeat(40)},null));
test('empty association cannot excuse different synthetic merge parents',()=>evaluate(a=>{a[0].pull_requests=[];a[2].parents.reverse()},null));
test('empty association cannot excuse different synthetic merge tree',()=>evaluate(a=>{a[0].pull_requests=[];a[2].tree.sha='e'.repeat(40)},null));
test('valid association cannot excuse contradictory durable identity',()=>evaluate(a=>{a[1][0].merge='e'.repeat(40)},null));
