// Unfiled-notice queue (schedule protection): upcoming/overdue starts
// with no meta.noticeDate, worst-first, overdue-start flagged — the
// core filing to-do list in one report.
export function noticeGapReport(db={},today,{days=30}={}){
 const t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate||m.noticeDate)continue;
  const inDays=Math.round((Date.parse(m.startDate)-t)/86400000);
  if(inDays>days)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,overdue:inDays<0,crewed:!!m.crew});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 const overdue=rows.filter(r=>r.overdue).length;
 return {asOf:today,days,rows,flagged:rows.length,overdue,
  verdict:rows.length?`${rows.length} unfiled notice(s), ${overdue} past start — first ${rows[0].name} in ${rows[0].inDays}d.`
   :"Every upcoming start has a filed notice.",
  note:"Read-only; window is a hypothesis."};}
