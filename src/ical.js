// iCalendar (.ics) export: the dated open items the timeline tracks, minus project starts —
// unfiled notice deadlines, open milestones, credential/permit expiries,
// unreturned-manifest due dates — as all-day events a crew lead can import
// into Google/Outlook/Apple Calendar. (Previously notices+milestones only,
// so an imported calendar silently missed expiries and manifest returns.)
// Export only — nothing is sent or synced by the app. Not legal advice.
import {readiness} from "./logic.js";
import {milestoneReport} from "./milestones.js";
import {manifestReport} from "./manifests.js";
import {isRealDate} from "./data_quality.js";
export const escIcs=s=>String(s??"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n");
// RFC 5545 §3.1: fold lines over 75 octets with CRLF + single space.
export function foldLine(line){
 const enc=new TextEncoder();if(enc.encode(line).length<=75)return line;
 const out=[];let cur="",bytes=0;
 for(const ch of line){const n=enc.encode(ch).length;
  if(bytes+n>75){out.push(cur);cur=" "+ch;bytes=1+n;}else{cur+=ch;bytes+=n;}}
 out.push(cur);return out.join("\r\n");}
const compact=d=>d.replaceAll("-","");
function nextDay(d){const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+1);return x.toISOString().slice(0,10);}
const uidPart=s=>String(s??"x").replace(/[^A-Za-z0-9._-]/g,"-").slice(0,80)||"x";
function vevent({uid,date,summary,description,stamp}){
 return ["BEGIN:VEVENT","UID:"+uid,"DTSTAMP:"+stamp,
  "DTSTART;VALUE=DATE:"+compact(date),"DTEND;VALUE=DATE:"+compact(nextDay(date)),
  "SUMMARY:"+escIcs(summary),"DESCRIPTION:"+escIcs(description),
  "BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-P3D","DESCRIPTION:"+escIcs(summary),"END:VALARM",
  "BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-P1D","DESCRIPTION:"+escIcs(summary),"END:VALARM",
  "END:VEVENT"];}
export function calendarEvents({entities=[],milestones=[],credentials=[],permits=[],manifests=[]}={},today){
 const events=[];
 for(const e of entities){const m=e.meta||{};if(m.noticeDate||!m.startDate)continue;
  const r=readiness(e,today),deadline=r.facts["Notice deadline"];
  if(!isRealDate(deadline||""))continue;
  events.push({uid:`notice-${uidPart(e.id)}@neshap-notice-clock`,date:deadline,
   summary:`File asbestos notice: ${e.name}`,
   description:`Notice deadline ${deadline} for work starting ${m.startDate} (${r.facts.Jurisdiction}, ${r.facts.Citation}). Verify with the delegated authority. Not legal advice.`});}
 for(const ms of milestoneReport(milestones,today)){
  if(ms.done||!isRealDate(ms.due||""))continue;
  events.push({uid:`milestone-${uidPart(ms.id)}@neshap-notice-clock`,date:ms.due,
   summary:`${ms.label}: ${ms.project}`,
   description:`${ms.note||"Milestone due "+ms.due}. Verify dates before relying on them. Not legal advice.`});}
 for(const c of credentials||[]){
  if(!isRealDate(c.expires||""))continue;
  events.push({uid:`credential-${uidPart(c.id)}@neshap-notice-clock`,date:c.expires,
   summary:`Credential expires: ${c.name} (${c.type})`,
   description:`${c.name} (${c.type}${c.state?", "+c.state:""}) expires ${c.expires}${c.owner?"; owner "+c.owner:"; owner unassigned"}. Book the refresher before expiry. Not legal advice.`});}
 for(const p of permits||[]){
  if(!isRealDate(p.expires||""))continue;
  events.push({uid:`permit-${uidPart(p.id)}@neshap-notice-clock`,date:p.expires,
   summary:`Permit expires: ${p.name}`,
   description:`${p.name}${p.agency?" ("+p.agency+")":""} expires ${p.expires}. Renew before expiry. Not legal advice.`});}
 for(const m of manifestReport((manifests||[]).filter(x=>isRealDate(x.shipped||"")),today)){
  if(m.returned||!isRealDate(m.due||""))continue;
  events.push({uid:`manifest-${uidPart(m.id)}@neshap-notice-clock`,date:m.due,
   summary:`Signed manifest due: ${m.project}`,
   description:`Signed disposal copy for ${m.project} (shipped ${m.shipped}${m.facility?", "+m.facility:""}) due back ${m.due}. Chase transporter/facility if overdue. Not legal advice.`});}
 return events.sort((a,b)=>a.date.localeCompare(b.date)||a.uid.localeCompare(b.uid));}
export function buildCalendar(db,today,stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"")){
 const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//NESHAP Notice Clock//EN",
  "CALSCALE:GREGORIAN","X-WR-CALNAME:NESHAP Notice Clock deadlines"];
 for(const ev of calendarEvents(db,today))lines.push(...vevent({...ev,stamp}));
 lines.push("END:VCALENDAR");
 return lines.map(foldLine).join("\r\n")+"\r\n";}
