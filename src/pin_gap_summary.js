// Pin-gap summary: 21 single-pin reports each flag one missing reference,
// but nothing ranks a start by how many pins it is missing at once, so an
// operator must open 21 endpoints to find the worst-documented start. This
// roll-up reuses each report verbatim (including fee/pack special cases),
// aggregates missing pins per start, filed notices first, then most missing.
// Read-only; window is a hypothesis. Nobody is contacted.
import {airPinGapReport} from "./air_pin_gap.js";
import {bondPinGapReport} from "./bond_pin_gap.js";
import {clearancePinGapReport} from "./clearance_pin_gap.js";
import {closeoutPinGapReport} from "./closeout_pin_gap.js";
import {containmentPinGapReport} from "./containment_pin_gap.js";
import {credentialPinGapReport} from "./credential_pin_gap.js";
import {custodyPinGapReport} from "./custody_pin_gap.js";
import {disposalSitePinGapReport} from "./disposal_site_pin_gap.js";
import {facilityPinGapReport} from "./facility_pin_gap.js";
import {feePinGapReport} from "./fee_pin_gap.js";
import {generatorPinGapReport} from "./generator_pin_gap.js";
import {inspectorPinGapReport} from "./inspector_pin_gap.js";
import {insurancePinGapReport} from "./insurance_pin_gap.js";
import {labPinGapReport} from "./lab_pin_gap.js";
import {manifestPinGapReport} from "./manifest_pin_gap.js";
import {packPinGapReport} from "./pack_pin_gap.js";
import {permitPinGapReport} from "./permit_pin_gap.js";
import {supervisorPinGapReport} from "./supervisor_pin_gap.js";
import {surveyPinGapReport} from "./survey_pin_gap.js";
import {transporterPinGapReport} from "./transporter_pin_gap.js";
import {wasteProfilePinGapReport} from "./waste_profile_pin_gap.js";

export const PIN_REPORTS=[
 ["air",airPinGapReport],["bond",bondPinGapReport],
 ["clearance",clearancePinGapReport],["closeout",closeoutPinGapReport],
 ["containment",containmentPinGapReport],["credential",credentialPinGapReport],
 ["custody",custodyPinGapReport],["disposal-site",disposalSitePinGapReport],
 ["facility",facilityPinGapReport],["fee",feePinGapReport],
 ["generator",generatorPinGapReport],["inspector",inspectorPinGapReport],
 ["insurance",insurancePinGapReport],["lab",labPinGapReport],
 ["manifest",manifestPinGapReport],["pack",packPinGapReport],
 ["permit",permitPinGapReport],["supervisor",supervisorPinGapReport],
 ["survey",surveyPinGapReport],["transporter",transporterPinGapReport],
 ["waste-profile",wasteProfilePinGapReport]];

