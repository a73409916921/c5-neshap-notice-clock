// Record-quantity mismatches (schedule protection / false-protection
// removal): evidence_gap checks a quantities record exists and
// quantity_gap checks meta.sqft/linearFt are recorded, but nothing checks
// they AGREE. A survey record stating "620 sq ft" while meta.sqft=420
// means thresholds/fees/revision math run on stale numbers — and a filed
// notice understating the surveyed quantity by >=20% is revision-scale
// (40 CFR 61.145 quantity-change trigger; verify per jurisdiction).
// Parses explicit "<n> sq ft / square feet", "<n> linear ft / lin ft",
// "<n> cu ft / cubic feet" mentions in record title/note and compares to
// meta.sqft/linearFt/cuft. Exact match clears; a record quantity with no
// meta value (0/missing) is "unrecorded". Read-only; window is a
// hypothesis. Nobody is contacted. Not legal advice.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const UNITS=[
 {field:"sqft",label:"sq ft",re:/([\d][\d,]*(?:\.\d+)?)\s*(?:sq\.?\s*ft|square\s+feet|square\s+foot)\b/gi},
 {field:"linearFt",label:"linear ft",re:/([\d][\d,]*(?:\.\d+)?)\s*(?:linear\s*(?:ft|feet|foot)|lin\.?\s*ft)\b/gi},
 {field:"cuft",label:"cu ft",re:/([\d][\d,]*(?:\.\d+)?)\s*(?:cu\.?\s*ft|cubic\s+feet|cubic\s+foot)\b/gi}];

export function recordQuantityMismatchReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const issues=[],seen=new Set();
  for(const r of Array.isArray(e.records)?e.records:[]){
   const text=`${r?.title||""} ${r?.note||""}`,title=r?.title||r?.note||"record";
   for(const u of UNITS){
    u.re.lastIndex=0;
    for(const match of text.matchAll(u.re)){
     const recordQty=Number(match[1].replace(/,/g,""));
     if(!(recordQty>0))continue;
     const metaQty=Number(m[u.field])>0?Number(m[u.field]):0;
     if(recordQty===metaQty)continue;
     const key=`${u.field}|${recordQty}|${title}`;
     if(seen.has(key))continue;seen.add(key);
     const pct=metaQty?Math.round(Math.abs(recordQty-metaQty)/metaQty*100):null;
     issues.push({kind:metaQty?"quantity-mismatch":"quantity-unrecorded",
      field:u.field,label:u.label,title,recordQty,metaQty,pct,
      revisionScale:metaQty?Math.abs(recordQty-metaQty)/metaQty>=0.2:true});}}}
  if(!issues.length)continue;
  issues.sort((a,b)=>(b.pct??Infinity)-(a.pct??Infinity));
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,noticeFiled:!!m.noticeDate,
   issues,fields:[...new Set(issues.map(i=>i.field))],
   revisionScale:issues.some(i=>i.revisionScale),
   maxPct:issues[0].pct,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${issues.map(i=>i.kind==="quantity-unrecorded"
     ?`record "${i.title}" states ${i.recordQty} ${i.label} but meta.${i.field} is not recorded — threshold/fee checks run without it`
     :`record "${i.title}" states ${i.recordQty} ${i.label} vs recorded ${i.metaQty} ${i.label} (${i.pct}% off${i.revisionScale?", revision-scale >=20%":""}) — correct the quantity${m.noticeDate?" or plan a revised notice":""} before relying on threshold/fee math`).join("; ")}.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||((b.maxPct??Infinity)-(a.maxPct??Infinity))
  ||String(a.name).localeCompare(String(b.name)));
 const count=f=>rows.filter(r=>r.fields.includes(f)).length;
 const sqft=count("sqft"),linearFt=count("linearFt"),cuft=count("cuft");
 const revisionScale=rows.filter(r=>r.revisionScale).length;
 const parts=[[sqft,"sq ft"],[linearFt,"linear ft"],[cuft,"cu ft"]]
  .filter(([n])=>n).map(([n,k])=>`${n} ${k}`).join(", ");
 return {asOf:today,days:win,rows,flagged:rows.length,sqft,linearFt,cuft,
  revisionScale,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose record-stated quantities disagree with recorded quantities (${parts}; ${revisionScale} revision-scale >=20%) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`No start in next ${win}d has a record-stated quantity disagreeing with its recorded quantity.`,
  note:"Read-only; window is a hypothesis. Only explicit '<n> sq ft / linear ft / cu ft' mentions in record title/note are parsed — a partial-area record can legitimately differ from the project total; verify before revising. Revision-scale uses the federal >=20% quantity-change trigger (40 CFR 61.145); verify per jurisdiction. No customer evidence."};}
