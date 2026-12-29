// Work-plan gaps (schedule protection): upcoming/overdue starts where
// checklist.workplan ("Work-practice plan ready") is not done. The other
// checklist items each have a dedicated report (survey-age, quantity-gaps,
// disposal-gaps, notice modules); workplan only appeared inside the generic
// start gate. A crew assigned / notice filed with no work-practice plan is
// the sharp case: people and paperwork are committed, but containment, wet
// methods, decon and sequencing are not written down for the foreman or an
// inspector. Read-only; window is a hypothesis.
import {isRealDate} from "./data_quality.js";

export function workplanGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(e.checklist?.workplan===true)continue;
  const inDays=Math.round((Date.parse(m.startDate+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3);
  if(inDays>win)continue;
  const filed=!!m.noticeDate,crewed=!!(m.crew&&String(m.crew).trim());
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,crew:m.crew||null,noticeFiled:filed,crewAssigned:crewed,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:filed&&crewed
    ?"Notice filed and crew assigned but no work-practice plan marked ready — write containment/methods/decon/sequence before mobilization."
    :filed?"Notice filed but no work-practice plan marked ready — verify the filed methods match a written plan on site."
    :crewed?"Crew assigned but no work-practice plan marked ready — crew has a date, not a method."
    :"No work-practice plan marked ready — draft containment, wet methods, decon and sequencing."});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||((b.noticeFiled&&b.crewAssigned)-(a.noticeFiled&&a.crewAssigned))
  ||String(a.name).localeCompare(String(b.name)));
 const critical=rows.filter(r=>r.urgency!=="soon").length;
 const committed=rows.filter(r=>r.noticeFiled&&r.crewAssigned).length;
 return {asOf:today,days:win,rows,flagged:rows.length,critical,
  filedAndCrewed:committed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with no work-practice plan ready (${critical} overdue/critical${committed?`, ${committed} filed+crewed`:''}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d has a work-practice plan ready.`,
  note:"Read-only; window is a hypothesis. Work-practice requirements vary by jurisdiction — verify; not legal advice. No customer evidence."};}
