// Start-era board: upcoming starts by era (100My), filed split.
export function startEraReport(db,today){
 const map=new Map();let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const y=Number(m.startDate.split("-")[0]);
  const c=`${Math.floor((y-1)/100000000)+1}era`;
  if(!map.has(c))map.set(c,{era:c,total:0,filed:0,unfiled:0});
  const r=map.get(c);r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}}
 const rows=[...map.values()].sort((a,b)=>a.era.localeCompare(b.era));
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled.`:"No upcoming starts."};}
