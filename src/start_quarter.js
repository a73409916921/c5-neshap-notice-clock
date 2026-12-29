// Start-quarter board: upcoming starts by calendar quarter, filed split.
export function startQuarterReport(db,today){
 const map=new Map();let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const [y,mo]=m.startDate.split("-").map(Number);
  const q=`${y}-Q${Math.floor((mo-1)/3)+1}`;
  if(!map.has(q))map.set(q,{quarter:q,total:0,filed:0,unfiled:0});
  const r=map.get(q);r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}}
 const rows=[...map.values()].sort((a,b)=>a.quarter.localeCompare(b.quarter));
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s) across ${rows.length} quarter(s), ${unfiled} unfiled.`
   :"No upcoming starts."};}
