// Sequence gaps (schedule protection / false-protection removal):
// data_quality flags notice-after-start, future_dated flags claims dated
// after today, survey_age flags stale/missing surveys — but nothing checks
// the ORDER survey -> notice -> start. A notice filed before the survey
// date cannot carry surveyed quantities, so the filed notice may need a
// revision once the survey lands; a survey dated after the start means
// work began (or will begin) before the material was surveyed. Both read
// as "protected" everywhere else. This report names upcoming/overdue
// starts with inverted order so dates are corrected or a revision is
// planned. Same-day survey+notice is treated as in-order. Read-only;
// window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function sequenceGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const issues=[];
  if(isRealDate(m.noticeDate)&&isRealDate(m.surveyDate)&&m.noticeDate<m.surveyDate)
   issues.push({kind:"notice-before-survey",noticeDate:m.noticeDate,surveyDate:m.surveyDate,
    gapDays:diff(m.surveyDate,m.noticeDate)});
  if(isRealDate(m.surveyDate)&&m.surveyDate>m.startDate)
   issues.push({kind:"survey-after-start",surveyDate:m.surveyDate,startDate:m.startDate,
    gapDays:diff(m.surveyDate,m.startDate)});
  if(!issues.length)continue;
  issues.sort((a,b)=>b.gapDays-a.gapDays);
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,noticeDate:m.noticeDate||null,surveyDate:m.surveyDate||null,
   issues,kinds:[...new Set(issues.map(i=>i.kind))],
   maxGapDays:issues[0].gapDays,
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${issues.map(i=>i.kind==="notice-before-survey"
     ?`notice filed ${i.noticeDate}, ${i.gapDays}d before survey ${i.surveyDate} — filed quantities cannot reflect that survey; verify dates or plan a revised notice`
     :`survey ${i.surveyDate} is ${i.gapDays}d after start ${i.startDate} — work starts before the survey; verify dates or move the start`).join("; ")}.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||(b.maxGapDays-a.maxGapDays)
  ||String(a.name).localeCompare(String(b.name)));
 const count=k=>rows.filter(r=>r.kinds.includes(k)).length;
 const noticeBeforeSurvey=count("notice-before-survey"),surveyAfterStart=count("survey-after-start");
 const parts=[[noticeBeforeSurvey,"notice-before-survey"],[surveyAfterStart,"survey-after-start"]]
  .filter(([n])=>n).map(([n,k])=>`${n} ${k}`).join(", ");
 return {asOf:today,days:win,rows,flagged:rows.length,noticeBeforeSurvey,surveyAfterStart,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d with inverted survey/notice/start order (${parts}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}, widest gap ${Math.max(...rows.map(r=>r.maxGapDays))}d.`
   :`No start in next ${win}d has a notice filed before its survey or a survey dated after its start.`,
  note:"Read-only; window is a hypothesis. Same-day survey and notice counts as in-order. Order check only — not a legal determination that a notice is invalid. No customer evidence."};}
