const ENDPOINT='https://mcp-api.op.gg/mcp';
const allowed=new Set(['tft_list_meta_decks','tft_get_champion_item_build','tft_list_champions_for_item','tft_list_item_combinations']);
// Only report structural information to the build log. Never log payload values or headers.
const reported=new Set();
function describe(name, data, depth=0){
  if(depth>6)return '…';
  if(Array.isArray(data))return [data.length,describe(name,data[0],depth+1)];
  if(!data||typeof data!=='object')return typeof data;
  const keys=Object.keys(data).filter(k=>/^[A-Za-z_][A-Za-z_0-9-]{0,36}$/.test(k)).slice(0,30);
  return Object.fromEntries(keys.map(k=>[k,describe(name,data[k],depth+1)]));
}
function report(label,data){
  if(!process.env.GITHUB_ACTIONS||reported.has(label))return;
  reported.add(label);
  console.log('OP.GG '+label+' '+JSON.stringify(describe(label,data)).slice(0,2400));
}
function fail(code){throw new Error(code)}
function parsed(s){try{return JSON.parse(s)}catch{return null}}
export function unwrap(result){
  if(result?.isError)fail('tool');
  if(result?.structuredContent!=null)return result.structuredContent;
  const out=(result?.content||[]).filter(v=>v.type==='text').map(v=>parsed(v.text.trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi,''))).filter(Boolean);
  if(!out.length)fail('schema');
  return out.length===1?out[0]:out;
}
export async function decode(response,id){
  const stream=response.headers.get('content-type')?.includes('text/event-stream');
  const decoder=new TextDecoder(),reader=response.body?.getReader();
  if(!reader)fail('empty');
  let text='',size=0;
  try{
    for(;;){
      const {done,value}=await reader.read();
      size+=value?.byteLength||0;
      if(size>4000000)fail('large');
      text+=decoder.decode(value,{stream:!done});
      if(stream){
        const entries=text.split(/\r?\n\r?\n/);
        text=done?'':entries.pop();
        for(const e of entries){
          const msg=parsed(e.split(/\r?\n/).filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trimStart()).join('\n'));
          if(msg?.id===id)return msg;
        }
      }
      if(done)break;
    }
    if(!stream){
      const data=parsed(text);
      if(data?.id===id)return data;
    }
    fail('schema');
  }finally{await reader.cancel().catch(()=>{})}
}
export async function connect(send=fetch,deadline=Date.now()+21000){
  let serial=0,session='',version='';
  let lastCall=0;
  const headers=()=>({'content-type':'application/json',accept:'application/json, text/event-stream',...(session?{'mcp-session-id':session}:{}),...(version?{'mcp-protocol-version':version}:{})});
  async function rpc(method,params,notice=false){
    const id=++serial,ttl=Math.min(deadline-Date.now(),6500);
    if(ttl<250)fail('timeout');
    const res=await send(ENDPOINT,{method:'POST',headers:headers(),redirect:'error',body:JSON.stringify({jsonrpc:'2.0',...(!notice?{id}:{}),method,params}),signal:AbortSignal.timeout(Math.round(ttl))});
    if(!res.ok){report(method+' HTTP '+res.status,{});await res.body?.cancel();fail([401,403].includes(res.status)?'auth':res.status===429?'rate':'upstream')}
    if(method==='initialize')session=res.headers.get('mcp-session-id')||'';
    if(notice){await res.body?.cancel();return}
    const msg=await decode(res,id);
    if(msg.error||!msg.result)fail('rpc');
    return msg.result;
  }
  const hello=await rpc('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'Riff-TFT',version:'1.0.0'}});
  if(!/^\d{4}-\d{2}-\d{2}$/.test(hello.protocolVersion))fail('version');
  version=hello.protocolVersion;
  await rpc('notifications/initialized',{},true);
  let cursor,tools=new Map();
  for(let page=0;page<4;page++){
    const list=await rpc('tools/list',cursor?{cursor}:{});
    for(const tool of (list.tools||[]))if(allowed.has(tool.name))tools.set(tool.name,tool.inputSchema||{});
    cursor=list.nextCursor;
    if(!cursor)break;
  }
  report('tools',Object.fromEntries([...tools].map(([key,schema])=>[key,schema.properties])));
  return {
    has:name=>tools.has(name),
    itemIds:tools.get('tft_list_champions_for_item')?.properties?.item_id?.enum || [],
    async call(name,args={}){
      const schema=tools.get(name);
      if(!schema)fail('missing-tool');
      if(Date.now()-lastCall<500)await new Promise(resolve=>setTimeout(resolve,500));
      lastCall=Date.now();
      const input={...args};
      if(schema.properties?.client_app)input.client_app='Riff-TFT/1.0';
      if(schema.properties?.lang)input.lang=name==='tft_list_meta_decks'?'zh_TW':'en_US';
      if((schema.required||[]).some(k=>!(k in input)))fail('parameters');
      const result=await rpc('tools/call',{name,arguments:input});
      report(name+' envelope',result);
      const data=unwrap(result);
      if(process.env.GITHUB_ACTIONS&&!reported.has(name+' fields')&&Array.isArray(data.data)){
        const rows=data.data;
        const shapes={};
        for(const r of rows)if(Array.isArray(r.itemNames)){
          const n=r.itemNames.length;
          shapes[n]=(shapes[n]||0)+1;
        }
        const a=rows.find(r=>r.itemNames?.length===1)||rows[0];
        const metrics=Object.fromEntries(Object.entries(a?.stat?.label||a||{}).filter(([k,v])=>/^(winCount|top4Count|itemCount|winRate|top4Rate|compsCount|avgPlacement|totalChampionCount)$/.test(k)&&typeof v==='number'));
        const ids=[a?.characterId,...(Array.isArray(a?.itemNames)?a.itemNames:[]),...rows.filter(r=>r.composition?.length===2).slice(0,4).map(r=>r.apiName)].filter(s=>typeof s==='string'&&/^[\w .'-]{1,65}$/.test(s));
        console.log('Public TFT stats check',JSON.stringify({shapes,metrics,ids}));
      }
      report(name+' fields',data);
      return data;
    },
    async close(){
      if(!session||Date.now()>=deadline)return;
      try{const res=await send(ENDPOINT,{method:'DELETE',redirect:'error',headers:headers(),signal:AbortSignal.timeout(900)});await res.body?.cancel()}catch{}
    }
  }
}

