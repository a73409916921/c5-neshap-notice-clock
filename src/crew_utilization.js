// Crew utilization / idle-gap report (schedule protection): crew-conflicts
// catches overlaps, capacity catches overloaded start days; this catches the
// opposite leak — a named crew sitting idle between assigned jobs. Busy days
// are the union of [startDate, startDate+durationDays) clipped to the window
// (overlaps never double-count). Duration defaults 1 day (hypothesis).
import {isRealDate} from "./data_quality.js";
const dayMs=86400000;
const parse=d=>Date.parse(d+"T12:00:00Z");
const fmt=ms=>new Date(ms).toISOString().slice(0,10);
export function crewUtilizationReport(db={},today,opts={}){
 let days=opts.days==null||opts.days===""?28:Math.trunc(Number(opts.days));
 if(!Number.isFinite(days))days=28;
 days=Math.max(1,Math.min(180,days));
 const winStart=parse(today),winEnd=winStart+days*dayMs;
 const byCrew={};let unassignedJobs=0,invalidJobs=0;
 for(const e of db.entities||[]){const m=e.meta||{};
  if(!m.startDate)continue;
  if(!isRealDate(m.startDate)){invalidJobs++;continue;}
  if(!m.crew){unassignedJobs++;continue;}
  const dur=Math.max(1,Math.trunc(+m.durationDays)||1);
  const s=Math.max(parse(m.startDate),winStart),en=Math.min(parse(m.startDate)+dur*dayMs,winEnd);
  if(en>s)(byCrew[m.crew]??=[]).push([s,en]);}
 const crews=Object.entries(byCrew).map(([crew,ivs])=>{
  ivs.sort((a,b)=>a[0]-b[0]);
  const merged=[];for(const iv of ivs){const last=merged[merged.length-1];
   if(last&&iv[0]<=last[1])last[1]=Math.max(last[1],iv[1]);else merged.push([...iv]);}
  const busyDays=merged.reduce((s,[a,b])=>s+(b-a)/dayMs,0);
  const gaps=[];let cur=winStart;
  for(const [a,b] of merged){if(a>cur)gaps.push({from:fmt(cur),to:fmt(a-dayMs),days:(a-cur)/dayMs});cur=Math.max(cur,b);}
  if(cur<winEnd)gaps.push({from:fmt(cur),to:fmt(winEnd-dayMs),days:(winEnd-cur)/dayMs});
  const largestGap=gaps.reduce((g,x)=>x.days>(g?.days||0)?x:g,null);
  return {crew,jobs:ivs.length,busyDays,idleDays:days-busyDays,
   utilizationPct:Math.round(1000*busyDays/days)/10,gaps,largestGap};})
  .sort((a,b)=>a.utilizationPct-b.utilizationPct||a.crew.localeCompare(b.crew));
 const idle=crews.filter(c=>c.idleDays>0);
 return {asOf:today,windowDays:days,crews,unassignedJobs,invalidJobs,
  verdict:!crews.length?"No crew-assigned jobs in window — assign meta.crew to see utilization."
   :idle.length?`${idle.length} crew(s) idle in next ${days}d — lowest: ${crews[0].crew} at ${crews[0].utilizationPct}% (${crews[0].idleDays} idle day(s), largest gap ${crews[0].largestGap.days}d from ${crews[0].largestGap.from}). Pull a start forward or lend the crew.`
   :`Every assigned crew fully booked for the next ${days}d.`,
  note:"Duration defaults 1 day when unset (hypothesis); calendar days, weekends counted. Read-only; nothing sent. No customer evidence."};}
