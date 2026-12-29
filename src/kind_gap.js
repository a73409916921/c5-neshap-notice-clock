// Kind gaps (schedule protection): upcoming/overdue starts whose meta.kind
// is missing or not exactly "renovation"/"demolition". Readiness, fees, and
// demoAlways packs key on kind==="demolition" (logic.js, rules.js), so a
// missing/typo'd/capitalized kind silently prices and clocks a demolition
// as a renovation. CSV import validates kind; direct API/backup import do
// not. Worst-first.
export function kindGapReport(db={},today,{days=30}={}){
 const t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  if(m.kind==="renovation"||m.kind==="demolition")continue;
  const inDays=Math.round((Date.parse(m.startDate)-t)/86400000);
  if(inDays>days)continue;
  rows.push({id:e.id,name:e.name,kind:m.kind??null,startDate:m.startDate,inDays,
   filed:!!m.noticeDate,
   issue:m.kind?`kind "${m.kind}" not recognized — treated as renovation`:"no kind recorded — treated as renovation"});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 const filed=rows.filter(r=>r.filed).length;
 return {asOf:today,days,rows,flagged:rows.length,filed,
  verdict:rows.length?`${rows.length} start(s) with kind gap${filed?`, ${filed} already filed`:``} — first ${rows[0].name} in ${rows[0].inDays}d (${rows[0].issue}).`
   :"Every upcoming start has a recognized kind.",
  note:"Read-only; window is a hypothesis."};}