export function pinGapSummaryReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,byId=new Map(),byPin=[];
 for(const [pin,report] of PIN_REPORTS){
  const r=report(db,today,{days:win});
  byPin.push({pin,flagged:r.flagged,filed:r.filed});
  for(const row of r.rows){
   const key=row.id??row.name;
   if(!byId.has(key))byId.set(key,{id:row.id,name:row.name,state:row.state,
    startDate:row.startDate,inDays:row.inDays,owner:row.owner,
    noticeFiled:row.noticeFiled,urgency:row.urgency,missingPins:[]});
   byId.get(key).missingPins.push(pin);}}
 const rows=[...byId.values()].map(r=>({...r,missingCount:r.missingPins.length,
  warning:`${r.noticeFiled?"notice filed":"start planned"} missing ${r.missingPins.length} pin(s): ${r.missingPins.join(", ")}`}));
 rows.sort((a,b)=>(b.noticeFiled-a.noticeFiled)||b.missingCount-a.missingCount
  ||a.inDays-b.inDays||String(a.name).localeCompare(String(b.name)));
 byPin.sort((a,b)=>b.flagged-a.flagged||a.pin.localeCompare(b.pin));
 const filed=rows.filter(r=>r.noticeFiled).length;
 const totalMissingPins=rows.reduce((s,r)=>s+r.missingCount,0);
 return {asOf:today,days:win,pinTypes:PIN_REPORTS.length,rows,byPin,
  flagged:rows.length,filed,totalMissingPins,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d missing ${totalMissingPins} pin(s) across ${PIN_REPORTS.length} pin types (${filed} already filed) — worst ${rows[0].name} missing ${rows[0].missingCount} (${rows[0].missingPins.join(", ")}).`
   :`Every start in next ${win}d records all ${PIN_REPORTS.length} pins.`,
  note:"Read-only roll-up of the single-pin reports; window is a hypothesis. Not legal advice. No customer evidence."};}

// Spreadsheet export of the summary: one row per flagged start in the same
// ranked order, missing pins semicolon-joined so the cell stays one column.
// Formula-injection guarded like export_csv.js. Read-only.
const csvCell=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
export function pinGapSummaryCsv(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days});
 const cols=["id","name","state","startDate","inDays","owner","noticeFiled","urgency","missingCount","missingPins"];
 const rows=r.rows.map(row=>({...row,missingPins:row.missingPins.join(";")}));
 return [cols.join(","),...rows.map(row=>cols.map(c=>csvCell(row[c])).join(","))].join("\n")+"\n";}

// Owner roll-up of the summary: the per-start ranking says which start is
// worst-documented, not whose queue to clear first. Aggregate missing pins
// per owner (unowned starts bucketed, never dropped), filed starts first in
// each owner's worst-start pick. Read-only; nobody is contacted.
export function pinGapSummaryByOwner(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byOwner=new Map();
 for(const row of r.rows){
  const owner=typeof row.owner==="string"&&row.owner.trim()?row.owner.trim():"(unowned)";
  if(!byOwner.has(owner))byOwner.set(owner,{owner,starts:0,filed:0,totalMissingPins:0,pins:{},worst:null});
  const o=byOwner.get(owner);o.starts++;if(row.noticeFiled)o.filed++;
  o.totalMissingPins+=row.missingCount;
  for(const pin of row.missingPins)o.pins[pin]=(o.pins[pin]||0)+1;
  if(!o.worst||row.missingCount>o.worst.missingCount)
   o.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const owners=[...byOwner.values()].map(o=>({...o,
  avgMissingPerStart:Math.round(10*o.totalMissingPins/o.starts)/10,
  topPins:Object.entries(o.pins).map(([pin,count])=>({pin,count}))
   .sort((a,b)=>b.count-a.count||a.pin.localeCompare(b.pin)).slice(0,5)}));
 for(const o of owners)delete o.pins;
 owners.sort((a,b)=>b.filed-a.filed||b.totalMissingPins-a.totalMissingPins
  ||a.owner.localeCompare(b.owner));
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,owners,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:owners.length?`${owners.length} owner(s) hold ${r.totalMissingPins} missing pin(s) across ${r.flagged} start(s) in next ${r.days}d — first ${owners[0].owner} (${owners[0].totalMissingPins} pin(s), ${owners[0].filed} filed).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no owner queue.`,
  note:"Read-only owner roll-up of the pin-gap summary; window is a hypothesis. Not legal advice. No customer evidence."};}

// State roll-up of the summary: notices go to state agencies, so a
// multi-state operator needs missing pins per jurisdiction, not just per
// start or owner. Aggregate per state (stateless starts bucketed, never
// dropped), filed states first. Read-only; nobody is contacted.
export function pinGapSummaryByState(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byState=new Map();
 for(const row of r.rows){
  const state=typeof row.state==="string"&&row.state.trim()?row.state.trim().toUpperCase():"(no state)";
  if(!byState.has(state))byState.set(state,{state,starts:0,filed:0,totalMissingPins:0,pins:{},owners:new Set(),worst:null});
  const s=byState.get(state);s.starts++;if(row.noticeFiled)s.filed++;
  s.totalMissingPins+=row.missingCount;
  if(typeof row.owner==="string"&&row.owner.trim())s.owners.add(row.owner.trim());
  for(const pin of row.missingPins)s.pins[pin]=(s.pins[pin]||0)+1;
  if(!s.worst||row.missingCount>s.worst.missingCount)
   s.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const states=[...byState.values()].map(s=>({...s,owners:s.owners.size,
  avgMissingPerStart:Math.round(10*s.totalMissingPins/s.starts)/10,
  topPins:Object.entries(s.pins).map(([pin,count])=>({pin,count}))
   .sort((a,b)=>b.count-a.count||a.pin.localeCompare(b.pin)).slice(0,5)}));
 for(const s of states)delete s.pins;
 states.sort((a,b)=>b.filed-a.filed||b.totalMissingPins-a.totalMissingPins
  ||a.state.localeCompare(b.state));
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,states,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:states.length?`${states.length} state(s) hold ${r.totalMissingPins} missing pin(s) across ${r.flagged} start(s) in next ${r.days}d — first ${states[0].state} (${states[0].totalMissingPins} pin(s), ${states[0].filed} filed).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no state queue.`,
  note:"Read-only state roll-up of the pin-gap summary; window is a hypothesis. Not legal advice. No customer evidence."};}

// Week roll-up of the summary: by-owner/by-state say whose/where, not when
// the gaps come due. Aggregate per Monday-start week of startDate
// (chronological, overdue weeks first), filed count, distinct owners/states,
// top pins and worst start per week. Read-only; nobody is contacted.
const mondayOf=ds=>{const d=new Date(ds+"T12:00:00Z");
 if(Number.isNaN(d))return null;
 d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));
 return d.toISOString().slice(0,10);};
export function pinGapSummaryByWeek(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byWeek=new Map();
 for(const row of r.rows){
  const week=mondayOf(row.startDate)||"(no start date)";
  if(!byWeek.has(week))byWeek.set(week,{week,starts:0,filed:0,totalMissingPins:0,pins:{},owners:new Set(),states:new Set(),worst:null});
  const w=byWeek.get(week);w.starts++;if(row.noticeFiled)w.filed++;
  w.totalMissingPins+=row.missingCount;
  if(typeof row.owner==="string"&&row.owner.trim())w.owners.add(row.owner.trim());
  if(typeof row.state==="string"&&row.state.trim())w.states.add(row.state.trim().toUpperCase());
  for(const pin of row.missingPins)w.pins[pin]=(w.pins[pin]||0)+1;
  if(!w.worst||row.missingCount>w.worst.missingCount)
   w.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const weeks=[...byWeek.values()].map(w=>({...w,owners:w.owners.size,states:w.states.size,
  avgMissingPerStart:Math.round(10*w.totalMissingPins/w.starts)/10,
  topPins:Object.entries(w.pins).map(([pin,count])=>({pin,count}))
   .sort((a,b)=>b.count-a.count||a.pin.localeCompare(b.pin)).slice(0,5)}));
 for(const w of weeks)delete w.pins;
 weeks.sort((a,b)=>a.week.localeCompare(b.week));
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,weeks,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:weeks.length?`${r.totalMissingPins} missing pin(s) across ${r.flagged} start(s) in ${weeks.length} week(s) — first week of ${weeks[0].week} (${weeks[0].totalMissingPins} pin(s), ${weeks[0].filed} filed).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no week queue.`,
  note:"Read-only week roll-up of the pin-gap summary; window is a hypothesis. Not legal advice. No customer evidence."};}

// Urgency roll-up of the summary: by-week is chronological but forces the
// operator to compute "how soon" per week. Bucket starts into fixed triage
// bands by inDays (overdue / 0-7d / 8-14d / 15d+ within the window), empty
// bands omitted, so the first bucket is always the one to clear first.
// Filed count, distinct owners/states, top pins, earliest start and worst
// start per bucket. Read-only; nobody is contacted.
const URGENCY_BANDS=[["overdue",d=>d<0],["due-0-7d",d=>d>=0&&d<=7],
 ["due-8-14d",d=>d>=8&&d<=14],["due-15d-plus",d=>d>=15]];
export function pinGapSummaryByUrgency(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byBucket=new Map();
 for(const row of r.rows){
  const band=URGENCY_BANDS.find(([,f])=>f(row.inDays))?.[0]??"due-15d-plus";
  if(!byBucket.has(band))byBucket.set(band,{bucket:band,starts:0,filed:0,totalMissingPins:0,pins:{},owners:new Set(),states:new Set(),earliestInDays:null,worst:null});
  const b=byBucket.get(band);b.starts++;if(row.noticeFiled)b.filed++;
  b.totalMissingPins+=row.missingCount;
  if(b.earliestInDays===null||row.inDays<b.earliestInDays)b.earliestInDays=row.inDays;
  if(typeof row.owner==="string"&&row.owner.trim())b.owners.add(row.owner.trim());
  if(typeof row.state==="string"&&row.state.trim())b.states.add(row.state.trim().toUpperCase());
  for(const pin of row.missingPins)b.pins[pin]=(b.pins[pin]||0)+1;
  if(!b.worst||row.missingCount>b.worst.missingCount)
   b.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const buckets=URGENCY_BANDS.map(([band])=>byBucket.get(band)).filter(Boolean)
  .map(b=>({...b,owners:b.owners.size,states:b.states.size,
   avgMissingPerStart:Math.round(10*b.totalMissingPins/b.starts)/10,
   topPins:Object.entries(b.pins).map(([pin,count])=>({pin,count}))
    .sort((a,b2)=>b2.count-a.count||a.pin.localeCompare(b2.pin)).slice(0,5)}));
 for(const b of buckets)delete b.pins;
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,buckets,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:buckets.length?`${r.totalMissingPins} missing pin(s) across ${r.flagged} start(s) — clear ${buckets[0].bucket} first (${buckets[0].totalMissingPins} pin(s), ${buckets[0].filed} filed, earliest start in ${buckets[0].earliestInDays}d).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no urgency queue.`,
  note:"Read-only urgency roll-up of the pin-gap summary; bands and window are hypotheses. Not legal advice. No customer evidence."};}

// Pin roll-up of the summary: by-owner/by-state/by-week/by-urgency slice
// gaps by who/where/when, not by which pin type is systemically missing.
// A pin missing on most starts is a template/process fix, not 20 one-offs,
// so rank all 21 pins (zero-gap pins kept, proving coverage) by filed
// starts missing it, then total starts, with share of flagged starts,
// distinct owners/states, earliest start and worst start per pin.
// Read-only; nobody is contacted.
export function pinGapSummaryByPin(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byPin=new Map(
  PIN_REPORTS.map(([pin])=>[pin,{pin,starts:0,filed:0,owners:new Set(),states:new Set(),earliestInDays:null,worst:null}]));
 for(const row of r.rows)for(const pin of row.missingPins){
  const p=byPin.get(pin);p.starts++;if(row.noticeFiled)p.filed++;
  if(p.earliestInDays===null||row.inDays<p.earliestInDays)p.earliestInDays=row.inDays;
  if(typeof row.owner==="string"&&row.owner.trim())p.owners.add(row.owner.trim());
  if(typeof row.state==="string"&&row.state.trim())p.states.add(row.state.trim().toUpperCase());
  if(!p.worst||row.missingCount>p.worst.missingCount)
   p.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const pins=[...byPin.values()].map(p=>({...p,owners:p.owners.size,states:p.states.size,
  shareOfFlaggedPct:r.flagged?Math.round(1000*p.starts/r.flagged)/10:0}));
 pins.sort((a,b)=>b.filed-a.filed||b.starts-a.starts||a.pin.localeCompare(b.pin));
 const gapped=pins.filter(p=>p.starts>0);
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,pins,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:gapped.length?`${gapped.length} of ${r.pinTypes} pin type(s) missing somewhere in next ${r.days}d — fix ${gapped[0].pin} first (missing on ${gapped[0].starts}/${r.flagged} flagged start(s), ${gapped[0].filed} filed, earliest in ${gapped[0].earliestInDays}d).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no pin queue.`,
  note:"Read-only pin roll-up of the pin-gap summary; window is a hypothesis. Not legal advice. No customer evidence."};}

// Pair roll-up of the summary: by-pin ranks single pins, but two pins
// missing together on the same starts usually share one broken intake
// step, so fixing the pair beats chasing each pin separately. Rank
// co-missing pin pairs by filed starts, then total starts, with share
// of flagged starts, distinct owners/states, earliest/worst start.
// Optional limit (default 25, max 210 = C(21,2)). Read-only.
export function pinGapSummaryByPair(db={},today,{days=30,limit=25}={}){
 const r=pinGapSummaryReport(db,today,{days}),byPair=new Map();
 const lim=Math.min(210,Math.max(1,Number(limit)>0?Math.floor(Number(limit)):25));
 for(const row of r.rows){
  const pins=[...row.missingPins].sort();
  for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){
   const key=pins[i]+"+"+pins[j];
   if(!byPair.has(key))byPair.set(key,{pins:[pins[i],pins[j]],starts:0,filed:0,owners:new Set(),states:new Set(),earliestInDays:null,worst:null});
   const p=byPair.get(key);p.starts++;if(row.noticeFiled)p.filed++;
   if(p.earliestInDays===null||row.inDays<p.earliestInDays)p.earliestInDays=row.inDays;
   if(typeof row.owner==="string"&&row.owner.trim())p.owners.add(row.owner.trim());
   if(typeof row.state==="string"&&row.state.trim())p.states.add(row.state.trim().toUpperCase());
   if(!p.worst||row.missingCount>p.worst.missingCount)
    p.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}}
 const all=[...byPair.values()].map(p=>({...p,owners:p.owners.size,states:p.states.size,
  shareOfFlaggedPct:r.flagged?Math.round(1000*p.starts/r.flagged)/10:0}));
 all.sort((a,b)=>b.filed-a.filed||b.starts-a.starts
  ||a.pins[0].localeCompare(b.pins[0])||a.pins[1].localeCompare(b.pins[1]));
 const pairs=all.slice(0,lim);
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,pairs,pairCount:all.length,limit:lim,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:pairs.length?`${all.length} co-missing pin pair(s) across ${r.flagged} flagged start(s) in next ${r.days}d — fix ${pairs[0].pins.join("+")} together first (together on ${pairs[0].starts}/${r.flagged} flagged start(s), ${pairs[0].filed} filed, earliest in ${pairs[0].earliestInDays}d).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no pair queue.`,
  note:"Read-only pair roll-up of the pin-gap summary; window is a hypothesis. Not legal advice. No customer evidence."};}

// Depth roll-up of the summary: by-pin/by-pair say which pins are missing,
// not how deep each start's gap is. A start missing 1 pin is a quick fix;
// one missing 15+ never went through intake. Histogram flagged starts by
// exact missing-pin count (deepest first): starts, filed count, share of
// flagged starts, distinct owners/states, earliest start, top pins and an
// example start per depth, plus quick-win (1 pin) and deep-gap (15+ pins,
// hypothesis threshold) totals. Read-only; nobody is contacted.
export function pinGapSummaryByDepth(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byDepth=new Map();
 for(const row of r.rows){
  const d=row.missingCount;
  if(!byDepth.has(d))byDepth.set(d,{missingCount:d,starts:0,filed:0,totalMissingPins:0,pins:{},owners:new Set(),states:new Set(),earliestInDays:null,example:null});
  const b=byDepth.get(d);b.starts++;if(row.noticeFiled)b.filed++;
  b.totalMissingPins+=d;
  if(b.earliestInDays===null||row.inDays<b.earliestInDays)b.earliestInDays=row.inDays;
  if(typeof row.owner==="string"&&row.owner.trim())b.owners.add(row.owner.trim());
  if(typeof row.state==="string"&&row.state.trim())b.states.add(row.state.trim().toUpperCase());
  for(const pin of row.missingPins)b.pins[pin]=(b.pins[pin]||0)+1;
  if(!b.example||(row.noticeFiled&&!b.example.noticeFiled)||(!!row.noticeFiled===!!b.example.noticeFiled&&row.inDays<b.example.inDays))
   b.example={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:d,noticeFiled:row.noticeFiled};}
 const depths=[...byDepth.values()].map(b=>({...b,owners:b.owners.size,states:b.states.size,
  shareOfFlaggedPct:r.flagged?Math.round(1000*b.starts/r.flagged)/10:0,
  topPins:Object.entries(b.pins).map(([pin,count])=>({pin,count}))
   .sort((a,b2)=>b2.count-a.count||a.pin.localeCompare(b2.pin)).slice(0,5)}));
 for(const b of depths)delete b.pins;
 depths.sort((a,b)=>b.missingCount-a.missingCount);
 const quickWins=r.rows.filter(row=>row.missingCount===1).length;
 const deepGaps=r.rows.filter(row=>row.missingCount>=15).length;
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,depths,quickWins,deepGaps,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:depths.length?`${r.flagged} flagged start(s) in next ${r.days}d span ${depths.length} gap depth(s) — deepest missing ${depths[0].missingCount}/${r.pinTypes} pins (${depths[0].starts} start(s), ${depths[0].filed} filed); ${quickWins} one-pin quick win(s), ${deepGaps} deep gap(s) missing 15+ pins.`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no depth queue.`,
  note:"Read-only depth roll-up of the pin-gap summary; deep-gap threshold and window are hypotheses. Not legal advice. No customer evidence."};}

