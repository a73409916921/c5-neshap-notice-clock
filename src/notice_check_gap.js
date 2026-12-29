// Notice-checklist gaps: starts with checklist.notice not done,
// worst-first; filed-but-unchecked flagged (inconsistency).
// Distinct from notice_gap (no noticeDate at all).
export function noticeCheckGapReport(db={},today,{days=30}={}){
 const t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  if(e.checklist?.notice)continue;
  const inDays=Math.round((Date.parse(m.startDate)-t)/86400000);
  if(inDays>days)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,filed:!!m.noticeDate});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 const filed=rows.filter(r=>r.filed).length;
 return {asOf:today,days,rows,flagged:rows.length,filed,
  verdict:rows.length?`${rows.length} start(s) with notice item unchecked (${filed} filed but unchecked) — first ${rows[0].name} in ${rows[0].inDays}d.`
   :"Every upcoming start has the notice item checked.",
  note:"Read-only; window is a hypothesis."};}
