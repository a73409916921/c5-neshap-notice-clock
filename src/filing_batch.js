// Filing-batch planner: unfiled notices grouped by jurisdiction so one
// admin session clears a whole authority's queue, most urgent batch first.
// Schedule protection: batching by deadline beats filing in job order.
// Read-only; nothing filed or sent.
import {readiness} from "./logic.js";
import {isRealDate} from "./data_quality.js";
export function filingBatchReport(db={},today){
 const byState={};
 for(const e of db.entities||[]){const m=e.meta||{};
  if(m.noticeDate||!m.startDate)continue;
  const deadline=readiness(e,today).facts["Notice deadline"];
  if(!isRealDate(deadline||""))continue;
  const state=m.state||"??";
  (byState[state]??=[]).push({id:e.id,name:e.name,startDate:m.startDate,deadline,
   overdue:deadline<today});}
 const batches=Object.entries(byState).map(([state,jobs])=>{
  jobs.sort((a,b)=>a.deadline.localeCompare(b.deadline));
  return {state,jobs,count:jobs.length,earliestDeadline:jobs[0].deadline,
   overdue:jobs.filter(j=>j.overdue).length};})
  .sort((a,b)=>b.overdue-a.overdue||a.earliestDeadline.localeCompare(b.earliestDeadline));
 const total=batches.reduce((s,b)=>s+b.count,0);
 const overdueTotal=batches.reduce((s,b)=>s+b.overdue,0);
 return {asOf:today,batches,totalUnfiled:total,overdueTotal,
  verdict:total===0?"No unfiled notices — filing queue clear."
   :`${total} unfiled notice(s) in ${batches.length} jurisdiction batch(es)${overdueTotal?`, ${overdueTotal} overdue`:""}. Clear ${batches[0].state} first (${batches[0].count} job(s), earliest deadline ${batches[0].earliestDeadline}).`,
  note:"Deadlines computed from rule packs; verify with delegated authority. Nothing filed or sent; not legal advice. No customer evidence."};}
