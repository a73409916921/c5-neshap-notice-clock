// Checklist-completion board: per upcoming start, how many of the
// five checklist items are done and which remain, worst-first.
// Unifies survey/notice/quantities/workplan/disposal gap reports.
const KEYS=["survey","notice","quantities","workplan","disposal"];
export function checklistBoardReport(db={},today,{days=30}={}){
 const t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  const inDays=Math.round((Date.parse(m.startDate)-t)/86400000);
  if(inDays>days)continue;
  const missing=KEYS.filter(k=>!e.checklist?.[k]);
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,done:KEYS.length-missing.length,missing,filed:!!m.noticeDate});}
 rows.sort((a,b)=>b.missing.length-a.missing.length||a.inDays-b.inDays);
 const complete=rows.filter(r=>r.missing.length===0).length;
 return {asOf:today,days,rows,total:rows.length,complete,
  verdict:rows.length?`${complete}/${rows.length} upcoming start(s) checklist-complete; worst ${rows[0].name} missing ${rows[0].missing.join(", ")||"nothing"}.`
   :"No upcoming starts in window.",
  note:"Read-only; window is a hypothesis."};}
