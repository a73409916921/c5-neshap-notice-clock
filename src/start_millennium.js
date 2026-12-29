// Start-millennium board: upcoming starts by millennium, filed split.
export function startMillenniumReport(db,today){
 const map=new Map();let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const y=Number(m.startDate.split("-")[0]);
  const c=`${Math.floor((y-1)/1000)+1}m`;
  if(!map.has(c))map.set(c,{millennium:c,total:0,filed:0,unfiled:0});
  const r=map.get(c);r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}}
 const rows=[...map.values()].sort((a,b)=>a.millennium.localeCompare(b.millennium));
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled.`:"No upcoming starts."};}
