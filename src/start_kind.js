// Start-kind board: upcoming starts by kind (renovation/demolition/
// other/missing), filed/unfiled split.
export function startKindReport(db,today){
 const map=new Map();let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const k=["renovation","demolition"].includes(m.kind)?m.kind:(m.kind?"other":"missing");
  const r=map.get(k)||{kind:k,total:0,filed:0,unfiled:0};
  r.total++;total++;
  if(m.noticeDate)r.filed++;else{r.unfiled++;unfiled++;}
  map.set(k,r);}
 const rows=[...map.values()].sort((a,b)=>b.total-a.total);
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled: ${rows.map(r=>`${r.kind}:${r.total}`).join(" ")}.`
   :"No upcoming starts."};}
