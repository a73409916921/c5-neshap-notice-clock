// Crew double-booking detector (schedule protection): same crew on two
// jobs whose [start, start+duration) windows overlap = one crew idles or
// a start slips. Duration defaults 1 day when unset (hypothesis).
export function crewConflictReport(db={},today){
 const byCrew={};
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.crew||!m.startDate)continue;
  const dur=Math.max(1,+m.durationDays||1);
  const end=new Date(Date.parse(m.startDate)+dur*86400000).toISOString().slice(0,10);
  (byCrew[m.crew]??=[]).push({id:e.id,name:e.name,start:m.startDate,end,durationDays:dur});}
 const conflicts=[];
 for(const [crew,jobs] of Object.entries(byCrew)){
  jobs.sort((a,b)=>a.start.localeCompare(b.start));
  for(let i=0;i<jobs.length;i++)for(let j=i+1;j<jobs.length;j++)
   if(jobs[j].start<jobs[i].end)
    conflicts.push({crew,a:jobs[i].name,b:jobs[j].name,
     overlapStart:jobs[j].start,overlapEnd:jobs[i].end<jobs[j].end?jobs[i].end:jobs[j].end});}
 const unassigned=(db.entities||[]).filter(e=>e.meta?.startDate&&!e.meta?.crew).length;
 return {asOf:today,conflicts,conflictCount:conflicts.length,unassignedJobs:unassigned,
  verdict:conflicts.length?`${conflicts.length} crew double-booking(s) — first: ${conflicts[0].crew} on ${conflicts[0].a} + ${conflicts[0].b} from ${conflicts[0].overlapStart}. Reassign or slip one start.`
   :"No crew double-bookings on current windows.",
  note:"Duration defaults 1 day when unset (hypothesis). Read-only; nothing sent. No customer evidence."};}
