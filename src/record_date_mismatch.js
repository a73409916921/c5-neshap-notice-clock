// Record-date mismatches (schedule protection / inspection readiness):
// evidence_gap checks a supporting record EXISTS, future_dated checks
// claims are not dated after today, sequence_gap checks meta date order —
// but none cross-checks the record's own date against the claimed
// surveyDate/noticeDate. A survey record dated 2026-11-01 attached to a
// job claiming surveyDate 2026-12-15 (or a notice confirmation dated a
// week after noticeDate) means one of the two dates is wrong, the record
// belongs to another job, or a revision happened unrecorded — on
// inspection the packet contradicts itself. This report names
// upcoming/overdue starts where dated survey/notice records exist but
// none matches the claimed date. Undated records are ignored (absence is
// evidence_gap's job); any one matching record clears the claim.
// Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const SURVEY_RE=/survey|inspection report|consultant/i;
const NOTICE_RE=/notice|filing|filed|confirmation/i;

function mismatch(records,re,claimed){
 const dated=(Array.isArray(records)?records:[])
  .filter(r=>isRealDate(r?.date)&&re.test(`${r?.title||""} ${r?.note||""}`))
  .map(r=>({date:r.date,title:r.title||r.note||"record",deltaDays:diff(r.date,claimed)}));
 if(!dated.length||dated.some(r=>r.deltaDays===0))return null;
 dated.sort((a,b)=>Math.abs(a.deltaDays)-Math.abs(b.deltaDays)||a.date.localeCompare(b.date));
 return dated[0];}

export function recordDateMismatchReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const issues=[];
  if(isRealDate(m.surveyDate)){const s=mismatch(e.records,SURVEY_RE,m.surveyDate);
   if(s)issues.push({kind:"survey",claimedDate:m.surveyDate,recordDate:s.date,recordTitle:s.title,deltaDays:s.deltaDays});}
  if(isRealDate(m.noticeDate)){const n=mismatch(e.records,NOTICE_RE,m.noticeDate);
   if(n)issues.push({kind:"notice",claimedDate:m.noticeDate,recordDate:n.date,recordTitle:n.title,deltaDays:n.deltaDays});}
  if(!issues.length)continue;
  issues.sort((a,b)=>Math.abs(b.deltaDays)-Math.abs(a.deltaDays));
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,inDays,
   owner:m.owner||null,issues,kinds:issues.map(i=>i.kind),
   maxAbsDeltaDays:Math.abs(issues[0].deltaDays),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${issues.map(i=>`${i.kind} claimed ${i.claimedDate} but nearest ${i.kind} record "${i.recordTitle}" is dated ${i.recordDate} (${Math.abs(i.deltaDays)}d ${i.deltaDays>0?"after":"before"} the claim)`).join("; ")} — correct the claimed date, re-attach the right record, or record the revision so the packet agrees with itself.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||(b.maxAbsDeltaDays-a.maxAbsDeltaDays)
  ||String(a.name).localeCompare(String(b.name)));
 const count=k=>rows.filter(r=>r.kinds.includes(k)).length;
 const survey=count("survey"),notice=count("notice");
 const both=rows.filter(r=>r.kinds.length>1).length;
 const parts=[[survey,"survey"],[notice,"notice"]].filter(([n])=>n).map(([n,k])=>`${n} ${k}`).join(", ");
 return {asOf:today,days:win,rows,flagged:rows.length,survey,notice,both,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose evidence record date disagrees with the claimed date (${parts}) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}, widest mismatch ${Math.max(...rows.map(r=>r.maxAbsDeltaDays))}d.`
   :`Every start in next ${win}d with dated survey/notice records has a record matching its claimed date.`,
  note:"Read-only; window is a hypothesis. A record counts when its title/note mentions survey/consultant or notice/filing and it carries a real date; undated records neither clear nor flag a claim, and any one exact-date match clears it. Date-agreement check only — not a legal determination. No customer evidence."};}
