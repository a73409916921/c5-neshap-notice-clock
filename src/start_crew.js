// Start-crew board: upcoming starts by crew, filed/unfiled split,
// busiest first; missing crew bucketed (unassigned).
export function startCrewReport(db,today){
 const map=new Map();let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const c=m.crew||"(unassigned)";
  const r=map.get(c)||{crew:c,total:0,filed:0,unfiled:0};
  r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}
  map.set(c,r);}
 const rows=[...map.values()].sort((a,b)=>b.total-a.total);
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled; busiest ${rows[0].crew} (${rows[0].total}).`
   :"No upcoming starts."};}
