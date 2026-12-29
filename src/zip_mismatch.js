// ZIP mismatches (schedule protection / wrong-site removal): state_mismatch
// checks the trailing state CODE agrees with meta.state, but nothing checks
// the ZIP. "Seattle, WA 78701" passes state_mismatch while the ZIP is Texas
// — a copy-pasted address tail, so the filed notice may name the wrong site
// even though the state looks right. USPS assigns ZIPs by first-digit
// region and every state sits in exactly one region (sole exception: TX,
// whose El Paso 885xx sits in region 8 alongside its 75-79 region-7 block),
// so a region-digit disagreement is a gross-error detector with no
// sectional-center table to get wrong. Missing/malformed ZIPs are zip_gap's
// seam, not this one. Read-only; window is a hypothesis.
import {isRealDate} from "./data_quality.js";
import {STATE_NAMES} from "./state_mismatch.js";

// USPS first-digit ZIP region per state (+DC). TX spans 7 and 8 (885xx).
export const ZIP_REGION={
 CT:"0",MA:"0",ME:"0",NH:"0",NJ:"0",RI:"0",VT:"0",
 DE:"1",NY:"1",PA:"1",
 DC:"2",MD:"2",NC:"2",SC:"2",VA:"2",WV:"2",
 AL:"3",FL:"3",GA:"3",MS:"3",TN:"3",
 IN:"4",KY:"4",MI:"4",OH:"4",
 IA:"5",MN:"5",MT:"5",ND:"5",SD:"5",WI:"5",
 IL:"6",KS:"6",MO:"6",NE:"6",
 AR:"7",LA:"7",OK:"7",TX:"78",
 AZ:"8",CO:"8",ID:"8",NM:"8",NV:"8",UT:"8",WY:"8",
 AK:"9",CA:"9",HI:"9",OR:"9",WA:"9"};
const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

// Trailing ", XX <zip-ish token>" -> {state, zip} or null. The token must
// start with a digit so a bare ", WA" (no ZIP) is not a malformed ZIP.
export function addressZip(address){
 const m=String(address||"").trim()
  .match(/,\s*([A-Za-z]{2})\s+(\d[\d-]*)\s*$/);
 if(!m)return null;
 const state=m[1].toUpperCase();
 return STATE_NAMES[state]?{state,zip:m[2]}:null;}

export function zipMismatchReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{},state=String(m.state||"").toUpperCase();
  if(!ZIP_REGION[state]||!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const tail=addressZip(m.address);
  if(!tail)continue;
  if(!/^\d{5}(-\d{4})?$/.test(tail.zip)||tail.zip.startsWith("00000"))continue;
  const issues=[];
  if(!ZIP_REGION[state].includes(tail.zip[0]))
   issues.push({kind:"zip-region",recorded:state,zip:tail.zip,
    region:tail.zip[0],expectedRegion:ZIP_REGION[state],address:m.address});
  if(!issues.length)continue;
  rows.push({id:e.id,name:e.name,state,startDate:m.startDate,inDays,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),issues,
   regionMismatch:true,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${issues.map(i=>`site ZIP ${i.zip} is in USPS region ${i.region}, but ${i.recorded} ZIPs start with ${[...i.expectedRegion].join(" or ")} — the address tail was likely copy-pasted from another job; correct the ZIP or the address before filing`).join("; ")}.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||(b.regionMismatch-a.regionMismatch)
  ||String(a.name).localeCompare(String(b.name)));
 return {asOf:today,days:win,rows,flagged:rows.length,region:rows.length,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose site ZIP is outside the recorded state's USPS region — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`No start in next ${win}d has a site ZIP outside its recorded state's USPS region.`,
  note:"Read-only; window is a hypothesis. Region check is first-digit only (TX allows 7 or 8 for El Paso 885xx): it catches gross copy-paste, not a neighbouring-state ZIP in the same region. No customer evidence."};}