// Concentration (Pareto) roll-up of the summary: by-depth shows the
// histogram, not how few starts hold most missing pins. Rank flagged
// starts deepest-first (filed, then soonest, as tiebreaks) and report
// the cumulative share of totalMissingPins after each start, plus how
// many starts it takes to reach 50% and 80% of all missing pins. If
// 3 of 40 starts hold 80%, fix those intakes, not the whole portfolio.
// Read-only; thresholds are hypotheses; nobody is contacted.
export function pinGapSummaryConcentration(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days});
 const ranked=[...r.rows].sort((a,b)=>b.missingCount-a.missingCount
  ||(b.noticeFiled-a.noticeFiled)||a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 let cum=0;
 const points=ranked.map((row,i)=>{cum+=row.missingCount;return {
  rank:i+1,id:row.id,name:row.name,state:row.state,owner:row.owner,
  startDate:row.startDate,inDays:row.inDays,noticeFiled:row.noticeFiled,
  missingCount:row.missingCount,cumulativePins:cum,
  cumulativeSharePct:r.totalMissingPins?Math.round(1000*cum/r.totalMissingPins)/10:0,
  shareOfFlaggedPct:r.flagged?Math.round(1000*(i+1)/r.flagged)/10:0};});
 const toReach=pct=>{const p=points.find(pt=>pt.cumulativeSharePct>=pct);
  return p?{starts:p.rank,shareOfFlaggedPct:p.shareOfFlaggedPct,cumulativeSharePct:p.cumulativeSharePct}:null;};
 const startsToHalf=toReach(50),startsTo80Pct=toReach(80);
 const topShare=n=>points.length?points[Math.min(n,points.length)-1].cumulativeSharePct:0;
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,points,
  startsToHalf,startsTo80Pct,top1SharePct:topShare(1),top5SharePct:topShare(5),
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:points.length?`${startsTo80Pct.starts} of ${r.flagged} flagged start(s) (${startsTo80Pct.shareOfFlaggedPct}%) hold ${startsTo80Pct.cumulativeSharePct}% of ${r.totalMissingPins} missing pin(s) in next ${r.days}d — fix those intakes first; deepest is ${points[0].name} missing ${points[0].missingCount}/${r.pinTypes}.`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no concentration queue.`,
  note:"Read-only concentration roll-up of the pin-gap summary; thresholds and window are hypotheses. Not legal advice. No customer evidence."};}

// Fix-queue view of the summary: every roll-up above aggregates, but the
// operator works one fix at a time — record pin X for start Y. Flatten
// flagged starts into individual fix tasks ranked filed-first, then
// soonest start, then most-systemic pin (missing on the most starts, so
// a template fix is queued before one-offs), flagging tasks whose single
// fix clears the start entirely (missingCount 1). Optional limit
// (default 50, max 1000); taskCount always reports the full queue.
// Read-only; ordering is a hypothesis; nobody is contacted.
export function pinGapSummaryFixQueue(db={},today,{days=30,limit=50}={}){
 const r=pinGapSummaryReport(db,today,{days});
 const lim=Math.min(1000,Math.max(1,Number(limit)>0?Math.floor(Number(limit)):50));
 const pinStarts=new Map(r.byPin.map(p=>[p.pin,p.flagged]));
 const all=[];
 for(const row of r.rows)for(const pin of row.missingPins)all.push({
  pin,id:row.id,name:row.name,state:row.state,owner:row.owner,
  startDate:row.startDate,inDays:row.inDays,noticeFiled:row.noticeFiled,
  missingCount:row.missingCount,pinMissingOnStarts:pinStarts.get(pin)||0,
  clearsStart:row.missingCount===1,
  action:`Record ${pin} pin for ${row.name}${row.noticeFiled?" (notice already filed)":""} — start ${row.startDate} (in ${row.inDays}d), ${row.missingCount} pin(s) missing on this start.`});
 all.sort((a,b)=>(b.noticeFiled-a.noticeFiled)||a.inDays-b.inDays
  ||b.pinMissingOnStarts-a.pinMissingOnStarts
  ||String(a.name).localeCompare(String(b.name))||a.pin.localeCompare(b.pin));
 const tasks=all.slice(0,lim).map((t,i)=>({rank:i+1,...t}));
 const filedTasks=all.filter(t=>t.noticeFiled).length;
 const quickWinTasks=all.filter(t=>t.clearsStart).length;
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,tasks,taskCount:all.length,
  limit:lim,filedTasks,quickWinTasks,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:tasks.length?`${all.length} pin fix(es) queued across ${r.flagged} flagged start(s) in next ${r.days}d (${filedTasks} on filed notices, ${quickWinTasks} single-fix clear(s)) — first: ${tasks[0].action}`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no fix queue.`,
  note:"Read-only fix queue of the pin-gap summary; ordering and window are hypotheses. Not legal advice. No customer evidence."};}

