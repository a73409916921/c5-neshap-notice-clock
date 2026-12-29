// Start-weekday board: upcoming starts by weekday (Mon..Sun),
// filed/unfiled split — crew rostering by day of week.
const DAYS=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
export function startWeekdayReport(db,today){
 const rows=DAYS.map(d=>({day:d,total:0,filed:0,unfiled:0}));
 let total=0,unfiled=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const idx=(new Date(m.startDate+"T00:00:00Z").getUTCDay()+6)%7;
  rows[idx].total++;total++;
  if(m.noticeDate)rows[idx].filed++;else{rows[idx].unfiled++;unfiled++;}}
 return {rows,total,unfiled,
  verdict:total?`${total} upcoming start(s), ${unfiled} unfiled; busiest ${rows.reduce((a,b)=>b.total>a.total?b:a).day}.`
   :"No upcoming starts."};}
