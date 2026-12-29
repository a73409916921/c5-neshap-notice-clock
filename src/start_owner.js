// Start-owner board: upcoming starts by owner, filed/unfiled split,
// busiest first; missing owner bucketed (unassigned).
export function startOwnerReport(db,today){
 const map=new Map();let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const o=m.owner||"(unassigned)";
  const r=map.get(o)||{owner:o,total:0,filed:0,unfiled:0};
  r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}
  map.set(o,r);}
 const rows=[...map.values()].sort((a,b)=>b.total-a.total);
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled; busiest ${rows[0].owner} (${rows[0].total}).`
   :"No upcoming starts."};}
