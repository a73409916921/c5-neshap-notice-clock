// Survey-age check (schedule protection): asbestos survey older than the
// configured window (default 365d, hypothesis — verify per jurisdiction)
// or missing survey date on a job starting soon = re-survey before the
// notice quantities can be trusted. Stale survey, slipped start.
export function surveyAgeReport(db={},today,{maxAgeDays=365}={}){
 const rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  if(!m.surveyDate){rows.push({id:e.id,name:e.name,startDate:m.startDate,
   surveyDate:null,ageDays:null,state:"missing"});continue;}
  const age=Math.floor((Date.parse(today)-Date.parse(m.surveyDate))/86400000);
  if(age>maxAgeDays)rows.push({id:e.id,name:e.name,startDate:m.startDate,
   surveyDate:m.surveyDate,ageDays:age,state:"stale"});}
 rows.sort((a,b)=>(b.ageDays??1e9)-(a.ageDays??1e9));
 const missing=rows.filter(r=>r.state==="missing").length;
 return {asOf:today,maxAgeDays,rows,flagged:rows.length,missing,
  verdict:rows.length?`${rows.length} job(s) with missing/stale survey (${missing} missing) — re-survey before trusting quantities; first ${rows[0].name} starts ${rows[0].startDate}.`
   :"All upcoming jobs have a current survey on file.",
  note:`Max survey age ${maxAgeDays}d is a hypothesis — verify per jurisdiction. Read-only; not legal advice.`};}