// Owner x state matrix of the summary: by-owner and by-state each hide
// the other axis — an owner clean in TX may hold every filed gap in OK,
// and a state queue does not say whose desk it lands on. One cell per
// (owner, state) pair: starts, filed count, total/avg missing pins,
// share of all missing pins, top-5 pins, earliest start and worst
// start. Unowned/stateless starts bucketed, never dropped; state
// normalized upper-case so " tx " merges with "TX". Filed cells first.
// Read-only; nobody is contacted.
export function pinGapSummaryByOwnerState(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byCell=new Map();
 for(const row of r.rows){
  const owner=typeof row.owner==="string"&&row.owner.trim()?row.owner.trim():"(unowned)";
  const state=typeof row.state==="string"&&row.state.trim()?row.state.trim().toUpperCase():"(no state)";
  const key=owner+"\u0000"+state;
  if(!byCell.has(key))byCell.set(key,{owner,state,starts:0,filed:0,totalMissingPins:0,pins:{},earliestInDays:null,worst:null});
  const c=byCell.get(key);c.starts++;if(row.noticeFiled)c.filed++;
  c.totalMissingPins+=row.missingCount;
  if(c.earliestInDays===null||row.inDays<c.earliestInDays)c.earliestInDays=row.inDays;
  for(const pin of row.missingPins)c.pins[pin]=(c.pins[pin]||0)+1;
  if(!c.worst||row.missingCount>c.worst.missingCount)
   c.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const cells=[...byCell.values()].map(c=>({...c,
  avgMissingPerStart:Math.round(10*c.totalMissingPins/c.starts)/10,
  shareOfMissingPct:r.totalMissingPins?Math.round(1000*c.totalMissingPins/r.totalMissingPins)/10:0,
  topPins:Object.entries(c.pins).map(([pin,count])=>({pin,count}))
   .sort((a,b)=>b.count-a.count||a.pin.localeCompare(b.pin)).slice(0,5)}));
 for(const c of cells)delete c.pins;
 cells.sort((a,b)=>b.filed-a.filed||b.totalMissingPins-a.totalMissingPins
  ||a.owner.localeCompare(b.owner)||a.state.localeCompare(b.state));
 const ownerCount=new Set(cells.map(c=>c.owner)).size;
 const stateCount=new Set(cells.map(c=>c.state)).size;
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,cells,cellCount:cells.length,
  ownerCount,stateCount,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:cells.length?`${r.totalMissingPins} missing pin(s) across ${cells.length} owner x state cell(s) (${ownerCount} owner(s), ${stateCount} state(s)) in next ${r.days}d — first ${cells[0].owner} in ${cells[0].state} (${cells[0].totalMissingPins} pin(s), ${cells[0].filed} filed, ${cells[0].shareOfMissingPct}% of all missing pins).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no owner-state queue.`,
  note:"Read-only owner x state matrix of the pin-gap summary; window is a hypothesis. Not legal advice. No customer evidence."};}

