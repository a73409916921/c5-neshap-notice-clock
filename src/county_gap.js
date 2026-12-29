// County gaps (wrong-jurisdiction filing): city_gap checks the address
// names a city and state_mismatch checks the state code, but nothing
// records the county. Many state notification forms ask for the county
// outright, and in delegated states (e.g. AZ "county programs differ —
// check county first", WA local clean-air agencies, CO county health
// departments) the county decides WHICH agency the notice goes to and
// sometimes which form/fee applies. A start with no county on record
// can be filed to the wrong agency and read as timely while the
// correct agency never got it. Kinds: "missing" (no meta.county),
// "placeholder" (TBD/unknown/N/A), "malformed" (digits, or just the
// word "County"). Read-only; window is a hypothesis. Nobody is
// contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const PLACEHOLDER=/^(tbd|tba|unknown|n\/?a|none|pending|\?+|-+)$/i;

// Classify a recorded county value. A trailing "County"/"Parish"/
// "Borough" suffix is normal form-filling, not an error, and is
// stripped for the normalized name.
// -> {kind:"valid",county} | {kind:"placeholder",found} |
//    {kind:"malformed",found} | {kind:"missing",found:null}
export function countyName(value){
 const s=String(value??"").trim().replace(/\s+/g," ");
 if(!s)return {kind:"missing",found:null};
 if(PLACEHOLDER.test(s))return {kind:"placeholder",found:s};
 const bare=s.replace(/\s+(county|parish|borough|municipality)$/i,"").trim();
 if(!bare||/^(county|parish|borough|municipality)$/i.test(bare)||/\d/.test(bare)||!/^[A-Za-z][A-Za-z .'-]*$/.test(bare))
  return {kind:"malformed",found:s};
 return {kind:"valid",county:bare};}

export function countyGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const c=countyName(m.county);
  if(c.kind==="valid")continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,kind:c.kind,found:c.found,address:m.address||null,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:c.kind==="missing"
    ?`no county on record — add it before filing; in delegated states the county decides which agency/local program the notice goes to, and a notice sent to the wrong agency may not count as timely`
    :c.kind==="placeholder"
    ?`county is recorded as "${c.found}" — replace the placeholder with the site's real county before filing so the notice reaches the right agency`
    :`recorded county "${c.found}" does not look like a county name — correct it before filing so the notice reaches the right agency`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||((b.noticeFiled)-(a.noticeFiled))
  ||String(a.name).localeCompare(String(b.name)));
 const count=k=>rows.filter(r=>r.kind===k).length;
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,
  missing:count("missing"),placeholder:count("placeholder"),
  malformed:count("malformed"),filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d without a usable county on record (${count("missing")} missing, ${count("placeholder")} placeholder, ${count("malformed")} malformed, ${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d carries a county on record.`,
  note:"Read-only; window is a hypothesis. Field read: meta.county (trailing County/Parish/Borough suffix accepted and stripped). City/state shape checks are city_gap/state_mismatch's seams; this only checks a usable county is recorded, not that it is the correct county for the address. No customer evidence."};}
