// Pack content-verification ledger (2026-12-28 reconcile): provenance is
// 57/57 primary-gov by HOST, but host tier is not content verification.
// This ledger reads the dated verification stamp each pack carries in its
// notes ("verified YYYY-MM-DD", written when a human/agent re-read the
// primary source and reconciled fee/deadline/delivery claims). Packs with
// no stamp have only the 2026-12-21/22 snapshot header behind them, so
// they head the re-verify queue. Claim guard: say "N/57 packs have dated
// content verification", never "57 primary-verified", until the queue
// clears. Read-only; stale threshold is a hypothesis. Not legal advice.
import {RULE_PACKS} from "./rules.js";
import {isRealDate} from "./data_quality.js";

const STAMP=/verified (\d{4}-\d{2}-\d{2})/i;
export function contentVerifiedAt(pack){
 const m=STAMP.exec(pack?.notes||"");
 return m&&isRealDate(m[1])?m[1]:null;}

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function packVerificationReport(today,{staleDays=90,packs=RULE_PACKS}={}){
 const rows=Object.values(packs||{}).map(p=>{
  const at=contentVerifiedAt(p);
  const ageDays=at&&isRealDate(today)?diff(today,at):null;
  return{code:p?.code||"??",name:p?.name||null,url:p?.url||null,contentVerifiedAt:at,
   ageDays,stale:ageDays!==null&&ageDays>staleDays};})
  .sort((a,b)=>(a.contentVerifiedAt===null?0:1)-(b.contentVerifiedAt===null?0:1)
   ||String(a.contentVerifiedAt||"").localeCompare(String(b.contentVerifiedAt||""))
   ||a.code.localeCompare(b.code));
 const dated=rows.filter(r=>r.contentVerifiedAt);
 const undated=rows.filter(r=>!r.contentVerifiedAt);
 const stale=dated.filter(r=>r.stale);
 const queue=[...undated,...stale];
 const pct=rows.length?Math.round(100*dated.length/rows.length):0;
 return{asOf:today,staleDays,packs:rows.length,
  dated:dated.length,undated:undated.length,stale:stale.length,
  datedPct:pct,oldest:dated.length?dated[0].contentVerifiedAt:null,
  newest:dated.length?dated[dated.length-1].contentVerifiedAt:null,
  queue,rows,
  verdict:queue.length
   ?`${dated.length}/${rows.length} packs (${pct}%) carry dated content verification; ${undated.length} have no stamp (snapshot header only) and ${stale.length} are stale >${staleDays}d — re-verify queue starts ${queue.slice(0,5).map(r=>r.code).join(", ")}. Do not claim all packs are primary-verified.`
   :`All ${rows.length} packs carry dated content verification within ${staleDays}d.`,
  note:"Read-only; stamp is the dated verification recorded in pack notes, not a live re-check. Pricing/WTP hypotheses only; no customer evidence. Not legal advice."};}

// CSV worklist for the re-verify queue (queue order: undated first, then
// stale oldest-first, then fresh dated). One row per pack so the operator
// can tick packs off in a spreadsheet as primary sources are re-read.
const csvCell=v=>{const t=v===null||v===undefined?"":String(v);
 return /[",\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t;};
export function packVerificationCsv(today,{staleDays=90,packs=RULE_PACKS}={}){
 const r=packVerificationReport(today,{staleDays,packs});
 const inQueue=new Set(r.queue.map(x=>x.code));
 const lines=["queue,code,name,contentVerifiedAt,ageDays,stale,url"];
 r.rows.forEach((x,i)=>lines.push([inQueue.has(x.code)?r.queue.findIndex(q=>q.code===x.code)+1:"",
  x.code,x.name,x.contentVerifiedAt,x.ageDays,x.stale?"yes":"",x.url].map(csvCell).join(",")));
 return lines.join("\n")+"\n";}
