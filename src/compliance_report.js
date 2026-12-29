// Compliance Status Report & Export: aggregate milestones + credentials + inspection readiness.
// Per-facility (facilityId matches milestone.project / credential.state / facility field when present;
// omit facilityId for all). Operational guidance only, not legal advice.
import {milestoneReport} from "./milestones.js";
import {credentialReport} from "./credentials.js";
import {readinessReport} from "./inspection_readiness.js";
const match=(facilityId,...vals)=>!facilityId||vals.some(v=>String(v||"")===String(facilityId));
export function complianceReport(db,today,facilityId=null){
 const milestones=milestoneReport((db.milestones||[]).filter(m=>match(facilityId,m.project,m.facilityId,m.facility,m.state)),today);
 const credentials=credentialReport((db.credentials||[]).filter(c=>match(facilityId,c.facilityId,c.facility,c.state,c.name)),today);
 const readiness=readinessReport((db.milestones||[]).filter(m=>match(facilityId,m.project,m.facilityId,m.facility,m.state)),today);
 const overdue=[
  ...milestones.filter(m=>m.status==="overdue").map(m=>({module:"milestones",item:m.label,project:m.project,due:m.due,detail:m.blocker||"overdue"})),
  ...credentials.filter(c=>c.status==="expired").map(c=>({module:"credentials",item:c.name,project:c.state||"",due:c.expires,detail:c.blocker||"expired"})),
  ...readiness.filter(r=>r.verdict==="overdue").map(r=>({module:"inspection-readiness",item:r.milestone.label,project:r.milestone.project,due:r.milestone.due,detail:r.alerts[0]?.message||"overdue"}))];
 const missingEvidence=readiness.flatMap(r=>r.checklist.filter(i=>!i.done)
  .map(i=>({project:r.milestone.project,milestone:r.milestone.label,evidence:i.id,label:i.label,step:`Gather: ${i.evidence}`})));
 const nextActions=[
  ...overdue.map(o=>`Resolve overdue ${o.module}: ${o.item} (${o.due})`),
  ...credentials.filter(c=>c.status==="expiring").map(c=>`Book refresher: ${c.name} expires ${c.expires}${c.owner?" — owner "+c.owner:" — assign owner"}`),
  ...milestones.filter(m=>m.status==="due-soon").map(m=>`Prepare ${m.label} due ${m.due}`),
  ...missingEvidence.slice(0,10).map(e=>e.step)];
 const parts=[];
 if(milestones.length)parts.push(100*milestones.filter(m=>m.status!=="overdue").length/milestones.length);
 if(credentials.length)parts.push(100*credentials.filter(c=>c.status==="ok").length/credentials.length);
 if(readiness.length)parts.push(readiness.reduce((a,r)=>a+r.score,0)/readiness.length);
 const overallScore=parts.length?Math.round(parts.reduce((a,b)=>a+b,0)/parts.length):100;
 return {facilityId:facilityId||"all",generatedAt:today,overallScore,
  verdict:overdue.length?"action-required":overallScore>=90?"compliant":overallScore>=60?"at-risk":"non-compliant",
  modules:{
   milestones:{total:milestones.length,overdue:milestones.filter(m=>m.status==="overdue").length,dueSoon:milestones.filter(m=>m.status==="due-soon").length,items:milestones},
   credentials:{total:credentials.length,expired:credentials.filter(c=>c.status==="expired").length,expiring:credentials.filter(c=>c.status==="expiring").length,items:credentials},
   inspectionReadiness:{total:readiness.length,ready:readiness.filter(r=>r.ready).length,avgScore:readiness.length?Math.round(readiness.reduce((a,r)=>a+r.score,0)/readiness.length):100,items:readiness}},
  overdue,missingEvidence,nextActions,
  disclaimer:"Operational guidance only, not legal advice; verify jurisdiction requirements. No customer evidence; pricing hypotheses."};
}
const esc=v=>`"${String(v??"").replace(/"/g,'""')}"`;
export function complianceReportCsv(report){
 const rows=[["facilityId","generatedAt","overallScore","verdict","section","item","project","due","detail"]];
 rows.push([report.facilityId,report.generatedAt,report.overallScore,report.verdict,"summary","","","",""]);
 for(const o of report.overdue)rows.push([report.facilityId,report.generatedAt,report.overallScore,report.verdict,"overdue:"+o.module,o.item,o.project,o.due,o.detail]);
 for(const e of report.missingEvidence)rows.push([report.facilityId,report.generatedAt,report.overallScore,report.verdict,"missing-evidence",e.evidence,e.project,"",e.step]);
 for(const a of report.nextActions)rows.push([report.facilityId,report.generatedAt,report.overallScore,report.verdict,"next-action",a,"","",""]);
 return rows.map(r=>r.map(esc).join(",")).join("\n")+"\n";
}
