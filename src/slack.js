// Notice slack: days left to file before deadline, worst-first.
// Schedule protection: surface jobs about to force an idle crew-day.
import {readiness} from "./logic.js";
const DATE=/^\d{4}-\d{2}-\d{2}$/;
const daysBetween=(a,b)=>Math.round((Date.parse(b+"T12:00:00Z")-Date.parse(a+"T12:00:00Z"))/86400e3);
export function slackReport(db={},today){
 const rows=[];
 for(const e of db.entities||[]){const m=e.meta||{};if(m.noticeDate||!m.startDate)continue;
  const deadline=readiness(e,today).facts["Notice deadline"];if(!DATE.test(deadline||""))continue;
  const slack=daysBetween(today,deadline);
  rows.push({id:e.id,name:e.name,startDate:m.startDate,deadline,slackDays:slack,
   band:slack<0?"overdue":slack<=1?"critical":slack<=3?"tight":"ok"});}
 rows.sort((a,b)=>a.slackDays-b.slackDays);
 const counts={overdue:0,critical:0,tight:0,ok:0};for(const r of rows)counts[r.band]++;
 return {today,rows,counts,note:"Unfiled notices only. Verify deadline with delegated authority; not legal advice."};}
