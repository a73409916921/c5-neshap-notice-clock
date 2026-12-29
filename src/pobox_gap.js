// PO-Box site addresses (schedule protection / non-physical notice address):
// address_gap flags a missing site address, state_mismatch/zip checks verify
// its tail, but nothing checks the address is a physical location at all.
// A notice names where the work happens; "P.O. Box 412, Denver, CO 80201"
// is a mailing address — an inspector or crew sent there finds a mailbox,
// and a filing naming it as the site risks a deficient notice. Two kinds:
// "poBox" (P.O. Box / PO Box / Post Office Box / PMB) and "generalDelivery"
// (General Delivery / Gen Del). A street address that merely also carries
// a PO Box line still flags: the recorded site address should lead with
// the physical location. Read-only; window is a hypothesis. Nobody is
// contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

// Classify a site address as mailing-only or physical.
// -> {kind:"poBox"|"generalDelivery",found} | {kind:"physical",found:null}
export function addressKind(address){
 const s=String(address||"").trim();
 if(!s)return {kind:"physical",found:null}; // address_gap's seam
 const po=s.match(/\b(?:p\.?\s?o\.?\s+box|post\s+office\s+box|pmb)\s*#?\s*\d+/i);
 if(po)return {kind:"poBox",found:po[0]};
 const gd=s.match(/\b(?:general\s+delivery|gen\.?\s+del\.?)\b/i);
 if(gd)return {kind:"generalDelivery",found:gd[0]};
 return {kind:"physical",found:null};}

export function poboxGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(!m.address||!String(m.address).trim())continue; // address_gap's seam
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const k=addressKind(m.address);
  if(k.kind==="physical")continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,address:m.address,kind:k.kind,found:k.found,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`site address is "${k.found}" — a mailing address, not the physical work location; record the street address before filing so the notice names where the work happens and an inspector/crew can find the site`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const poBox=rows.filter(r=>r.kind==="poBox").length;
 const generalDelivery=rows.filter(r=>r.kind==="generalDelivery").length;
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,poBox,generalDelivery,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose site address is a mailing address, not a physical location (${poBox} PO Box/PMB, ${generalDelivery} general delivery, ${filed} already filed) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d with a site address names a physical location (no PO Box / general delivery).`,
  note:"Read-only; window is a hypothesis. Mailing-only = P.O. Box / PO Box / Post Office Box / PMB <n> or General Delivery anywhere in the recorded site address, even alongside a street line. Jobs with no address at all are address_gap's seam, not counted here. No customer evidence."};}
