// Practical filing window: a computed notice deadline can land on a Saturday,
// Sunday, or federal holiday (calendar-day packs especially; working-day packs
// whose holidaysExcluded is false can land on a holiday). The legal deadline
// does not move — but an office/portal may be closed, so the last practical
// day to file is the prior business day. This surfaces that gap so slack is
// not overstated by 1-3 days. Read-only; guidance only, not legal advice.
import {readiness} from "./logic.js";
import {packFor,isFederalHoliday} from "./rules.js";
import {isRealDate} from "./data_quality.js";

const iso=d=>d.toISOString().slice(0,10);
export function isBusinessDay(dateStr){
 if(!isRealDate(dateStr))return false;
 const w=new Date(dateStr+"T12:00:00Z").getUTCDay();
 return w!==0&&w!==6&&!isFederalHoliday(dateStr);
}
export function practicalFileBy(deadline){
 if(!isRealDate(deadline))return null;
 const d=new Date(deadline+"T12:00:00Z");
 while(!isBusinessDay(iso(d)))d.setUTCDate(d.getUTCDate()-1);
 return iso(d);
}
const daysBetween=(a,b)=>Math.round((Date.parse(b+"T12:00:00Z")-Date.parse(a+"T12:00:00Z"))/86400e3);

export function filingWindowReport(db={},today){
 const rows=[];
 for(const e of db.entities||[]){
  const m=e?.meta||{};
  if(m.noticeDate||!isRealDate(m.startDate))continue;
  const deadline=readiness(e,today).facts["Notice deadline"];
  if(!isRealDate(deadline))continue;
  const fileBy=practicalFileBy(deadline);
  const lost=daysBetween(fileBy,deadline);
  rows.push({id:e.id,name:e.name,state:m.state||null,timing:packFor(m.state).timing==="calendar"?"calendar":"working",
   startDate:m.startDate,deadline,practicalFileBy:fileBy,deadlineIsBusinessDay:lost===0,daysLost:lost,
   slackDays:daysBetween(today,deadline),practicalSlackDays:daysBetween(today,fileBy),
   warning:lost?`Deadline ${deadline} is not a business day — file by ${fileBy} (${lost} day${lost>1?"s":""} earlier) in case the agency/portal is closed.`:null});
 }
 rows.sort((a,b)=>a.practicalSlackDays-b.practicalSlackDays||String(a.name).localeCompare(String(b.name)));
 return {today,rows,counts:{total:rows.length,shifted:rows.filter(r=>r.daysLost>0).length,
   practicalOverdue:rows.filter(r=>r.practicalSlackDays<0).length},
  note:"Unfiled notices only. Legal deadline unchanged; practicalFileBy is the prior business day (Mon-Fri, excl. federal holidays). Verify agency hours/portal rules; not legal advice."};
}
