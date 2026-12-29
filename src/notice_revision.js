// Notice-revision risk (schedule protection): start date moved after the
// notice was filed (meta.filedStartDate vs meta.startDate) — many packs
// need a revised notice; unrevised move = crew turned away at gate.
export function noticeRevisionReport(db={}){
 const rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.noticeDate||!m.filedStartDate||!m.startDate)continue;
  if(m.filedStartDate===m.startDate)continue;
  const shift=Math.round((Date.parse(m.startDate)-Date.parse(m.filedStartDate))/86400000);
  rows.push({id:e.id,name:e.name,state:m.state||null,
   filedStartDate:m.filedStartDate,startDate:m.startDate,shiftDays:shift,
   direction:shift<0?"earlier":"later"});}
 rows.sort((a,b)=>Math.abs(b.shiftDays)-Math.abs(a.shiftDays));
 return {rows,flagged:rows.length,
  verdict:rows.length?`${rows.length} filed notice(s) with moved start — file revisions; biggest move ${rows[0].name} ${rows[0].shiftDays}d.`
   :"No moved starts on filed notices.",
  note:"Revision rules vary by pack — verify. Read-only; nothing filed."};}
