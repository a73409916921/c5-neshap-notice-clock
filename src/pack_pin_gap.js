// Pack-pin gaps (deep-research moat: maintained rule database + filing
// history): pack freshness audits the packs themselves; this audits
// whether each upcoming start pins which pack snapshot its deadline/fee
// was computed from — meta.packSnapshotDate missing, or older than the
// current snapshot (computed under stale rules), filed first. Without
// the pin, a later rule change makes the filing unexplainable.
// Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";
import {PACK_SNAPSHOT_DATE} from "./pack_freshness.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function packPinGapReport(db={},today,{days=30,snapshotDate=PACK_SNAPSHOT_DATE}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const pin=m.packSnapshotDate;
  let kind=null;
  if(!isRealDate(pin))kind="unpinned";
  else if(pin<snapshotDate)kind="stalePin";
  if(!kind)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,kind,pin:isRealDate(pin)?pin:null,currentSnapshot:snapshotDate,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:kind==="unpinned"
    ?"no rule-pack snapshot pinned — deadline/fee cannot be traced to the rules it was computed from"
    :`pinned to pack snapshot ${pin}, older than current ${snapshotDate} — recompute under current rules or record why not`});}
 rows.sort((a,b)=>(b.noticeFiled-a.noticeFiled)||a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const filed=rows.filter(r=>r.noticeFiled).length;
 const unpinned=rows.filter(r=>r.kind==="unpinned").length;
 return {asOf:today,days:win,currentSnapshot:snapshotDate,rows,
  flagged:rows.length,unpinned,stalePin:rows.length-unpinned,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d without a current rule-pack pin (${unpinned} unpinned, ${rows.length-unpinned} stale; ${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d pins the current rule-pack snapshot (${snapshotDate}).`,
  note:"Read-only; window is a hypothesis. Pack completeness/age is pack_freshness's seam. No customer evidence."};}
