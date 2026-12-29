// Pack freshness audit (compliance OS / data-maintenance moat): the deep
// research report calls the maintained form/fee/deadline database the
// moat and its upkeep "data maintenance, forever". This audits the rule
// packs themselves: snapshot age vs a re-verify threshold, and per-pack
// completeness (citation, source URL, agency, fee note) — the fields a
// human-confirm step relies on. Read-only; thresholds are hypotheses.
// Not legal advice. Nobody is contacted.
import {RULE_PACKS} from "./rules.js";
import {isRealDate} from "./data_quality.js";

export const PACK_SNAPSHOT_DATE="2026-12-22"; // rules.js header: checked 2026-12-21, expanded 2026-12-22
const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const REQUIRED=["citation","url","agency","feeNote","name"];

export function packFreshnessReport(today,{staleDays=90,packs=RULE_PACKS,snapshotDate=PACK_SNAPSHOT_DATE}={}){
 const age=isRealDate(snapshotDate)&&isRealDate(today)?diff(today,snapshotDate):null;
 const rows=Object.values(packs||{}).map(p=>{
  const missing=REQUIRED.filter(f=>!p?.[f]||!String(p[f]).trim());
  return {code:p?.code||"??",name:p?.name||null,missing,
   complete:missing.length===0};})
  .sort((a,b)=>b.missing.length-a.missing.length||a.code.localeCompare(b.code));
 const incomplete=rows.filter(r=>!r.complete);
 const stale=age!==null&&age>staleDays;
 return {asOf:today,snapshotDate,snapshotAgeDays:age,staleDays,stale,
  packs:rows.length,complete:rows.length-incomplete.length,
  incomplete:incomplete.length,rows:incomplete,
  verdict:stale||incomplete.length
   ?`Rule-pack database needs maintenance: snapshot ${snapshotDate} is ${age}d old${stale?` (stale >${staleDays}d — re-verify form/fee/deadline data)`:""}; ${incomplete.length}/${rows.length} pack(s) missing citation/url/agency/fee-note fields${incomplete.length?`, first ${incomplete[0].code} missing ${incomplete[0].missing.join(", ")}`:""}.`
   :`All ${rows.length} rule packs carry citation, source URL, agency and fee note; snapshot ${snapshotDate} is ${age}d old (re-verify by ${staleDays}d).`,
  note:"Read-only; stale threshold is a hypothesis. Snapshot date is the rules.js header date, not per-pack verification. Not legal advice. No customer evidence."};}
