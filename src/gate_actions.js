// Gate action list: start-gate verdicts as an owner-ready checklist — every
// NO-GO / GO-WITH-RISK project with blockers as concrete next actions,
// sorted by start date. Read-only, no contact.
import {startGate} from "./start_gate.js";
export function gateActions(db,today){
 const g=startGate(db,today);
 const actions=g.projects.filter(p=>p.gate!=="GO").map(p=>({
  project:p.project,state:p.state,start:p.startDate,gate:p.gate,
  do:[...p.noGo.map(b=>`Fix: ${b}`),...p.risk.map(r=>`Watch: ${r}`)]}));
 return{asOf:today,go:g.go,risk:g.risk,noGo:g.noGo,actions,
  note:"Checklist only — fixing a blocker changes the verdict on next read."};
}
