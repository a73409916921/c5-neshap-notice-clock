// Crew travel / turnaround check (schedule protection): crew-conflicts catches
// overlaps and crew-utilization catches idle time; neither catches a crew
// finishing in one state and starting in another with no day to get there.
// Consecutive jobs per crew: gapDays = nextStart - (start+durationDays).
// Cross-state hops need >= travelDays clear days (default 1, hypothesis —
// real drive/flight time is the operator's call). Same-state back-to-back
// (gap 0) is fine. Overlaps are left to crew-conflicts. Read-only.
import {isRealDate} from "./data_quality.js";
const dayMs=86400000, parse=d=>Date.parse(d+"T12:00:00Z");
export function crewTravelReport(db={},today,opts={}){
 let travelDays=opts.travelDays==null||opts.travelDays===""?1:Math.trunc(Number(opts.travelDays));
 if(!Number.isFinite(travelDays))travelDays=1;
 travelDays=Math.max(0,Math.min(14,travelDays));
 const byCrew={};let unassignedJobs=0,invalidJobs=0,unknownStateHops=0;
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  if(!isRealDate(m.startDate)){invalidJobs++;continue;}
  if(!m.crew){unassignedJobs++;continue;}
  const dur=Math.max(1,Math.trunc(+m.durationDays)||1);
  (byCrew[m.crew]??=[]).push({id:e.id,name:e.name||e.id,state:m.state||null,
   start:m.startDate,endMs:parse(m.startDate)+dur*dayMs,startMs:parse(m.startDate)});}
 const hops=[];
 for(const [crew,jobs] of Object.entries(byCrew)){
  jobs.sort((a,b)=>a.startMs-b.startMs||String(a.id).localeCompare(String(b.id)));
  for(let i=1;i<jobs.length;i++){const a=jobs[i-1],b=jobs[i];
   const gapDays=(b.startMs-a.endMs)/dayMs;
   if(gapDays<0)continue; // overlap: crew-conflicts owns it
   if(!a.state||!b.state){unknownStateHops++;continue;}
   if(a.state===b.state)continue;
   hops.push({crew,fromJob:a.name,fromState:a.state,toJob:b.name,toState:b.state,
    nextStart:b.start,gapDays,neededDays:travelDays,
    status:gapDays>=travelDays?"ok":gapDays===0?"impossible":"tight",
    action:gapDays>=travelDays?"Travel day available."
     :`Only ${gapDays} clear day(s) for ${a.state}→${b.state}; push ${b.name} start, end ${a.name} early, or split crews.`});}}
 hops.sort((x,y)=>x.gapDays-y.gapDays||x.nextStart.localeCompare(y.nextStart));
 const bad=hops.filter(h=>h.status!=="ok");
 return {asOf:today,travelDays,hops,flagged:bad.length,unassignedJobs,invalidJobs,unknownStateHops,
  verdict:!hops.length?"No cross-state crew hops on the schedule — nothing to check (set meta.state + meta.crew to enable)."
   :bad.length?`${bad.length} cross-state hop(s) short on travel time — worst: ${bad[0].crew} ${bad[0].fromState}→${bad[0].toState} into ${bad[0].toJob} on ${bad[0].nextStart} with ${bad[0].gapDays} clear day(s).`
   :`All ${hops.length} cross-state hop(s) have >= ${travelDays} clear travel day(s).`,
  note:"travelDays default 1 is a hypothesis; duration defaults 1 day when unset. Read-only; nothing sent. No customer evidence."};}
