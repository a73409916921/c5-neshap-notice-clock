// Start-month board: upcoming starts grouped by calendar month with
// filed/unfiled split — capacity planning at a glance. Read-only.
export function startMonthReport(db={},today,{months=3}={}){
 const start=today.slice(0,7),buckets={};
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate||m.startDate<today)continue;
  const key=m.startDate.slice(0,7);
  if(key<start)continue;
  buckets[key]??={month:key,total:0,filed:0,unfiled:0,names:[]};
  buckets[key].total++;buckets[key].names.push(e.name);
  if(m.noticeDate)buckets[key].filed++;else buckets[key].unfiled++;}
 const rows=Object.values(buckets).sort((a,b)=>a.month.localeCompare(b.month)).slice(0,months);
 const total=rows.reduce((s,r)=>s+r.total,0),unfiled=rows.reduce((s,r)=>s+r.unfiled,0);
 return {asOf:today,rows,total,unfiled,
  verdict:total?`${total} upcoming start(s) across ${rows.length} month(s), ${unfiled} unfiled — busiest ${rows.reduce((a,b)=>b.total>a.total?b:a).month}.`
   :"No upcoming starts.",
  note:"Read-only."};}
