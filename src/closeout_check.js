// Closeout cross-check: a checklist tick is a claim, not evidence. Verifies
// closeout items against the actual modules — manifest-returned vs unreturned
// manifests, final-inspection vs above-clearance air samples — and flags
// contradictions before a job is declared closed. Read-only.
import {closeoutStatus} from "./closeout.js";
import {manifestReport} from "./manifests.js";
import {airReport} from "./air.js";
export function closeoutCheck(db,today){
 const manifests=manifestReport(db.manifests||[],today);
 const air=airReport(db.air||[]);
 const rows=(db.closeouts||[]).map(c=>{
  const base=closeoutStatus(c.project,c.items);
  const contradictions=[];
  const openManifests=manifests.filter(m=>m.project===c.project&&m.status!=="closed");
  if(c.items?.["manifest-returned"]&&openManifests.length)
   contradictions.push(`checklist says manifest-returned but ${openManifests.length} manifest(s) unreturned (${openManifests.map(m=>m.status).join(", ")})`);
  const hotAir=air.filter(a=>a.project===c.project&&a.status!=="clear");
  if(c.items?.["final-inspection"]&&hotAir.length)
   contradictions.push(`checklist says final-inspection but ${hotAir.length} air sample(s) above clearance`);
  return{...base,contradictions,
   verdict:contradictions.length?"contradiction — do not close"
    :base.status==="closed"?"closed, evidence agrees":"in progress"};
 });
 const bad=rows.filter(r=>r.contradictions.length);
 return{asOf:today,projects:rows,contradictions:bad.length,
  verdict:bad.length?`${bad.length} closeout(s) claim done while evidence disagrees — fix before invoicing/close.`
   :"No closeout contradictions."};
}
