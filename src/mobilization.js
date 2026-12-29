// Mobilization pack: one printable go/no-go sheet per upcoming project —
// gate verdict, blockers, credential + permit coverage, notice deadline.
// The sheet a foreman signs before the truck rolls. Read-only, no contact.
import {startGate} from "./start_gate.js";
export function mobilizationPack(db,today){
 const g=startGate(db,today);
 const sheets=g.projects.map(p=>({project:p.project,state:p.state,start:p.startDate,
  gate:p.gate,blockers:p.noGo,risks:p.risk,
  signoff:p.gate==="GO"?"Cleared to mobilize.":"DO NOT MOBILIZE until blockers cleared."}));
 return{asOf:today,sheets,cleared:sheets.filter(s=>s.gate==="GO").length,
  held:sheets.filter(s=>s.gate!=="GO").length,
  note:"Print and sign per project. Guidance only, not legal advice."};
}
export function mobilizationText(db,today){
 const r=mobilizationPack(db,today);
 return r.sheets.map(s=>[
  `MOBILIZATION — ${s.project} (${s.state}) start ${s.start}`,
  `Gate: ${s.gate}`,
  ...s.blockers.map(b=>`  BLOCKER: ${b}`),
  ...s.risks.map(x=>`  RISK: ${x}`),
  s.signoff,"Signed: ____________  Date: ____________"].join("\n")).join("\n\n")+"\n";
}
