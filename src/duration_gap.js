// Duration gaps (schedule protection): upcoming/overdue starts with no
// usable meta.durationDays. Crew-conflict, crew-utilization, crew-travel
// and mid-job coverage all silently assume a 1-day job when duration is
// unset, so a real 3-week abatement entered without duration looks like
// it frees the crew tomorrow and can never lapse coverage mid-job.
// This report names those jobs worst-first; filed+crewed ones are the
// sharp case (people and paperwork committed, end date unknown).
// Read-only; window is a hypothesis.
import {isRealDate} from "./data_quality.js";

export function durationGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const dur=Math.trunc(+m.durationDays);
  if(Number.isFinite(dur)&&dur>=1)continue;
  const inDays=Math.round((Date.parse(m.startDate+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3);
  if(inDays>win)continue;
  const filed=!!m.noticeDate,crewed=!!(m.crew&&String(m.crew).trim());
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,crew:m.crew||null,noticeFiled:filed,crewAssigned:crewed,
   durationDays:m.durationDays??null,assumedDays:1,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:filed&&crewed
    ?"Notice filed and crew assigned but no duration recorded — crew is assumed free after 1 day; set durationDays so conflicts and mid-job coverage are real."
    :"No duration recorded — every schedule report assumes this job lasts 1 day; set durationDays."});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||((b.noticeFiled&&b.crewAssigned)-(a.noticeFiled&&a.crewAssigned))
  ||String(a.name).localeCompare(String(b.name)));
 const critical=rows.filter(r=>r.urgency!=="soon").length;
 const committed=rows.filter(r=>r.noticeFiled&&r.crewAssigned).length;
 return {asOf:today,days:win,rows,flagged:rows.length,critical,filedAndCrewed:committed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with no duration recorded (${critical} overdue/critical${committed?`, ${committed} filed+crewed`:''}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}; all assumed 1-day jobs.`
   :`Every start in next ${win}d has a duration recorded.`,
  note:"Read-only; window is a hypothesis. Duration feeds crew-conflict/utilization/travel and mid-job coverage, which assume 1 day when unset. No customer evidence."};}
