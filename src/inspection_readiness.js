// Inspection Readiness: synthesize R24 milestones + R26 regulator-visit simulator.
// Given a permit/inspection milestone, produce checklist, evidence steps, overdue alerts.
// Demo/operational guidance only, not legal advice; verify jurisdiction requirements.
import {milestoneStatus} from "./milestones.js";
const COMMON=[
 {id:"notice-copy",label:"Filed notice copy on site",evidence:"Printed/PDF copy of filed notification with confirmation"},
 {id:"permit-copy",label:"Permit / license copy on site",evidence:"Current permit and contractor license copies"},
 {id:"crew-credentials",label:"Crew credentials current",evidence:"Supervisor/worker cards, expiry-checked (owner assigned)"},
 {id:"quantities",label:"Quantities match notice",evidence:"Field quantities vs noticed amounts; revision if >=20% change (verify pack)"},
 {id:"site-controls",label:"Site controls in place",evidence:"Containment, wet methods, signage, decon as applicable; photos"}];
const BY_KIND={
 "permit-obtained":[{id:"fee-receipt",label:"Fee receipt",evidence:"Payment confirmation for jurisdiction fee"}],
 "start-notice":[{id:"wait-period",label:"Wait period satisfied",evidence:"Notice date + pack wait period vs start date calculation"}],
 "pre-inspection":[{id:"survey",label:"Pre-inspection survey",evidence:"Inspector survey report and RACM locations marked"}],
 "final-clearance":[{id:"air-results",label:"Air clearance results",evidence:"Final air monitoring results vs clearance level (verify spec/method)"},
  {id:"visual",label:"Visual inspection passed",evidence:"Signed visual inspection record"}],
 "waste-disposal":[{id:"manifests",label:"Waste manifests complete",evidence:"Signed manifests, transporter and disposal facility copies"}],
 "closeout":[{id:"records-archive",label:"Records archived",evidence:"Notice, manifests, credentials, clearance filed together"}],
 "custom":[]};
export function readinessChecklist(milestone){
 const items=[...COMMON,...(BY_KIND[milestone?.kind]||[])];
 const done=new Set(milestone?.evidenceDone||[]);
 return items.map(i=>({...i,done:done.has(i.id)}));
}
export function inspectionReadiness(milestone,today){
 const ms=milestoneStatus(milestone,today);
 const checklist=readinessChecklist(milestone);
 const doneCount=checklist.filter(i=>i.done).length;
 const score=checklist.length?Math.round(100*doneCount/checklist.length):100;
 const missing=checklist.filter(i=>!i.done);
 const alerts=[];
 if(ms.status==="overdue")alerts.push({level:"overdue",message:`${ms.label} overdue ${ms.due} — inspection readiness at risk`});
 if(ms.status==="due-soon")alerts.push({level:"due-soon",message:`${ms.label} due ${ms.due} (${ms.daysLeft}d) — gather evidence now`});
 if(missing.length&&(ms.status==="overdue"||ms.status==="due-soon"))
  alerts.push({level:"evidence",message:`${missing.length} evidence item(s) missing: ${missing.map(i=>i.id).join(", ")}`});
 return {milestone:ms,checklist,evidenceSteps:missing.map(i=>`Gather: ${i.evidence}`),
  score,ready:score===100&&ms.status!=="overdue",alerts,
  verdict:ms.status==="overdue"?"overdue":score===100?"ready":score>=60?"nearly-ready":"not-ready"};
}
export const readinessReport=(list,today)=>list.map(m=>inspectionReadiness(m,today))
 .sort((a,b)=>String(a.milestone.due||"9999").localeCompare(String(b.milestone.due||"9999")));
export function readinessReminders(list,today){
 return readinessReport(list,today).filter(r=>r.alerts.length).map(r=>({
  project:r.milestone.project,id:r.milestone.id,when:r.milestone.due,
  label:"inspection-readiness "+r.verdict+" ("+r.score+"%) — "+r.alerts[0].message,
  deadline:r.milestone.due,startDate:r.milestone.startDate||r.milestone.due,
  state:r.milestone.state||"—",overdue:r.milestone.status==="overdue",dueToday:r.milestone.due===today}));
}
