// Site-address gaps (schedule protection): upcoming/overdue starts with
// no meta.address — notice can't be filed complete, crew can't mobilize.
// Worst-first; filed-but-addressless flagged.
export function addressGapReport(db={},today,{days=30}={}){
 const t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  if(m.address&&String(m.address).trim())continue;
  const inDays=Math.round((Date.parse(m.startDate)-t)/86400000);
  if(inDays>days)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,filed:!!m.noticeDate});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 const filed=rows.filter(r=>r.filed).length;
 return {asOf:today,days,rows,flagged:rows.length,filed,
  verdict:rows.length?`${rows.length} start(s) with no site address (${filed} already filed) — first ${rows[0].name} in ${rows[0].inDays}d.`
   :"Every upcoming start has a site address.",
  note:"Read-only; window is a hypothesis."};}
