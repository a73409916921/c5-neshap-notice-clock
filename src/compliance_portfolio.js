// Portfolio / multi-facility dashboard: every facility with score, per-module status,
// overdue count, missing-evidence count, next inspection date. Guidance only, not legal advice.
import {complianceReport} from "./compliance_report.js";
import {milestoneReport} from "./milestones.js";
export function facilityIds(db){
 const ids=new Set();
 for(const m of db.milestones||[])ids.add(m.facilityId||m.facility||m.project);
 for(const c of db.credentials||[])if(c.facilityId||c.facility)ids.add(c.facilityId||c.facility);
 return [...ids].filter(Boolean).sort();
}
export function compliancePortfolio(db,today){
 const facilities=facilityIds(db).map(id=>{
  const r=complianceReport(db,today,id);
  const upcoming=milestoneReport((db.milestones||[]).filter(m=>(m.facilityId||m.facility||m.project)===id),today)
   .filter(m=>!m.done&&m.due&&m.due>=today).sort((a,b)=>a.due.localeCompare(b.due));
  const nextInspection=upcoming.find(m=>/inspection|clearance/.test(m.kind))||upcoming[0]||null;
  return {facilityId:id,score:r.overallScore,verdict:r.verdict,
   badge:r.verdict==="compliant"?"green":r.verdict==="action-required"?"red":"amber",
   modules:{milestones:{total:r.modules.milestones.total,overdue:r.modules.milestones.overdue,dueSoon:r.modules.milestones.dueSoon},
    credentials:{total:r.modules.credentials.total,expired:r.modules.credentials.expired,expiring:r.modules.credentials.expiring},
    inspection:{total:r.modules.inspectionReadiness.total,ready:r.modules.inspectionReadiness.ready,avgScore:r.modules.inspectionReadiness.avgScore}},
   overdueCount:r.overdue.length,missingEvidenceCount:r.missingEvidence.length,
   nextInspectionDate:nextInspection?nextInspection.due:null,
   nextInspectionLabel:nextInspection?nextInspection.label:null,
   nextActions:r.nextActions.slice(0,3)};
 }).sort((a,b)=>a.score-b.score||b.overdueCount-a.overdueCount);
 return {generatedAt:today,facilityCount:facilities.length,
  avgScore:facilities.length?Math.round(facilities.reduce((a,f)=>a+f.score,0)/facilities.length):100,
  totalOverdue:facilities.reduce((a,f)=>a+f.overdueCount,0),
  facilities,
  disclaimer:"Operational guidance only, not legal advice. No customer evidence; pricing hypotheses."};
}
