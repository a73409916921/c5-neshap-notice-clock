// Start-workload board: upcoming crew-days by ISO week (durationDays,
// assumed 1 when missing), filed/unfiled split — schedule protection.
function weekKey(d){const t=new Date(d+"T00:00:00Z");
 const day=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-day);
 return t.toISOString().slice(0,10);}
export function startWorkloadReport(db,today){
 const map=new Map();let total=0,crewDays=0,unfiledCrewDays=0,assumed=0;
 for(const e of db.entities||[]){
  const m=e.meta||{};if(!m.startDate||m.startDate<today)continue;
  const dur=Math.trunc(+m.durationDays)>0?Math.trunc(+m.durationDays):1;
  if(!(Math.trunc(+m.durationDays)>0))assumed++;
  const wk=weekKey(m.startDate);
  if(!map.has(wk))map.set(wk,{week:wk,total:0,crewDays:0,filed:0,unfiled:0,unfiledCrewDays:0});
  const r=map.get(wk);r.total++;r.crewDays+=dur;total++;crewDays+=dur;
  if(m.noticeDate)r.filed++;else{r.unfiled++;r.unfiledCrewDays+=dur;unfiledCrewDays+=dur;}}
 const rows=[...map.values()].sort((a,b)=>a.week.localeCompare(b.week));
 return {rows,total,crewDays,unfiledCrewDays,assumed,
  verdict:total?`${total} upcoming start(s), ${crewDays} crew-day(s); ${unfiledCrewDays} crew-day(s) unfiled${assumed?`, ${assumed} duration(s) assumed 1-day`:""}.`
   :"No upcoming starts."};}
