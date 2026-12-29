// Crew-assignment gaps (schedule protection): upcoming starts with no
// meta.crew assigned. crew-conflicts/utilization/travel only count these;
// this names them worst-first so a start never arrives crewless.
// Window default 14d is a hypothesis — set per ops cadence.
export function crewGapReport(db={},today,{days=14}={}){
 const win=Math.max(0,+days||0),t=Date.parse(today),rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate||m.crew)continue;
  const s=Date.parse(m.startDate);if(Number.isNaN(s))continue;
  const inDays=Math.round((s-t)/86400000);
  if(inDays>win)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,noticeFiled:!!m.noticeDate,
   urgency:inDays<0?"overdue":inDays<=3?"critical":"soon"});}
 rows.sort((a,b)=>a.inDays-b.inDays);
 const critical=rows.filter(r=>r.urgency!=="soon").length;
 return {asOf:today,days:win,rows,flagged:rows.length,critical,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with no crew assigned (${critical} overdue/critical) — assign first: ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}${rows[0].noticeFiled?"":", notice also unfiled"}.`
   :`Every start in next ${win}d has a crew assigned.`,
  note:`Window ${win}d is a hypothesis — tune to ops cadence. Read-only; nobody assigned or contacted.`};}
