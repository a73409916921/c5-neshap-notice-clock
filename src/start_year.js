// Start-year board: upcoming starts by calendar year, filed split.
export function startYearReport(db,today){
 const map=new Map();let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const y=m.startDate.slice(0,4);
  if(!map.has(y))map.set(y,{year:y,total:0,filed:0,unfiled:0});
  const r=map.get(y);r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}}
 const rows=[...map.values()].sort((a,b)=>a.year.localeCompare(b.year));
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s) across ${rows.length} year(s), ${unfiled} unfiled.`
   :"No upcoming starts."};}