// State x week matrix of the summary: by-state says which jurisdiction,
// by-week says when, neither says which agency queue comes due in which
// week — the unit a multi-state operator actually staffs. One cell per
// (state, Monday-start week) pair: starts, filed count, total/avg
// missing pins, share of all missing pins, distinct owners, top-5 pins,
// earliest start and worst start. Stateless starts bucketed, never
// dropped; state normalized upper-case. Filed cells first, then
// earliest week. Read-only; nobody is contacted.
export function pinGapSummaryByStateWeek(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byCell=new Map();
 for(const row of r.rows){
  const state=typeof row.state==="string"&&row.state.trim()?row.state.trim().toUpperCase():"(no state)";
  const week=mondayOf(row.startDate)||"(no start date)";
  const key=state+"\u0000"+week;
  if(!byCell.has(key))byCell.set(key,{state,week,starts:0,filed:0,totalMissingPins:0,pins:{},owners:new Set(),earliestInDays:null,worst:null});
  const c=byCell.get(key);c.starts++;if(row.noticeFiled)c.filed++;
  c.totalMissingPins+=row.missingCount;
  if(typeof row.owner==="string"&&row.owner.trim())c.owners.add(row.owner.trim());
  if(c.earliestInDays===null||row.inDays<c.earliestInDays)c.earliestInDays=row.inDays;
  for(const pin of row.missingPins)c.pins[pin]=(c.pins[pin]||0)+1;
  if(!c.worst||row.missingCount>c.worst.missingCount)
   c.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const cells=[...byCell.values()].map(c=>({...c,owners:c.owners.size,
  avgMissingPerStart:Math.round(10*c.totalMissingPins/c.starts)/10,
  shareOfMissingPct:r.totalMissingPins?Math.round(1000*c.totalMissingPins/r.totalMissingPins)/10:0,
  topPins:Object.entries(c.pins).map(([pin,count])=>({pin,count}))
   .sort((a,b)=>b.count-a.count||a.pin.localeCompare(b.pin)).slice(0,5)}));
 for(const c of cells)delete c.pins;
 cells.sort((a,b)=>b.filed-a.filed||a.week.localeCompare(b.week)
  ||b.totalMissingPins-a.totalMissingPins||a.state.localeCompare(b.state));
 const stateCount=new Set(cells.map(c=>c.state)).size;
 const weekCount=new Set(cells.map(c=>c.week)).size;
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,cells,cellCount:cells.length,
  stateCount,weekCount,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:cells.length?`${r.totalMissingPins} missing pin(s) across ${cells.length} state x week cell(s) (${stateCount} state(s), ${weekCount} week(s)) in next ${r.days}d — first ${cells[0].state} week of ${cells[0].week} (${cells[0].totalMissingPins} pin(s), ${cells[0].filed} filed, ${cells[0].shareOfMissingPct}% of all missing pins).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no state-week queue.`,
  note:"Read-only state x week matrix of the pin-gap summary; window is a hypothesis. Not legal advice. No customer evidence."};}

