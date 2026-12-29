// Notice aging (compliance OS): how long unfiled notices have sat past
// their deadline — fresh, due-soon, 1-7d / 8-30d overdue, 30d+ stale.
// Stale = start dates already slipping; clear first. Read-only.
import {readiness} from "./logic.js";
import {isRealDate} from "./data_quality.js";
export function noticeAgingReport(db={},today){
 const buckets={fresh:0,dueSoon:0,overdue1_7:0,overdue8_30:0,stale30plus:0};
 const stale=[];
 for(const e of db.entities||[]){const m=e.meta||{};
  if(m.noticeDate||!m.startDate)continue;
  const deadline=readiness(e,today).facts["Notice deadline"];
  if(!isRealDate(deadline||""))continue;
  const days=Math.floor((Date.parse(today)-Date.parse(deadline))/86400000);
  if(days<-3)buckets.fresh++;
  else if(days<=0)buckets.dueSoon++;
  else if(days<=7)buckets.overdue1_7++;
  else if(days<=30)buckets.overdue8_30++;
  else{buckets.stale30plus++;stale.push({id:e.id,name:e.name,deadline,daysOverdue:days});}}
 stale.sort((a,b)=>b.daysOverdue-a.daysOverdue);
 return {asOf:today,buckets,stale,
  verdict:buckets.stale30plus?`${buckets.stale30plus} notice(s) 30d+ stale — starts already slipping; clear ${stale[0].name} first.`
   :buckets.overdue8_30?`${buckets.overdue8_30} notice(s) 8-30d overdue.`
   :buckets.overdue1_7?`${buckets.overdue1_7} notice(s) recently overdue.`
   :"No overdue notices.",
  note:"Read-only aging view. Nothing filed or sent. Not legal advice. No customer evidence."};}
