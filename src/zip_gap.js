// ZIP gaps (schedule protection / incomplete notice address):
// address_gap flags a missing site address and state_mismatch checks the
// trailing state code, but nothing checks the address carries a usable
// ZIP. Notice forms ask for the full site address incl. ZIP; an address
// ending "..., Denver, CO" (no ZIP) or "..., CO 8020" (truncated) risks a
// deficient/incomplete filing or a crew dispatched to the wrong end of a
// city. Two kinds: "missing" (no trailing ZIP-like token) and "malformed"
// (trailing token looks like an attempted ZIP but is 4 or 6+ digits, or a
// broken ZIP+4). A trailing 1-3 digit token (unit/route number) counts as
// missing, not malformed. Read-only; window is a hypothesis. Nobody is
// contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

// Classify the trailing token of an address.
// -> {kind:"valid",zip} | {kind:"malformed",found} | {kind:"missing",found:null}
export function addressZip(address){
 const s=String(address||"").trim().replace(/\.$/,"");
 if(!s)return {kind:"missing",found:null};
 const valid=s.match(/\b(\d{5}(?:-\d{4})?)\s*$/);
 if(valid)return {kind:"valid",zip:valid[1]};
 const malformed=s.match(/\b(\d{5}-\d{1,3}|\d{5}-\d{5,}|\d{5}-|\d{4}|\d{6,})\s*$/);
 if(malformed)return {kind:"malformed",found:malformed[1]};
 return {kind:"missing",found:null};}

export function zipGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(!m.address||!String(m.address).trim())continue; // address_gap's seam
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const z=addressZip(m.address);
  if(z.kind==="valid")continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,address:m.address,kind:z.kind,found:z.found,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:z.kind==="malformed"
    ?`site address ends in "${z.found}", not a valid 5-digit ZIP (or ZIP+4) — likely a truncated/typo'd ZIP; correct it before filing so the notice address is complete`
    :`site address has no ZIP — add the 5-digit ZIP before filing so the notice address is complete and the crew lands in the right part of town`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||((b.kind==="malformed")-(a.kind==="malformed"))
  ||String(a.name).localeCompare(String(b.name)));
 const missing=rows.filter(r=>r.kind==="missing").length;
 const malformed=rows.filter(r=>r.kind==="malformed").length;
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,missing,malformed,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose site address has no valid ZIP (${missing} missing, ${malformed} malformed, ${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d with a site address carries a valid ZIP.`,
  note:"Read-only; window is a hypothesis. Valid = trailing 5 digits or ZIP+4; malformed = trailing 4/6+ digits or broken ZIP+4; a trailing 1-3 digit unit/route number counts as missing. Jobs with no address at all are address_gap's seam, not counted here. No customer evidence."};}
