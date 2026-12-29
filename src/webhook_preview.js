// Webhook payload PREVIEW only: builds the JSON a future webhook would POST.
// Nothing is sent anywhere. No URL is fetched.
import {escalationReport} from "./escalation.js";
import {startGate} from "./start_gate.js";
export function webhookPreview(db={},today,{minLevel=2}={}){
 const lvl=Math.max(0,Math.min(3,Number(minLevel)||0));
 const esc=escalationReport(db,today);
 const events=esc.rows.filter(r=>r.level>=lvl).map(r=>({
  type:"c5.escalation",level:r.level,owner:r.owner,action:r.action,
  project:{id:r.id,name:r.name},score:r.score,band:r.band,slackBand:r.slackBand}));
 const gate=startGate(db,today);
 for(const r of gate.projects.filter(x=>x.gate==="NO-GO"))events.push({type:"c5.start_gate.no_go",project:{id:r.id,name:r.project},startDate:r.startDate,blockers:r.noGo});
 return {today,minLevel:lvl,events,count:events.length,gate:{go:gate.go,risk:gate.risk,noGo:gate.noGo},
  note:"Preview only — nothing sent. Wire a real webhook only with auth + explicit approval."};}
