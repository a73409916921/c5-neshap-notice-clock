// Unit gaps (schedule protection / findable site address): the address
// shape seams check street number/name, city, state, ZIP, PO Box and
// placeholders — but a unit designator with no unit number ("123 Elm St
// Suite, Dallas, TX" / "123 Elm St #") passes them all while leaving the
// crew/inspector unable to find the actual work area inside a multi-unit
// building. Kinds: "suiteNoNumber" (Suite/Ste/Unit/Apt/Floor/Room with no
// following designator) and "hashOnly" (trailing # with nothing after).
// Complete unit forms ("Ste 400", "#4B", "Suite A") clear. PO Box stays
// pobox_gap's seam; no-address stays address_gap's. Read-only; window is
// a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";
import {addressKind} from "./pobox_gap.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function unitKind(address){
 const s=String(address||"").trim();
 if(!s)return {kind:"complete",found:null}; // address_gap's seam
 if(addressKind(s).kind!=="physical")return {kind:"mailing",found:null};
 if(/#\s*(?:,|$)/.test(s))return {kind:"hashOnly",found:"#"};
 const m=s.match(/\b(suite|ste|unit|apt|apartment|floor|fl|room|rm)\b\.?\s*([^,]*)/i);
 if(m){
  const rest=(m[2]||"").trim();
  if(!rest||/^(?:[A-Z]{2}\b|\d{5}\b)/.test(rest))
   return {kind:"suiteNoNumber",found:m[1]};
  return {kind:"complete",found:`${m[1]} ${rest.split(/\s+/)[0]}`}; }
 return {kind:"complete",found:null};}

export function unitGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(!m.address||!String(m.address).trim())continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const k=unitKind(m.address);
  if(k.kind==="complete"||k.kind==="mailing")continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,address:m.address,kind:k.kind,found:k.found,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`site address "${m.address}" names a unit with no unit number — record which suite/unit so the crew and inspector find the work area`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const suiteNoNumber=rows.filter(r=>r.kind==="suiteNoNumber").length;
 const hashOnly=rows.filter(r=>r.kind==="hashOnly").length;
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,suiteNoNumber,hashOnly,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose site address names a unit with no unit number (${suiteNoNumber} suite/unit, ${hashOnly} hash only, ${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d with a unit designator records the unit number (or is a mailing address counted by pobox_gap).`,
  note:"Read-only; window is a hypothesis. Flagged = Suite/Ste/Unit/Apt/Floor/Room or # with no following designator. PO Box is pobox_gap's seam; no-address is address_gap's. No customer evidence."};}
