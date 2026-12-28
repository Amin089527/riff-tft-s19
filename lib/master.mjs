// Verify the public Master+ report and its response format from the Pages runner.
export const base='https://op.gg/zh-tw/tft/meta-trends/';
export const scope='region=global&tier=MASTER%2B';
export async function report(path){
  const res=await fetch(base+path,{headers:{'Accept-Language':'zh-TW','Accept':'text/html'},signal:AbortSignal.timeout(20000),redirect:'error'});
  if(!res.ok)throw Error('HTTP '+res.status);
  const html=await res.text();
  if(html.length>25e6)throw Error('large');
  return html;
}
export async function verifyReports(){
 for(const path of ['comps?'+scope,'champion/DA_Mordekaiser19?detailsTab=builds&'+scope,'champion/DA_Jax19?detailsTab=builds&'+scope]){
  try{
   const html=await report(path),body=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
   const data=Array.from(html.matchAll(/self\.__next_f\.push\((\[1,.*?\])\)<\/script>/g),m=>{try{return JSON.parse(m[1])[1]}catch{return ''}}).join('');
   const clean=s=>s.replace(/<svg.*?<\/svg>/gs,'').replace(/<!--.*?-->/gs,'').replace(/ (?:class|style|src|srcset|data-[-\w]+|id|aria-controls)="[^"]*"/gi,'');
   console.log('MASTER public report',path,html.length,clean(body.match(/<article\b.*?<\/article>/s)?.[0]||'').slice(0,1250));
   console.log('Statistics', clean(body.match(/<dl\b.*?<\/dl>/s)?.[0]||'').slice(-660));
   for(const k of ['"stats":{"tier"','"MASTER+"','"MASTER%2B"','"itemNames":["DA_Bloodthirster",','"itemNames":["DA_EdgeOfNight",','"recommendations":[','"itemCount":359,','"itemCount":1107,','"tier":"MASTER+"','"patch":"19.2b"','"characterId":"DA_Mordekaiser19","itemNames":["DA_Mosher19_Emblem"']){
    const at=data.indexOf(k);
    if(at>=0)console.log('Report field',k,data.split(k).length-1,data.slice(Math.max(0,at-165),at+(k.startsWith('"stats"')?1090:280)).replace(/\s+/g,' '));
   }
   const names=[...data.matchAll(/"itemNames":(\[[^[]*?\])/g)].map(m=>JSON.parse(m[1]));
   console.log('Tags',names.length,names.filter(v=>v.length===3).length,names.filter(v=>v.length===1).flat().join(',').slice(0,1800));
   console.log('Catalog flags',data.includes('"name":"夜色緣界"'),data.includes('"name":"殺戮者徽章"'),data.includes('DA_Mosher19_Emblem'),body.match(/<h1.*?<\/h1>/s)?.[0]?.slice(-270));
  }catch(e){console.log('Report unavailable',path,e.message)}
 }
}
