// Suffix gaps (schedule protection / findable site address): street-name
// gaps catch a missing street name; this catches a street name with no
// suffix type — "123 Elm, Dallas, TX" could be Elm St, Elm Ave or Elm
// Blvd, three different sites in the same city. Kinds: "noSuffix"
// (numbered street segment ending in a name, no St/Ave/Blvd/... and no
// unit designator) — confirm-me, since some addresses legitimately omit
// the suffix. Complete forms and unit forms clear. PO Box stays
// pobox_gap's seam; no-number stays street_number_gap's; no-address
// stays address_gap's. Read-only; window is a hypothesis. Nobody is
// contacted.
import {isRealDate} from "./data_quality.js";
import {addressKind} from "./pobox_gap.js";
import {streetNumberKind} from "./street_number_gap.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const SUFFIX=/\b(?:st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|ct|court|hwy|highway|pl|place|trl|trail|cir|circle|pkwy|parkway|ter|terrace|sq|square|aly|alley|fwy|freeway|expy|expressway|xing|crossing|row|walk|way|loop|pt|point|cv|cove|trl)\.?$/i;
const UNIT=/\b(?:suite|ste|unit|apt|apartment|floor|fl|room|rm|#)/i;

export function suffixKind(address){
 const s=String(address||"").trim();
 if(!s)return {kind:"complete",found:null};
 if(addressKind(s).kind!=="physical")return {kind:"mailing",found:null};
 if(streetNumberKind(s).kind!=="numbered")return {kind:"complete",found:null};
 const first=s.split(",")[0].trim();
 if(UNIT.test(first))return {kind:"complete",found:null};
 if(SUFFIX.test(first))return {kind:"complete",found:first.split(/\s+/).pop()};
 // Numbered segment with at least a name word after the number.
 if(/^\S+\s+\S+/.test(first))return {kind:"noSuffix",found:first};
 return {kind:"complete",found:null};}

export function suffixGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(!m.address||!String(m.address).trim())continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const k=suffixKind(m.address);
  if(k.kind!=="noSuffix")continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,address:m.address,kind:k.kind,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`site address "${m.address}" names a street with no suffix type (St/Ave/Blvd) — confirm which street; same name repeats across suffixes in one city`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,noSuffix:rows.length,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose site address names a street with no suffix type (${filed} already filed) — confirm-me, first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every numbered start in next ${win}d records a street suffix type or unit.`,
  note:"Read-only; window is a hypothesis; confirm-me heuristic — some addresses legitimately omit the suffix. PO Box is pobox_gap's seam; no-number is street_number_gap's; no-address is address_gap's. No customer evidence."};}
