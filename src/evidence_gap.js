// Evidence gaps (schedule protection / inspection readiness): a checklist
// tick is a claim, not evidence. survey_gap flags survey not done and
// survey_age flags a stale/missing surveyDate, but neither checks that a
// job claiming "survey done" (or a filed notice) has any supporting record
// attached — seed s3 ticks survey with records:[]. On an inspection visit
// that job cannot produce the survey its quantities came from. This report
// names upcoming/overdue starts where checklist.survey is ticked but no
// record mentions a survey, or a noticeDate is filed but no record mentions
// the notice/filing. Extended 2026-12-26 to the other three checklist
// claims — quantities / workplan / disposal ticked with no record
// mentioning quantities, a work plan, or disposal/manifest — same
// tick-is-not-evidence seam. Read-only; window is a hypothesis. Nobody
// is contacted.
import {isRealDate} from "./data_quality.js";

const mentions=(records,re)=>(Array.isArray(records)?records:[])
 .some(r=>re.test(`${r?.title||""} ${r?.note||""}`));

export function evidenceGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=Math.round((Date.parse(m.startDate+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3);
  if(inDays>win)continue;
  const missing=[];
  if(e.checklist?.survey&&!mentions(e.records,/survey|inspection report|consultant/i))missing.push("survey");
  if(isRealDate(m.noticeDate)&&!mentions(e.records,/notice|filing|filed|confirmation/i))missing.push("notice");
  if(e.checklist?.quantities&&!mentions(e.records,/quantit|sq\.?\s*ft|square|linear|cu\.?\s*ft|cubic/i))missing.push("quantities");
  if(e.checklist?.workplan&&!mentions(e.records,/work.?plan|work.?practice|containment|negative air|wet method/i))missing.push("workplan");
  if(e.checklist?.disposal&&!mentions(e.records,/disposal|manifest|landfill|waste/i))missing.push("disposal");
  if(!missing.length)continue;
  const filed=isRealDate(m.noticeDate);
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,noticeFiled:filed,missing,
   recordCount:Array.isArray(e.records)?e.records.length:0,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${missing.join(" + ")} claimed/filed but no supporting record attached — attach the ${missing.join(" and ")} record(s) so the packet can prove it on inspection.`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||(b.missing.length-a.missing.length)
  ||(b.noticeFiled-a.noticeFiled)
  ||String(a.name).localeCompare(String(b.name)));
 const survey=rows.filter(r=>r.missing.includes("survey")).length;
 const notice=rows.filter(r=>r.missing.includes("notice")).length;
 const both=rows.filter(r=>r.missing.includes("survey")&&r.missing.includes("notice")).length;
 const quantities=rows.filter(r=>r.missing.includes("quantities")).length;
 const workplan=rows.filter(r=>r.missing.includes("workplan")).length;
 const disposal=rows.filter(r=>r.missing.includes("disposal")).length;
 const parts=[[survey,"survey"],[notice,"notice"],[quantities,"quantities"],[workplan,"workplan"],[disposal,"disposal"]].filter(([n])=>n).map(([n,k])=>`${n} ${k}`).join(", ");
 return {asOf:today,days:win,rows,flagged:rows.length,survey,notice,both,quantities,workplan,disposal,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d claiming checklist items with no evidence record (${parts}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d claiming a checklist item has a supporting record.`,
  note:"Read-only; window is a hypothesis. A record counts as evidence when its title/note mentions the claimed item (survey/consultant, notice/filing, quantities/sq ft, work plan/containment, disposal/manifest) — relabel vague records rather than deleting them. No customer evidence."};}
