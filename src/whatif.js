// What-if filing-delay simulator: if unfiled notices wait N more days,
// which jobs cross into tight/critical/overdue? Read-only; nothing sent.
import {slackReport} from "./slack.js";
const RANK={ok:0,tight:1,critical:2,overdue:3};
const addDays=(d,n)=>new Date(Date.parse(d+"T12:00:00Z")+n*86400e3).toISOString().slice(0,10);
export function delaySimulation(db={},today,{days=3}={}){
 let n=Math.trunc(Number(days));if(!Number.isFinite(n))n=3;n=Math.min(60,Math.max(0,n));
 const before=slackReport(db,today),after=slackReport(db,addDays(today,n));
 const prev=new Map(before.rows.map(r=>[r.id,r]));
 const rows=after.rows.map(r=>{const b=prev.get(r.id);
  return {id:r.id,name:r.name,deadline:r.deadline,slackBefore:b?b.slackDays:null,
   slackAfter:r.slackDays,bandBefore:b?b.band:null,bandAfter:r.band,
   worsened:!!b&&RANK[r.band]>RANK[b.band]};});
 const worsened=rows.filter(r=>r.worsened);
 return {today,delayDays:n,simulatedDate:addDays(today,n),
  countsBefore:before.counts,countsAfter:after.counts,
  worsenedCount:worsened.length,rows,
  verdict:worsened.length?`Waiting ${n}d pushes ${worsened.length} job(s) into a worse slack band.`
   :`Waiting ${n}d worsens no job's slack band.`,
  note:"Simulation only; no dates changed, nothing sent. Verify deadlines; not legal advice."};}
