// City gaps (schedule protection / findable site address): address_gap
// flags a missing site address, street_number_gap a missing house number,
// pobox_gap a mailing address, state/ZIP checks the tail — but nothing
// checks the address names a city. "123 Elm St, TX 75201" jumps from
// street to state; the same street name exists in dozens of Texas towns,
// so the notice does not pinpoint the site and a crew/inspector cannot
// route to it. Kinds: "noCity" (street segment then state/ZIP segment,
// no city segment between) and "streetOnly" (single segment, no
// city/state tail at all). PO Box/general-delivery stays pobox_gap's
// seam; no-address stays address_gap's. Read-only; window is a
// hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";
import {addressKind} from "./pobox_gap.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const STATE_TAIL=/^(?:[A-Z]{2})(?:\s+\d{5}(?:-\d{4})?)?$/i;
const ZIP_ONLY=/^\d{5}(?:-\d{4})?$/;

// Classify a site address by whether it names a city.
// -> {kind:"hasCity",city} | {kind:"noCity"|"streetOnly",city:null}
//    | {kind:"mailing",city:null} (pobox_gap's seam)
export function cityKind(address){
 const s=String(address||"").trim();
 if(!s)return {kind:"hasCity",city:null}; // address_gap's seam
 if(addressKind(s).kind!=="physical")return {kind:"mailing",city:null};
 const parts=s.split(",").map(p=>p.trim()).filter(Boolean);
 if(parts.length<2)return {kind:"streetOnly",city:null};
 const tail=parts[parts.length-1];
 // "..., Dallas, TX 75201" / "..., Dallas TX" style with city before tail.
 if(STATE_TAIL.test(tail)||ZIP_ONLY.test(tail)){
  if(parts.length>=3)return {kind:"hasCity",city:parts[parts.length-2]};
  return {kind:"noCity",city:null};}
 // No state/ZIP tail: last segment is taken as the city if it is not a
 // street segment (state_gap/zip_gap own the missing-tail seams).
 if(/\b(?:st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|ct|court|hwy|highway|pl|place|trl|trail|cir|circle)\.?$/i.test(tail))
  return {kind:"streetOnly",city:null};
 return {kind:"hasCity",city:tail};}

export function cityGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(!m.address||!String(m.address).trim())continue; // address_gap's seam
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const k=cityKind(m.address);
  if(k.kind==="hasCity"||k.kind==="mailing")continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,address:m.address,kind:k.kind,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`site address "${m.address}" names no city — record the city so the notice pinpoints the site; the same street name repeats across towns`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const noCity=rows.filter(r=>r.kind==="noCity").length;
 const streetOnly=rows.filter(r=>r.kind==="streetOnly").length;
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,noCity,streetOnly,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose site address names no city (${noCity} street-to-state, ${streetOnly} street only, ${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d with a site address names a city (or is a mailing address counted by pobox_gap).`,
  note:"Read-only; window is a hypothesis. Flagged = recorded site address has no city segment between street and state/ZIP tail, or is a street segment alone. PO Box/general-delivery is pobox_gap's seam; no-address is address_gap's; missing state/ZIP tail is state_gap/zip_gap's. No customer evidence."};}
