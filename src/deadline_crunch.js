// Deadline crunch: admin capacity vs every actionable deadline type.
// Crew capacity (capacity.js) counts starts+milestones; the timeline lists
// all dates but never says whether one office person can clear them.
// This counts notice deadlines, credential/permit expiries, manifest
// returns and open milestones per day (project starts excluded — field
// work, not admin), adds the overdue backlog to today, and flags days
// over a configurable admin capacity. Read-only, nothing sent.
import {timelineReport} from "./timeline.js";
export function deadlineCrunch(db={},today,{days=14,capacityPerDay=3}={}){
 days=days==null||days===""?14:Math.max(1,Math.min(90,Number(days)||1));
 capacityPerDay=capacityPerDay==null||capacityPerDay===""?3:Math.max(1,Math.min(50,Number(capacityPerDay)||1));
 const t=timelineReport(db,today,{days});
 const actionable=i=>i.kind!=="project-start";
 const backlog=t.overdue.filter(actionable);
 const rows=t.rows.map((r,idx)=>{
  const items=r.items.filter(actionable);
  const load=items.length+(idx===0?backlog.length:0);
  return {date:r.date,load,capacityPerDay,crunch:load>capacityPerDay,
   backlog:idx===0?backlog.length:0,items};});
 const crunchDays=rows.filter(r=>r.crunch);
 const peak=rows.reduce((b,r)=>r.load>(b?.load||0)?r:b,null);
 const total=rows.reduce((n,r)=>n+r.load,0);
 return {asOf:today,days,capacityPerDay,rows,backlog,
  crunchDays:crunchDays.map(r=>({date:r.date,load:r.load,over:r.load-capacityPerDay})),
  peakDay:peak&&peak.load?{date:peak.date,load:peak.load}:null,total,
  verdict:crunchDays.length
   ?`${crunchDays.length} crunch day(s) over ${capacityPerDay}/day admin capacity in next ${days} — pull filings/renewals forward or add admin help. Peak ${peak.date}: ${peak.load} due.`
   :`No deadline crunch: every day in next ${days} is within ${capacityPerDay}/day admin capacity.`,
  note:"Counts actionable admin deadlines only (notice, credential/permit expiry, manifest return, milestone); project starts excluded. Capacity is a hypothesis — set ?capacityPerDay= to the firm's real throughput. No customer evidence."};}
