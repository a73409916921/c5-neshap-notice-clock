// Undated evidence (schedule protection / inspection readiness): evidence_gap
// flags a claimed item with NO supporting record, and the record-date checks
// flag a DATED record that disagrees — but a supporting record with no real
// date slips both: it clears evidence_gap while proving nothing about WHEN
// the survey/notice/quantities/workplan/disposal happened, so order and
// lead-time claims rest on an undatable attachment. This report names
// upcoming/overdue starts where a claimed item's mentioning records exist
// but every one is undated (missing or invalid date); any one dated
// mentioning record clears that item. Same five claims/mentions as
// evidence_gap. Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const CLAIMS=[
 ["survey",/survey|inspection report|consultant/i,e=>!!e.checklist?.survey],
 ["notice",/notice|filing|filed|confirmation/i,e=>isRealDate(e.meta?.noticeDate)],
 ["quantities",/quantit|sq\.?\s*ft|square|linear|cu\.?\s*ft|cubic/i,e=>!!e.checklist?.quantities],
 ["workplan",/work.?plan|work.?practice|containment|negative air|wet method/i,e=>!!e.checklist?.workplan],
 ["disposal",/disposal|manifest|landfill|waste/i,e=>!!e.checklist?.disposal]];

export function undatedEvidenceReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=Math.round((Date.parse(m.startDate+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3);
  if(inDays>win)continue;
  const records=Array.isArray(e.records)?e.records:[],undated=[];
  for(const [item,re,claimed] of CLAIMS){
   if(!claimed(e))continue;
   const hits=records.filter(r=>re.test(`${r?.title||""} ${r?.note||""}`));
   if(hits.length&&!hits.some(r=>isRealDate(r?.date)))undated.push(item);}
  if(!undated.length)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),undated,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${undated.join(" + ")} claimed/filed but the only supporting record(s) carry no real date — date the ${undated.join(" and ")} record(s) so the packet can prove when it happened.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||(b.undated.length-a.undated.length)
  ||(b.noticeFiled-a.noticeFiled)||String(a.name).localeCompare(String(b.name)));
 const count=k=>rows.filter(r=>r.undated.includes(k)).length;
 const survey=count("survey"),notice=count("notice"),quantities=count("quantities"),
  workplan=count("workplan"),disposal=count("disposal");
 const parts=[[survey,"survey"],[notice,"notice"],[quantities,"quantities"],
  [workplan,"workplan"],[disposal,"disposal"]].filter(([n])=>n)
  .map(([n,k])=>`${n} ${k}`).join(", ");
 return {asOf:today,days:win,rows,flagged:rows.length,
  survey,notice,quantities,workplan,disposal,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose claimed evidence is undated (${parts}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d claiming a checklist item has a dated supporting record (or none, which evidence-gaps flags).`,
  note:"Read-only; window is a hypothesis. A claim flags only when mentioning records exist and none carries a real date; missing/invalid dates count as undated, any one dated record clears the item. Date-the-record check only — not a legal determination. No customer evidence."};}
