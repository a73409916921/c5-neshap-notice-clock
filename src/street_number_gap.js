// Street-number gaps (schedule protection / findable site address):
// address_gap flags a missing site address, pobox_gap flags a mailing
// address, and state/ZIP checks verify the tail — but nothing checks the
// address actually pinpoints a building. "Elm Street, Dallas, TX 75201"
// or "Elm St & 5th Ave, Dallas, TX" names a street or a corner, not the
// site; an inspector or crew cannot find the work, and a notice naming it
// risks a deficient site description. Two kinds: "noNumber" (address
// does not lead with a house/street number) and "intersection" (corner /
// cross-street description). PO Box / general-delivery addresses stay
// pobox_gap's seam and are not double-counted. Read-only; window is a
// hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";
import {addressKind} from "./pobox_gap.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

// Classify a site address by whether it leads with a street number.
// -> {kind:"numbered",found} | {kind:"noNumber"|"intersection",found:null}
//    | {kind:"mailing",found} (pobox_gap's seam)
export function streetNumberKind(address){
 const s=String(address||"").trim();
 if(!s)return {kind:"numbered",found:null}; // address_gap's seam
 const mail=addressKind(s);
 if(mail.kind!=="physical")return {kind:"mailing",found:mail.found};
 // Leading house number: 123, 123A, 123-125, 123 1/2, N123 / W1234 style.
 const num=s.match(/^(?:[nsew]\s*)?\d+(?:\s*[-/]\s*\d+)?[a-z]?\b/i);
 if(num)return {kind:"numbered",found:num[0]};
 if(/\b(?:corner of|intersection of)\b/i.test(s)||/\s&\s/.test(s)
  ||/\band\b[^,]*\b(?:st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|ct|court|hwy|highway)\b/i.test(s))
  return {kind:"intersection",found:null};
 return {kind:"noNumber",found:null};}

export function streetNumberGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(!m.address||!String(m.address).trim())continue; // address_gap's seam
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const k=streetNumberKind(m.address);
  if(k.kind==="numbered"||k.kind==="mailing")continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,address:m.address,kind:k.kind,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`site address "${m.address}" ${k.kind==="intersection"?"names a corner/intersection, not the building":"carries no street number"} — record the house number so the notice pinpoints the site and an inspector/crew can find the work`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const noNumber=rows.filter(r=>r.kind==="noNumber").length;
 const intersection=rows.filter(r=>r.kind==="intersection").length;
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,noNumber,intersection,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose site address carries no street number (${noNumber} no number, ${intersection} intersection/corner, ${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d with a site address leads with a street number (or is a mailing address counted by pobox_gap).`,
  note:"Read-only; window is a hypothesis. Flagged = recorded site address does not lead with a house/street number (123, 123A, 123-125, N123) and is not a PO Box/general-delivery mailing address (pobox_gap's seam). No-address jobs are address_gap's seam, not counted here. No customer evidence."};}
