// Record-sequence gaps (schedule protection / false-protection removal):
// sequence_gap checks the ORDER of meta.surveyDate -> meta.noticeDate ->
// meta.startDate, and evidence_gap checks that a supporting record exists —
// but neither checks the DATE on that record. Meta dates can read perfectly
// in order while the attached evidence contradicts them: a survey record
// dated after the notice was filed means the filed quantities cannot reflect
// that survey evidence (verify dates or plan a revised notice), and a notice
// record dated after the start means the filing evidence only landed once
// work had begun (verify the filing actually preceded the start). Same-day
// counts as in-order. A record counts by the same title/note mentions
// evidence_gap uses. Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const SURVEY=/survey|inspection report|consultant/i;
const NOTICE=/notice|filing|filed|confirmation/i;

export function recordSequenceGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const issues=[];
  for(const r of Array.isArray(e.records)?e.records:[]){
   if(!isRealDate(r?.date))continue;
   const text=`${r.title||""} ${r.note||""}`,title=r.title||r.note||"record";
   if(SURVEY.test(text)&&isRealDate(m.noticeDate)&&r.date>m.noticeDate)
    issues.push({kind:"survey-record-after-notice",recordDate:r.date,title,
     noticeDate:m.noticeDate,gapDays:diff(r.date,m.noticeDate)});
   if(NOTICE.test(text)&&r.date>m.startDate)
    issues.push({kind:"notice-record-after-start",recordDate:r.date,title,
     startDate:m.startDate,gapDays:diff(r.date,m.startDate)});}
  if(!issues.length)continue;
  issues.sort((a,b)=>b.gapDays-a.gapDays);
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,noticeDate:m.noticeDate||null,surveyDate:m.surveyDate||null,
   issues,kinds:[...new Set(issues.map(i=>i.kind))],
   maxGapDays:issues[0].gapDays,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${issues.map(i=>i.kind==="survey-record-after-notice"
     ?`survey record "${i.title}" dated ${i.recordDate}, ${i.gapDays}d after notice filed ${i.noticeDate} — filed quantities cannot reflect that survey evidence; verify dates or plan a revised notice`
     :`notice record "${i.title}" dated ${i.recordDate}, ${i.gapDays}d after start ${i.startDate} — filing evidence landed after work began; verify the filing preceded the start`).join("; ")}.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||(b.maxGapDays-a.maxGapDays)
  ||String(a.name).localeCompare(String(b.name)));
 const count=k=>rows.filter(r=>r.kinds.includes(k)).length;
 const surveyRecordAfterNotice=count("survey-record-after-notice"),
  noticeRecordAfterStart=count("notice-record-after-start");
 const parts=[[surveyRecordAfterNotice,"survey-record-after-notice"],
  [noticeRecordAfterStart,"notice-record-after-start"]]
  .filter(([n])=>n).map(([n,k])=>`${n} ${k}`).join(", ");
 return {asOf:today,days:win,rows,flagged:rows.length,
  surveyRecordAfterNotice,noticeRecordAfterStart,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose evidence-record dates contradict the filed order (${parts}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}, widest gap ${Math.max(...rows.map(r=>r.maxGapDays))}d.`
   :`No start in next ${win}d has a survey record dated after its notice or a notice record dated after its start.`,
  note:"Read-only; window is a hypothesis. Same-day counts as in-order. Record-date check only — a late-attached copy is not proof the filing/survey itself was late; verify before revising. No customer evidence."};}
