// Start-half board: upcoming starts by half-year, filed split.
export function startHalfReport(db,today){
 const map=new Map();let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const [y,mo]=m.startDate.split("-").map(Number);
  const h=`${y}-H${mo<=6?1:2}`;
  if(!map.has(h))map.set(h,{half:h,total:0,filed:0,unfiled:0});
  const r=map.get(h);r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}}
 const rows=[...map.values()].sort((a,b)=>a.half.localeCompare(b.half));
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled.`:"No upcoming starts."};}
