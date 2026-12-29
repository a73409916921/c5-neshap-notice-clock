// Gate trend: compare today's start-gate counts against a prior snapshot so
// "are we getting safer?" is a number, not a vibe. Snapshot is caller-supplied
// (stored by the operator); read-only, no contact.
import {startGate} from "./start_gate.js";
export function gateSnapshot(db,today){
 const g=startGate(db,today);
 return{date:today,go:g.go,risk:g.risk,noGo:g.noGo,total:g.projects.length};
}
export function gateTrend(db,today,prior){
 const now=gateSnapshot(db,today);
 if(!prior)return{now,prior:null,verdict:"No prior snapshot — take one weekly to see the trend."};
 const dNoGo=now.noGo-prior.noGo, dGo=now.go-prior.go;
 return{now,prior,delta:{go:dGo,noGo:dNoGo},
  verdict:dNoGo<0?`Improving: ${-dNoGo} fewer NO-GO since ${prior.date}.`
   :dNoGo>0?`Worsening: ${dNoGo} more NO-GO since ${prior.date} — clear blockers before they idle crews.`
   :"Flat: NO-GO count unchanged."};
}
