// Owner gaps (schedule protection): upcoming jobs with no meta.owner —
// nobody accountable for the filing, so it slips silently. Worst-first.
export function ownerGapReport(db={},today,{days=30}={}){
 const t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate||m.owner)continue;
  const inDays=Math.round((Date.parse(m.startDate)-t)/86400000);
  if(inDays>days)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,noticeFiled:!!m.noticeDate});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 return {asOf:today,days,rows,flagged:rows.length,
  verdict:rows.length?`${rows.length} upcoming job(s) with no owner — assign before filings slip; first ${rows[0].name} in ${rows[0].inDays}d.`
   :"Every upcoming job has an owner.",
  note:"Read-only; window is a hypothesis."};}
