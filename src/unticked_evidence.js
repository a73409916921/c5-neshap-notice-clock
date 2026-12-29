// Unticked evidence (schedule protection / false-blocker removal): the
// inverse of evidence_gap. That report flags a checklist tick with no
// supporting record; this one flags a supporting record with no tick —
// survey/quantities/workplan/disposal records attached (or a notice/
// filing record with no noticeDate) while the matching checklist item
// stays unticked, so readiness keeps the job blocked/at-risk and the
// crew may redo work already done. A mention is only a candidate:
// verify the record really covers the item, then tick it (and record
// the noticeDate for a filed notice) — never tick on a vague mention.
// Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const ITEMS=[
 ["survey",/survey|inspection report|consultant/i],
 ["notice",/notice|filing|filed|confirmation/i],
 ["quantities",/quantit|sq\.?\s*ft|square|linear|cu\.?\s*ft|cubic/i],
 ["workplan",/work.?plan|work.?practice|containment|negative air|wet method/i],
 ["disposal",/disposal|manifest|landfill|waste/i]];

export function untickedEvidenceReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=Math.round((Date.parse(m.startDate+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3);
  if(inDays>win)continue;
  const records=Array.isArray(e.records)?e.records:[];
  const unticked=[],evidence={};
  for(const [key,re] of ITEMS){
   if(e.checklist?.[key])continue;
   if(key==="notice"&&isRealDate(m.noticeDate))continue;
   const hit=records.find(r=>re.test(`${r?.title||""} ${r?.note||""}`));
   if(hit){unticked.push(key);evidence[key]=hit.title||hit.note||"record";}}
  if(!unticked.length)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,unticked,evidence,
   recordCount:records.length,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`Record(s) mention ${unticked.join(" + ")} but the checklist item is unticked — verify the record covers it, then tick it${unticked.includes("notice")?" and record the noticeDate":""} so readiness stops blocking on work already evidenced.`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||(b.unticked.length-a.unticked.length)
  ||String(a.name).localeCompare(String(b.name)));
 const counts={};for(const [key] of ITEMS)counts[key]=rows.filter(r=>r.unticked.includes(key)).length;
 const parts=ITEMS.map(([k])=>[counts[k],k]).filter(([n])=>n).map(([n,k])=>`${n} ${k}`).join(", ");
 return {asOf:today,days:win,rows,flagged:rows.length,...counts,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with evidence record(s) but unticked checklist item(s) (${parts}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d with an evidence record has the matching checklist item ticked.`,
  note:"Read-only; window is a hypothesis. A record mention is a candidate, not proof — verify it covers the item before ticking; a notice record may be a draft, so confirm filing and record the noticeDate. No customer evidence."};}
