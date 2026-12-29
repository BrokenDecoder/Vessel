/** Generate the portable skill and single-file host from the verified Blood stage catalog. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {brotliCompressSync} from 'node:zlib';
import {renderGuide} from '../guide/render.mjs';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const text=file=>readFileSync(join(root,file),'utf8');
const sha=data=>createHash('sha256').update(data).digest('hex');
const check=process.argv.includes('--check');
const clean=s=>s.replace(/\r\n/g,'\n').trim();
const put=(name,value)=>{
  if(check) return assert.equal(sha(text(name)),sha(value),'stale '+name);
  const path=join(root,name);
  mkdirSync(dirname(path),{recursive:true});
  writeFileSync(path,value);
};
const guide=JSON.parse(text('guide.html').match(/<script id="data" type="application\/json">([\s\S]+?)<\/script>/)[1]);
assert.equal(guide.digest,sha(readFileSync(join(root,'bin/vessel.exe'))));
const plans=JSON.parse(text('workflows/plans.json'));
const measured=new Map(text('research/stages.csv').trim().split(/\r?\n/).slice(1).map(line=>{
  const [flow,target,step,role,size,tokens,digest]=line.split(',');
  return [[flow,target,step].join('/'),{role,size:+size,tokens:+tokens,digest}];
}));
assert.equal(measured.size,97);
for(const [key,page] of Object.entries(guide.pages)) {
  const [flow,target,i]=key.split('/');
  const chain=plans[flow][target==='windows'?'windows':'default'];
  assert.deepEqual(page.roles,chain);
  assert.equal(page.role,chain[+i-1]);
  const raw=page.heading+page.files.map(name=>{
    assert.equal(guide.files[name],text(name),'stale preview '+name);
    return guide.files[name];
  }).join('\n');
  assert.deepEqual(measured.get(key),{role:page.role,size:Buffer.byteLength(raw),tokens:page.guidanceTokens,digest:sha(raw)});
}
assert.equal(Object.keys(guide.pages).length,97);
const body=file=>clean(text(file)).replace(/^---\n[\s\S]*?\n---\n/,'').trim();
const roleNames=new Set();
const roles={};
const foundation=clean(text('connect/start.md'));
const rules=['contracts','verification'].map(name=>body('rules/blood/'+name+'.md')).join('\n\n');
const portable={};
const skill=(name,value)=>{
  portable[name]=clean(value)+'\n';
  put('connect/vessel/'+name,portable[name]);
};
skill('SKILL.md',foundation+'\n\n'+rules);
portable['agents/openai.yaml']=text('connect/vessel/agents/openai.yaml');
const windows=body('skills/blood-windows/SKILL.md');
skill('references/windows.md','# Targeting Windows\n\n'+windows);
const flows={};
for(const [flow,plan] of Object.entries(plans)) {
  const base=guide.pages[flow+'/linux/1'];
  const sections=[body('contexts/'+flow+'.md')];
  let lesson=body('skills/blood-'+flow+'/SKILL.md')
    .replace(/^Read rules\/blood\/contracts.*$/m,'')
    .replace(/^Use rules\/blood\/parity.*$/m,'')
    .replace(/^Study research\/PORTS.*$/m,'Before reusing another comparator, check its target version, license and behavior on an independent fixture.')
    .replace(/^Follow the plan returned.*$/m,'')
    .replace(/^Worked example in main.blood: record drops.*$/m,'Example contract for reading a record — strip exactly one LF or CRLF. Preserve a bare CR. Check length before subtraction and ASCII boundaries before slicing.')
    .replace(/^For an offline test, replay .+$/m,'Test a complete history, a blocked step and a missing middle stage. Then supply a plausible report with a missing evidence file. Check the actual evidence independently of the structural result.')
    .trim();
  sections.push(lesson);
  if(base.files.includes('rules/blood/parity.md')) {
    sections.push(body('rules/blood/parity.md').replace('Fill examples/port-plan.md','Complete the decision record below'));
    sections.push(body('examples/port-plan.md'));
  }
  const intro=sections.join('\n\n');
  flows[flow]={intro,plan};
  const position=list=>list.map((role,i)=>(i+1)+'. '+role).join(' → ');
  const order=position(plan.default);
  const byPlatform=order===position(plan.windows)?order:'Linux and macOS — '+order+'\n\nWindows — '+position(plan.windows);
  const all=[...new Set([...plan.windows,...plan.default])];
  for(const role of all) {
    roleNames.add(role);
    roles[role]=body('agents/'+role+'.md');
  }
  const details=all.map(role=>'## '+role+'\n\n'+roles[role].replace(/^# .*?\n+/,'').replace(/^## /gm,'### '));
  const timing=flow==='optimize'?'\n\nStages 1–2 establish the baseline. Stages 4–5 repeat the comparison after the change.':'';
  const reference=['# Vessel • '+flow,intro,'## Stage order\n\n'+byPlatform+timing,...details].join('\n\n');
  assert(!/\]\(\.\.\/|(?:rules\/blood|workflows|examples|research)\/\w/.test(reference),'broken portable path '+flow);
  skill('references/'+flow+'.md',reference);
}
assert.equal(roleNames.size,17);
const data={rule:clean(text('connect/rule.md')),portable,roles,flows,rules,windows,router:guide.digest};
const payload=JSON.stringify(data);
const encoded=brotliCompressSync(Buffer.from(payload)).toString('base64');
const source=['#!/usr/bin/env node',"'use strict';",
  '// Generated by connect/build.mjs from the Blood router catalog and host sources.',
  'const payload = require("node:zlib").brotliDecompressSync(Buffer.from("'+encoded+'","base64"));',
  'if (require("node:crypto").createHash("sha256").update(payload).digest("hex") !== "'+sha(payload)+'") throw Error("Vessel data mismatch");',
  'const catalog = JSON.parse(payload);',
  ...['install','mcp','main'].map(file=>clean(text('connect/'+file+'.cjs'))),''].join('\n');
put('vessel-connect.cjs',source);
const markdown=execFileSync(process.execPath,[join(root,'vessel-connect.cjs'),'prompt'],{
  windowsHide:true,timeout:20000,encoding:'utf8'
});
put('Vessel.md',markdown);
put('guide.html',renderGuide(guide,markdown));
console.log((check?'Verified':'Built')+' connector • 97 positions • 17 roles • '+Buffer.byteLength(source)+' bytes • '+sha(source));
