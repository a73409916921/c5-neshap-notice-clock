// Placeholder gaps (schedule protection / real site address): the other
// address seams check shape — present, physical, numbered, city, state,
// ZIP — but a template address has perfect shape. "123 Main St,
// Anytown, TX 75201" or "TBD" copied from a bid template / CRM import
// passes every shape check while pointing at no real site, so a notice
// filed against it protects nothing. Kinds: "placeholderToken"
// (TBD/TBA/unknown/N/A/XXX/??/to-be-determined anywhere in the address)
// and "exampleLike" (123/1234 Main/Any/Example/Sample/Fake street, or
// Anytown). Example-like is a confirm-me heuristic: 123 Main St exists
// in real towns, so the warning asks to confirm, not assert. Empty
// stays address_gap's seam. Read-only; window is a hypothesis.
// Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const TOKEN=/\b(?:tbd|tba|unknown|n\/?a|x{3,}|\?{2,}|to be (?:determined|confirmed|announced|provided))\b/i;
const EXAMPLE=/^\s*(?:123|1234|000|111|999)\s+(?:main|any|example|sample|fake|placeholder)\b[^,]*\b(?:st|street|ave|avenue|rd|road|blvd|boulevard|ln|lane|dr|drive|ct|court)\b|\b(?:example|sample|fake|placeholder)\s+(?:st|street|ave|avenue|rd|road|blvd|boulevard|ln|lane|dr|drive)\b|\banytown\b/i;

// Classify a site address by whether it looks like a template placeholder.
// -> {kind:"real"} | {kind:"placeholderToken"|"exampleLike"}
//    | {kind:"none"} (address_gap's seam)
export function placeholderKind(address){
 const s=String(address||"").trim();
 if(!s)return {kind:"none"};
 if(TOKEN.test(s))return {kind:"placeholderToken"};
 if(EXAMPLE.test(s))return {kind:"exampleLike"};
 return {kind:"real"};}

export function placeholderGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(!m.address||!String(m.address).trim())continue; // address_gap's seam
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const k=placeholderKind(m.address);
  if(k.kind==="real"||k.kind==="none")continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,address:m.address,kind:k.kind,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:k.kind==="placeholderToken"
    ?`site address "${m.address}" is a placeholder (TBD/unknown-style token) — record the real site address before filing; a notice against a placeholder protects no site`
    :`site address "${m.address}" looks like a template example — confirm it is the real site or replace it before filing`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const placeholderToken=rows.filter(r=>r.kind==="placeholderToken").length;
 const exampleLike=rows.filter(r=>r.kind==="exampleLike").length;
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,placeholderToken,exampleLike,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose site address looks like a template placeholder (${placeholderToken} placeholder token, ${exampleLike} example-like, ${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d with a site address carries a real-looking address (no placeholder token or template example).`,
  note:"Read-only; window is a hypothesis. Flagged = recorded site address contains a TBD/unknown-style token or matches a template-example pattern (example-like is confirm-me: 123 Main St is real in some towns). No-address is address_gap's seam; shape defects are the other address seams'. No customer evidence."};}
