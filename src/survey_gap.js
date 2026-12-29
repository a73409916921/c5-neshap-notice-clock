// Survey gaps (schedule protection): upcoming/overdue starts with
// checklist.survey not done, worst-first, filed-but-unsurveyed flagged.
// Distinct from survey-age (stale survey date).
export function surveyGapReport(db={},today,{days=30}={}){
 const t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  if(e.checklist?.survey)continue;
  const inDays=Math.round((Date.parse(m.startDate)-t)/86400000);
  if(inDays>days)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,filed:!!m.noticeDate});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 const filed=rows.filter(r=>r.filed).length;
 return {asOf:today,days,rows,flagged:rows.length,filed,
  verdict:rows.length?`${rows.length} start(s) with survey not done (${filed} already filed) — first ${rows[0].name} in ${rows[0].inDays}d.`
   :"Every upcoming start has its survey done.",
  note:"Read-only; window is a hypothesis."};}
