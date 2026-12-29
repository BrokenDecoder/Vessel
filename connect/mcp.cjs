// Pure guidance shared by the terminal, the generic prompt and the read-only stdio server.
const workflows=Object.keys(catalog.flows);
const targets=['windows','linux','macos'];
const safety='Keep the host’s permissions and project instructions. Use these roles sequentially in this conversation. Do not delegate or start agents. Review and evaluation are read-only. Check real evidence before reporting success.';
function choose(flow,target,stage) {
  ok(workflows.includes(flow)&&targets.includes(target),'Choose a supported workflow and target');
  const spec=catalog.flows[flow],order=spec.plan[target==='windows'?'windows':'default'];
  ok(stage===undefined||(Number.isSafeInteger(stage)&&stage>=1&&stage<=order.length),'Stage is outside this plan');
  return {order,spec};
}
function render(flow,target,stage,planOnly=false) {
  const {order,spec}=choose(flow,target,stage);
  const sequence=order.map((role,i)=>(i+1)+'. '+role).join(' → ');
  const lead='# Vessel • '+flow+' • '+target+(stage?' • stage '+stage+' of '+order.length+' • '+order[stage-1]:'');
  const lines=[lead,safety,sequence];
  if(flow==='optimize')lines.push(stage?stage<3?'Measure the original baseline.':stage===3?'Keep the input corpus frozen.':'Measure again after the change.':'Stages 1–2 measure the original. Repeat after the change in stages 4–5.');
  if(planOnly)return lines.join('\n\n');
  lines.push(catalog.rules,spec.intro);
  if(target==='windows')lines.push('# Windows host behavior\n\n'+catalog.windows);
  for(let i=1;i<=order.length;i++) {
    if(stage!==undefined&&stage!==i)continue;
    const role=order[i-1];
    lines.push('## Stage '+i+' • '+role+'\n\n'+catalog.roles[role]);
  }
  lines.push('Track position, role, outcome, evidence, finding and next step. Stop when blocked. Distinguish observed results from assumptions.');
  return lines.join('\n\n');
}
function universal() {
  const content=['# Vessel for Blood',safety,
    'Use only for Blood programming or ports to Blood. Choose the workflow matching the requested outcome. Keep the target platform explicit. Under a read-only request use the review or evaluation path. Use the applicable workflow, then the current role in the last section. Use Windows guidance only for that target.',
    catalog.rules,'# Windows host behavior',catalog.windows];
  for(const [name,{plan,intro}] of Object.entries(catalog.flows)){
    content.push('# Workflow • '+name,intro,'Role order — '+plan.default.join(' → '));
    if(plan.windows.join()!==plan.default.join())content.push('On Windows instead use '+plan.windows.join(' → '));
  }
  for(const [role,body] of Object.entries(catalog.roles))content.push('# Role • '+role,body);
  return content.join('\n\n')+'\n';
}
const instructions='Vessel is local guidance for the Blood programming language. For Blood work use vessel_guide with the workflow and target. Omit stage for the whole workflow. Use vessel_plan for the role order alone. '+safety;
function mcpTools(){
  return ['vessel_guide','vessel_plan'].map((name,i)=>({
    name,description:i?'Get the ordered roles for a Blood workflow.':'Load the Blood rules, target guidance and roles for one workflow. Optionally choose a single stage.',
    inputSchema:{type:'object',properties:{workflow:{type:'string',enum:workflows},target:{type:'string',enum:targets},
      ...(!i?{stage:{type:'integer',minimum:1,maximum:6}}:{})},required:['workflow','target'],additionalProperties:false},
    annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
  }));
}
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const validFields=(a,keys)=>record(a)&&Object.keys(a).every(k=>keys.includes(k));
function callGuide(name,args) {
  const plan=name==='vessel_plan';
  ok((plan||name==='vessel_guide')&&validFields(args,plan?['workflow','target']:['workflow','target','stage']),'Unsupported tool or arguments');
  return render(args.workflow,args.target,args.stage,plan);
}
function protocol(){
  const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
  const resource={uri:'vessel://blood/guide',name:'Vessel for Blood',description:'Self-contained Blood instructions for offline use.',mimeType:'text/markdown'};
  let started=false;
  return function reply(q){
    const id=record(q)&&(typeof q.id==='string'||Number.isSafeInteger(q.id))?q.id:null;
    const error=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
    const result=value=>({jsonrpc:'2.0',id,result:value});
    if(!record(q)||q.jsonrpc!=='2.0'||typeof q.method!=='string'||('id' in q&&id===null))return error(-32600,'Invalid request');
    if(id===null)return null;
    const p=q.params===undefined?{}:q.params;
    if(!record(p))return error(-32602,'Invalid parameters');
    if(q.method==='initialize'){
      if(started||typeof p.protocolVersion!=='string')return error(-32602,'Invalid initialization');
      started=true;
      return result({protocolVersion:versions.includes(p.protocolVersion)?p.protocolVersion:versions[0],
        capabilities:{tools:{},prompts:{},resources:{}},serverInfo:{name:'vessel',version:'1.0.0'},instructions});
    }
    if(q.method==='ping')return result({});
    if(!started)return error(-32002,'Initialize Vessel first');
    switch(q.method){
      case 'tools/list':return result({tools:mcpTools()});
      case 'tools/call':{
        if(!mcpTools().some(t=>t.name===p.name))return error(-32602,'Unknown tool');
        try{return result({content:[{type:'text',text:callGuide(p.name,p.arguments)}]})}
        catch(e){return result({isError:true,content:[{type:'text',text:e.message}]})}
      }
      case 'resources/list':return result({resources:[resource]});
      case 'resources/templates/list':return result({resourceTemplates:[]});
      case 'resources/read':return p.uri===resource.uri?result({contents:[{uri:resource.uri,mimeType:resource.mimeType,text:universal()}]}):error(-32002,'Unknown resource');
      case 'prompts/list':return result({prompts:[{name:'vessel',description:'Use a Blood workflow in this chat.',arguments:[
        {name:'workflow',description:workflows.join(', '),required:true},{name:'target',description:targets.join(', '),required:true},
        {name:'stage',description:'Optional stage number',required:false}]}]});
      case 'prompts/get':{
        if(p.name!=='vessel'||!record(p.arguments))return error(-32602,'Unknown prompt or arguments');
        const a={...p.arguments};
        if('stage' in a) {
          if(typeof a.stage!=='string'||!/^[1-6]$/.test(a.stage))return error(-32602,'Invalid stage');
          a.stage=Number(a.stage);
        }
        try{return result({messages:[{role:'user',content:{type:'text',text:callGuide('vessel_guide',a)}}]})}
        catch{return error(-32602,'Invalid prompt selection')}
      }
      default:return error(-32601,'Unknown method');
    }
  };
}
async function serve(input,output) {
  const reply=protocol(),limit=65536;
  const send=async value=>{
    if(value&&!output.write(JSON.stringify(value)+'\n'))await require('node:events').once(output,'drain');
  };
  const decode=new TextDecoder('utf-8',{fatal:true});
  let tail=Buffer.alloc(0),tooLong=false;
  const consume=async()=>{
    const line=tail;
    tail=Buffer.alloc(0);
    if(tooLong){tooLong=false;return send({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Message exceeds 65536 bytes'}})}
    let q;
    try{const s=decode.decode(line).trim();if(!s)return;q=JSON.parse(s)}
    catch{return send({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON'}})}
    await send(reply(q));
  };
  for await(const chunk of input){
    let i=0;
    while(i<chunk.length){
      const j=chunk.indexOf(10,i),end=j===-1?chunk.length:j;
      if(tail.length+end-i>limit)tooLong=true;
      if(!tooLong)tail=Buffer.concat([tail,chunk.subarray(i,end)]);
      if(j===-1)break;
      await consume();
      i=j+1;
    }
  }
  if(tail.length||tooLong)await consume();
}
