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
 for(const path of ['comps?'+scope,...['builds','items'].map(tab=>'champion/DA_Mordekaiser19?detailsTab='+tab+'&'+scope)]){
  try{
   const html=await report(path),body=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
   const text=body.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
   console.log('MASTER report',path,html.length,text.slice(0,110),text.slice(Math.max(0,text.indexOf('大師')-80),Math.max(0,text.indexOf('大師'))+240));
   const data=Array.from(html.matchAll(/self\.__next_f\.push\((\[1,.*?\])\)<\/script>/g),m=>{try{return JSON.parse(m[1])[1]}catch{return ''}}).join('');
   console.log('Report controls',JSON.stringify(Array.from(body.matchAll(/<button[^>]*role="combobox"[^>]*>(.*?)<\/button>/gs),m=>[m[0].match(/aria-label="([^"]*)"/)?.[1],m[1].replace(/<[^>]+>/g,'')]).slice(0,10)));
   console.log('Report format',data.length, [...body.matchAll(/<(?:article|tr|table)(?=[ >])/g)].length, (body.match(/<tr\b[^>]*>.*?<td\b.*?<\/tr>/s)?.[0]||'').slice(-590).replace(/ class="[^"]*"/g,''));
   for(const k of ['"lobbyRank"','"itemCount"','"winCount"','"top4Rate"','"itemNames"','"compsCount"','"totalCount"']){
    const at=data.indexOf(k);
    if(at>=0)console.log('Report field',k,data.split(k).length-1,data.slice(Math.max(0,at-145),at+220).replace(/\s+/g,' '));
   }
  }catch(e){console.log('Report unavailable',path,e.message)}
 }
}
