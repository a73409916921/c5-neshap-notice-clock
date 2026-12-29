// Pack provenance audit (2026-12-28 reconcile): "57 sourced packs" is the
// wedge vs Fieldproxy, but sourced != primary-sourced. Classifies each
// pack's source URL host: primary-gov (.gov / state .us), law-text
// (Cornell LII / FindLaw / public.law — statute text, not the agency),
// secondary (anything else), missing/invalid. The upgrade queue is the
// non-primary packs, weakest first, so re-verification effort goes where
// a prospect/regulator would push back first. Read-only; classification
// is by host only and does not verify the page content. Not legal advice.
import {RULE_PACKS} from "./rules.js";

const LAW_TEXT=[/(^|\.)law\.cornell\.edu$/,/findlaw\.com$/,/public\.law$/];
export function classifySource(url){
 let host;
 try{host=new URL(url).hostname.toLowerCase();}catch{return{host:null,tier:"missing"};}
 if(host.endsWith(".gov")||/\.state\.[a-z]{2}\.us$/.test(host)||host.endsWith(".state.us"))
  return{host,tier:"primary-gov"};
 if(LAW_TEXT.some(re=>re.test(host)))return{host,tier:"law-text"};
 return{host,tier:"secondary"};}

const RANK={missing:0,secondary:1,"law-text":2,"primary-gov":3};
export function packProvenanceReport({packs=RULE_PACKS}={}){
 const rows=Object.values(packs||{}).map(p=>{
  const{host,tier}=classifySource(p?.url);
  return{code:p?.code||"??",name:p?.name||null,host,tier,url:p?.url||null};})
  .sort((a,b)=>RANK[a.tier]-RANK[b.tier]||a.code.localeCompare(b.code));
 const counts={"primary-gov":0,"law-text":0,secondary:0,missing:0};
 for(const r of rows)counts[r.tier]++;
 const upgradeQueue=rows.filter(r=>r.tier!=="primary-gov");
 const pct=rows.length?Math.round(100*counts["primary-gov"]/rows.length):0;
 return{packs:rows.length,counts,primaryPct:pct,
  upgradeQueue,
  verdict:upgradeQueue.length
   ?`${counts["primary-gov"]}/${rows.length} packs (${pct}%) cite a primary government source; ${counts["law-text"]} cite law-text republications and ${counts.secondary+counts.missing} cite secondary/missing sources — upgrade queue starts ${upgradeQueue.slice(0,5).map(r=>r.code).join(", ")}. Do not claim all 57 packs are primary-verified.`
   :`All ${rows.length} packs cite a primary government source (host tier only; page content not re-verified for every pack — do not claim all packs are primary-verified).`,
  note:"Read-only; tier is by source host only, page content not re-verified this run. Pricing/WTP hypotheses only; no customer evidence. Not legal advice."};}
