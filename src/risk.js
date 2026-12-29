// Project risk score: blockers + warnings + notice slack + checklist gaps.
// Schedule protection triage: worst-first list of jobs most likely to idle a crew.
import {readiness} from "./logic.js";
import {slackReport} from "./slack.js";
export function riskReport(db={},today){
 const slack=new Map(slackReport(db,today).rows.map(r=>[r.id,r]));
 const rows=(db.entities||[]).map(e=>{
  const r=readiness(e,today),s=slack.get(e.id),reasons=[];
  let score=r.blockers.length*25+r.warnings.length*10+Math.round((100-r.score)/5);
  if(r.blockers.length)reasons.push(r.blockers.length+" blocker(s)");
  if(r.warnings.length)reasons.push(r.warnings.length+" warning(s)");
  if(s){const pts={overdue:40,critical:30,tight:15,ok:0}[s.band];score+=pts;
   if(pts)reasons.push("notice slack "+s.band+" ("+s.slackDays+"d)");}
  score=Math.min(100,score);
  return {id:e.id,name:e.name,score,band:score>=60?"critical":score>=35?"high":score>=15?"medium":"low",
   status:r.status,checklistScore:r.score,blockers:r.blockers.length,warnings:r.warnings.length,reasons};});
 rows.sort((a,b)=>b.score-a.score||String(a.name).localeCompare(String(b.name)));
 const counts={critical:0,high:0,medium:0,low:0};for(const r of rows)counts[r.band]++;
 return {today,rows,counts,note:"Triage heuristic only; verify deadlines/blockers. Not legal advice."};}
