// Escalation ladder: who acts, by when, for at-risk projects. No outbound sending.
import {riskReport} from "./risk.js";
import {slackReport} from "./slack.js";
const LADDER=[
 {level:0,owner:"none",action:"monitor"},
 {level:1,owner:"crew lead",action:"review this week"},
 {level:2,owner:"ops manager",action:"act within 24h"},
 {level:3,owner:"owner",action:"act today — crew-day at risk"}];
export function escalationReport(db={},today){
 const slack=new Map(slackReport(db,today).rows.map(r=>[r.id,r]));
 const rows=riskReport(db,today).rows.map(r=>{
  const s=slack.get(r.id);
  let level=r.band==="critical"?3:r.band==="high"?2:r.band==="medium"?1:0;
  if(s&&(s.band==="overdue"||s.band==="critical"))level=Math.max(level,3);
  else if(s&&s.band==="tight")level=Math.max(level,2);
  return {...r,slackBand:s?s.band:null,...LADDER[level]};});
 rows.sort((a,b)=>b.level-a.level||b.score-a.score);
 const counts={0:0,1:0,2:0,3:0};for(const r of rows)counts[r.level]++;
 return {today,rows,counts,note:"Internal triage only; nothing is sent. Verify deadlines; not legal advice."};}