// Owner x week matrix of the summary: by-owner says whose queue, by-week
// says when, neither says which owner's gaps come due in which week —
// the unit a manager actually staffs and chases. One cell per
// (owner, Monday-start week) pair: starts, filed count, total/avg
// missing pins, share of all missing pins, distinct states, top-5 pins,
// earliest start and worst start. Unowned starts bucketed, never
// dropped. Filed cells first, then earliest week. Read-only.
export function pinGapSummaryByOwnerWeek(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byCell=new Map();
 for(const row of r.rows){
  const owner=typeof row.owner==="string"&&row.owner.trim()?row.owner.trim():"(unowned)";
  const week=mondayOf(row.startDate)||"(no start date)";
  const key=owner+"\u0000"+week;
  if(!byCell.has(key))byCell.set(key,{owner,week,starts:0,filed:0,totalMissingPins:0,pins:{},states:new Set(),earliestInDays:null,worst:null});
  const c=byCell.get(key);c.starts++;if(row.noticeFiled)c.filed++;
  c.totalMissingPins+=row.missingCount;
  if(typeof row.state==="string"&&row.state.trim())c.states.add(row.state.trim().toUpperCase());
  if(c.earliestInDays===null||row.inDays<c.earliestInDays)c.earliestInDays=row.inDays;
  for(const pin of row.missingPins)c.pins[pin]=(c.pins[pin]||0)+1;
  if(!c.worst||row.missingCount>c.worst.missingCount)
   c.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const cells=[...byCell.values()].map(c=>({...c,states:c.states.size,
  avgMissingPerStart:Math.round(10*c.totalMissingPins/c.starts)/10,
  shareOfMissingPct:r.totalMissingPins?Math.round(1000*c.totalMissingPins/r.totalMissingPins)/10:0,
  topPins:Object.entries(c.pins).map(([pin,count])=>({pin,count}))
   .sort((a,b)=>b.count-a.count||a.pin.localeCompare(b.pin)).slice(0,5)}));
 for(const c of cells)delete c.pins;
 cells.sort((a,b)=>b.filed-a.filed||a.week.localeCompare(b.week)
  ||b.totalMissingPins-a.totalMissingPins||a.owner.localeCompare(b.owner));
 const ownerCount=new Set(cells.map(c=>c.owner)).size;
 const weekCount=new Set(cells.map(c=>c.week)).size;
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,cells,cellCount:cells.length,
  ownerCount,weekCount,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:cells.length?`${r.totalMissingPins} missing pin(s) across ${cells.length} owner x week cell(s) (${ownerCount} owner(s), ${weekCount} week(s)) in next ${r.days}d — first ${cells[0].owner} week of ${cells[0].week} (${cells[0].totalMissingPins} pin(s), ${cells[0].filed} filed, ${cells[0].shareOfMissingPct}% of all missing pins).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no owner-week queue.`,
  note:"Read-only owner x week matrix of the pin-gap summary; window is a hypothesis. Not legal advice. No customer evidence."};}

