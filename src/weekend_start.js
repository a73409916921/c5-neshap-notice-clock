// Weekend/holiday starts (schedule protection): a job starting Sat/Sun or on
// a federal holiday may have no agency/inspector/crew coverage, and several
// packs require phone notice of date changes >=24h before start — hard to
// satisfy once the weekend begins. Filing-window covers deadlines landing on
// non-business days; this covers the start date itself. Read-only.
import {isFederalHoliday} from "./rules.js";
import {isRealDate} from "./data_quality.js";

const DAY=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
export function weekendStartReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of db.entities||[]){const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  const inDays=Math.round((Date.parse(m.startDate+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400e3);
  if(inDays<0||inDays>win)continue;
  const dow=new Date(m.startDate+"T12:00:00Z").getUTCDay();
  const weekend=dow===0||dow===6,holiday=isFederalHoliday(m.startDate);
  if(!weekend&&!holiday)continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   day:DAY[dow],inDays,kind:weekend&&holiday?"weekend+holiday":weekend?"weekend":"holiday",
   owner:m.owner||null,crew:m.crew||null,noticeFiled:!!m.noticeDate,
   warning:`Starts ${DAY[dow]} ${m.startDate}${holiday?" (federal holiday)":""} — confirm crew/inspector coverage and any phone-revision window before the prior business day.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||String(a.name).localeCompare(String(b.name)));
 return {asOf:today,days:win,rows,flagged:rows.length,
  verdict:rows.length?`${rows.length} start(s) on a weekend/holiday in next ${win}d — first ${rows[0].name} ${rows[0].day} ${rows[0].startDate}.`
   :`No weekend/holiday starts in next ${win}d.`,
  note:"Read-only; window is a hypothesis. Agency/crew availability varies — verify; not legal advice. No customer evidence."};}
