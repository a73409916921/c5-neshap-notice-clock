// Start-decade board: upcoming starts by decade, filed split.
export function startDecadeReport(db,today){
 const map=new Map();let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const y=+m.startDate.slice(0,4),d=`${Math.floor(y/10)*10}s`;
  if(!map.has(d))map.set(d,{decade:d,total:0,filed:0,unfiled:0});
  const r=map.get(d);r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}}
 const rows=[...map.values()].sort((a,b)=>a.decade.localeCompare(b.decade));
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled.`:"No upcoming starts."};}