// Owner x urgency matrix of the summary: by-owner says whose queue,
// by-urgency says how soon, neither says which owner's gaps are already
// overdue vs merely due soon — the triage a manager runs first. One cell
// per (owner, urgency band) pair using the same bands as by-urgency:
// starts, filed count, total/avg missing pins, share of all missing
// pins, distinct states, top-5 pins, earliest start and worst start.
// Unowned starts bucketed, never dropped. Filed cells first, then band
// order (overdue first). Read-only; nobody is contacted.
export function pinGapSummaryByOwnerUrgency(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byCell=new Map();
 for(const row of r.rows){
  const owner=typeof row.owner==="string"&&row.owner.trim()?row.owner.trim():"(unowned)";
  const bucket=URGENCY_BANDS.find(([,f])=>f(row.inDays))?.[0]??"due-15d-plus";
  const key=owner+"\u0000"+bucket;
  if(!byCell.has(key))byCell.set(key,{owner,bucket,starts:0,filed:0,totalMissingPins:0,pins:{},states:new Set(),earliestInDays:null,worst:null});
  const c=byCell.get(key);c.starts++;if(row.noticeFiled)c.filed++;
  c.totalMissingPins+=row.missingCount;
  if(typeof row.state==="string"&&row.state.trim())c.states.add(row.state.trim().toUpperCase());
  if(c.earliestInDays===null||row.inDays<c.earliestInDays)c.earliestInDays=row.inDays;
  for(const pin of row.missingPins)c.pins[pin]=(c.pins[pin]||0)+1;
  if(!c.worst||row.missingCount>c.worst.missingCount)
   c.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const bandRank=Object.fromEntries(URGENCY_BANDS.map(([b],i)=>[b,i]));
 const cells=[...byCell.values()].map(c=>({...c,states:c.states.size,
  avgMissingPerStart:Math.round(10*c.totalMissingPins/c.starts)/10,
  shareOfMissingPct:r.totalMissingPins?Math.round(1000*c.totalMissingPins/r.totalMissingPins)/10:0,
  topPins:Object.entries(c.pins).map(([pin,count])=>({pin,count}))
   .sort((a,b)=>b.count-a.count||a.pin.localeCompare(b.pin)).slice(0,5)}));
 for(const c of cells)delete c.pins;
 cells.sort((a,b)=>b.filed-a.filed||bandRank[a.bucket]-bandRank[b.bucket]
  ||b.totalMissingPins-a.totalMissingPins||a.owner.localeCompare(b.owner));
 const ownerCount=new Set(cells.map(c=>c.owner)).size;
 const bucketCount=new Set(cells.map(c=>c.bucket)).size;
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,cells,cellCount:cells.length,
  ownerCount,bucketCount,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:cells.length?`${r.totalMissingPins} missing pin(s) across ${cells.length} owner x urgency cell(s) (${ownerCount} owner(s), ${bucketCount} band(s)) in next ${r.days}d — first ${cells[0].owner} ${cells[0].bucket} (${cells[0].totalMissingPins} pin(s), ${cells[0].filed} filed, ${cells[0].shareOfMissingPct}% of all missing pins).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no owner-urgency queue.`,
  note:"Read-only owner x urgency matrix of the pin-gap summary; bands and window are hypotheses. Not legal advice. No customer evidence."};}

