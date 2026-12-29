/** Build an offline guide from the shipped Windows router and independently recorded stage data. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const root=resolve(import.meta.dirname,'..');
const read=file=>readFileSync(join(root,file),'utf8');
const sha=value=>createHash('sha256').update(value).digest('hex');
const plans=JSON.parse(read('workflows/plans.json'));
const exe=join(root,'bin/vessel.exe');
const data={pages:{},files:{},digest:sha(readFileSync(exe))};
const manifest=JSON.parse(read('manifests/files.json'));
const known=manifest.find(row=>row.path==='bin/vessel.exe');
assert.equal(data.digest,known?.sha256.toLowerCase(),'Review the new router before updating its manifest');
const rows=new Map();
for(const line of read('research/stages.csv').trim().split(/\r?\n/).slice(1)){
  const [workflow,target,stage,role,size,tokens,digest]=line.split(',');
  const key=[workflow,target,stage].join('/');
  assert(!rows.has(key)&&/^[1-9]\d*$/.test(tokens),key);
  rows.set(key,{role,size:+size,tokens:+tokens,digest});
}
function call(mode,target,text){
  const input=JSON.stringify({mode,target,text});
  return JSON.parse(execFileSync(exe,[],{input,encoding:'utf8',timeout:10000,windowsHide:true,cwd:root}));
}
function page(workflow,target,plan,paths,index) {
  const stage=index+1;
  const {role,file,changes_source:changesSource}=plan[index];
  const roles=plan.map(step=>step.role);
  const key=[workflow,target,stage].join('/');
  const measured=rows.get(key);
  assert.equal(measured?.role,role,key);
  assert.equal(file,'agents/'+role+'.md');
  assert.equal(typeof changesSource,'boolean');
  const files=['AGENTS.md','commands/'+workflow+'.md',...paths,file];
  assert.equal(new Set(files).size,files.length);
  for(const name of files){
    assert(/^(?:[a-z-]+\/)*[A-Za-z-]+\.md$/.test(name),name);
    data.files[name]??=read(name);
  }
  const purpose=workflow!=='optimize'||stage===3?'':
    stage<3?' Record the baseline before editing.':' Compare with the baseline after the change.';
  const heading='Vessel '+workflow+' on '+target+', stage '+stage+' of '+roles.length+
    ' ('+role+').'+purpose+' Follow this stage only.\n\n';
  const guidance=heading+files.map(name=>data.files[name]).join('\n');
  assert.equal(sha(guidance),measured.digest,'Remeasure guidance for '+key);
  assert.equal(Buffer.byteLength(guidance),measured.size);
  data.pages[key]={files,role,roles,changesSource,guidanceTokens:measured.tokens,heading};
  rows.delete(key);
}
for(const [workflow,expected] of Object.entries(plans)){
  for(const target of ['windows','linux','macos']){
    const plan=call('plan',target,workflow);
    const paths=call(workflow,target,'');
    assert.deepEqual(plan.map(step=>step.role),expected[target==='windows'?'windows':'default']);
    plan.forEach((_,index)=>page(workflow,target,plan,paths,index));
  }
}
assert.equal(rows.size,0);
assert.equal(Object.keys(data.pages).length,97);
const template=read('guide/guide.template.html');
function cspHash(tag){
  const part=template.split('<'+tag+'>');
  assert.equal(part.length,2);
  const source=part[1].split('</'+tag+'>')[0].replace(/\r\n?/g,'\n');
  return createHash('sha256').update(source).digest('base64');
}
const json=JSON.stringify(data).replaceAll('<','\\u003c');
assert.equal(template.split('@VESSEL_DATA@').length,2);
const html=template.replace('@CSS_SHA@',cspHash('style')).replace('@JS_SHA@',cspHash('script'))
  .replace('@VESSEL_DATA@',()=>json);
if(process.argv.includes('--check'))assert.equal(sha(read('guide.html')),sha(html),'Regenerate guide.html');
else writeFileSync(join(root,'guide.html'),html);
process.stdout.write('Verified 97 stages against the Blood router, plan fixtures and measurements.\n');
