// Earliest lawful start: slack says days left to file; this says what a
// missed filing deadline does to the schedule. If an unfiled notice's
// deadline has passed, filing today pushes the earliest lawful start out
// by the same number of days the deadline was missed — the crew idles or
// the start slips. Filed and on-time jobs keep their planned start.
// Read-only guidance, not legal advice; verify with the authority.
import {readiness} from "./logic.js";
import {isRealDate} from "./data_quality.js";
const addDays=(d,n)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
const daysBetween=(a,b)=>Math.round((Date.parse(b+"T12:00:00Z")-Date.parse(a+"T12:00:00Z"))/86400e3);
export function earliestStartReport(db={},today){
 const rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!isRealDate(m.startDate||""))continue;
  if(m.noticeDate){rows.push({id:e.id,name:e.name,plannedStart:m.startDate,filed:true,
   noticeDeadline:null,slipDays:0,earliestStart:m.startDate,band:"filed"});continue;}
  const deadline=readiness(e,today).facts["Notice deadline"];
  if(!isRealDate(deadline||""))continue;
  const slipDays=Math.max(0,daysBetween(deadline,today));
  rows.push({id:e.id,name:e.name,plannedStart:m.startDate,filed:false,
   noticeDeadline:deadline,slipDays,earliestStart:addDays(m.startDate,slipDays),
   band:slipDays>0?"must-slip":daysBetween(today,deadline)<=3?"file-now":"on-time"});}
 rows.sort((a,b)=>b.slipDays-a.slipDays||a.plannedStart.localeCompare(b.plannedStart));
 const counts={filed:0,"on-time":0,"file-now":0,"must-slip":0};
 for(const r of rows)counts[r.band]++;
 const totalSlipDays=rows.reduce((s,r)=>s+r.slipDays,0);
 const slipping=rows.filter(r=>r.band==="must-slip");
 return {asOf:today,rows,counts,totalSlipDays,slipping,
  verdict:slipping.length
   ?`${slipping.length} job(s) must slip if filed today: ${totalSlipDays} forced idle/slip day(s) total. Worst: ${slipping[0].name}, planned ${slipping[0].plannedStart}, earliest lawful start ${slipping[0].earliestStart} (+${slipping[0].slipDays}d). File today to stop the slip growing.`
   :counts["file-now"]
    ?`No forced slips yet, but ${counts["file-now"]} notice(s) must be filed within 3 days or the start begins slipping day-for-day.`
    :"No forced slips: every planned start is still reachable if notices are filed by their deadlines.",
  note:"Slip = days past the computed notice deadline, added to planned start. Guidance only, not legal advice — verify notice period and any waiver/emergency rules with the delegated authority. No customer evidence."};}