// State x urgency matrix of the summary: by-state says which agency
// queue, by-urgency says how soon, by-owner-urgency says whose — none
// says which jurisdiction's gaps are already overdue vs merely due
// soon, the triage a multi-state operator runs per delegated agency.
// One cell per (state, urgency band) pair using the same bands as
// by-urgency: starts, filed count, total/avg missing pins, share of
// all missing pins, distinct owners, top-5 pins, earliest start and
// worst start. Stateless starts bucketed, never dropped; state
// normalized upper-case so " tx " merges with "TX". Filed cells
// first, then band order (overdue first). Read-only.
export function pinGapSummaryByStateUrgency(db={},today,{days=30}={}){
 const r=pinGapSummaryReport(db,today,{days}),byCell=new Map();
 for(const row of r.rows){
  const state=typeof row.state==="string"&&row.state.trim()?row.state.trim().toUpperCase():"(no state)";
  const bucket=URGENCY_BANDS.find(([,f])=>f(row.inDays))?.[0]??"due-15d-plus";
  const key=state+"\u0000"+bucket;
  if(!byCell.has(key))byCell.set(key,{state,bucket,starts:0,filed:0,totalMissingPins:0,pins:{},owners:new Set(),earliestInDays:null,worst:null});
  const c=byCell.get(key);c.starts++;if(row.noticeFiled)c.filed++;
  c.totalMissingPins+=row.missingCount;
  if(typeof row.owner==="string"&&row.owner.trim())c.owners.add(row.owner.trim());
  if(c.earliestInDays===null||row.inDays<c.earliestInDays)c.earliestInDays=row.inDays;
  for(const pin of row.missingPins)c.pins[pin]=(c.pins[pin]||0)+1;
  if(!c.worst||row.missingCount>c.worst.missingCount)
   c.worst={id:row.id,name:row.name,startDate:row.startDate,inDays:row.inDays,missingCount:row.missingCount,noticeFiled:row.noticeFiled};}
 const bandRank=Object.fromEntries(URGENCY_BANDS.map(([b],i)=>[b,i]));
 const cells=[...byCell.values()].map(c=>({...c,owners:c.owners.size,
  avgMissingPerStart:Math.round(10*c.totalMissingPins/c.starts)/10,
  shareOfMissingPct:r.totalMissingPins?Math.round(1000*c.totalMissingPins/r.totalMissingPins)/10:0,
  topPins:Object.entries(c.pins).map(([pin,count])=>({pin,count}))
   .sort((a,b)=>b.count-a.count||a.pin.localeCompare(b.pin)).slice(0,5)}));
 for(const c of cells)delete c.pins;
 cells.sort((a,b)=>b.filed-a.filed||bandRank[a.bucket]-bandRank[b.bucket]
  ||b.totalMissingPins-a.totalMissingPins||a.state.localeCompare(b.state));
 const stateCount=new Set(cells.map(c=>c.state)).size;
 const bucketCount=new Set(cells.map(c=>c.bucket)).size;
 return {asOf:today,days:r.days,pinTypes:r.pinTypes,cells,cellCount:cells.length,
  stateCount,bucketCount,
  flagged:r.flagged,filed:r.filed,totalMissingPins:r.totalMissingPins,
  verdict:cells.length?`${r.totalMissingPins} missing pin(s) across ${cells.length} state x urgency cell(s) (${stateCount} state(s), ${bucketCount} band(s)) in next ${r.days}d — first ${cells[0].state} ${cells[0].bucket} (${cells[0].totalMissingPins} pin(s), ${cells[0].filed} filed, ${cells[0].shareOfMissingPct}% of all missing pins).`
   :`Every start in next ${r.days}d records all ${r.pinTypes} pins; no state-urgency queue.`,
  note:"Read-only state x urgency matrix of the pin-gap summary; bands and window are hypotheses. Not legal advice. No customer evidence."};}
