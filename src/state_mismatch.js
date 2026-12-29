// State mismatches (schedule protection / wrong-jurisdiction removal):
// state_gap flags a missing state or one with no rule pack, but nothing
// checks the recorded state AGREES with the job's own paper. Two seams:
// (1) meta.address ends in a different state code than meta.state
// ("..., TX 78701" on a WA job) — the notice clock/fee/agency are being
// computed for the wrong jurisdiction, or the address is another job's;
// (2) an evidence record naming a different state in full ("Texas notice
// confirmation") on a job recorded in another state — wrong-state filing
// paper in the packet. Full state names only (2-letter codes in titles
// are too ambiguous), and only in records with a regulatory keyword
// (notice/survey/permit/...) to limit false positives from place/person
// names. Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";

export const STATE_NAMES={AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",
 CA:"California",CO:"Colorado",CT:"Connecticut",DE:"Delaware",DC:"District of Columbia",
 FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",
 IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",ME:"Maine",MD:"Maryland",
 MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",MS:"Mississippi",MO:"Missouri",
 MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",
 NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",
 OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",
 SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",
 WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming"};
const REG=/notice|survey|permit|filing|confirmation|agency|department|abatement|demolition|manifest|licen[cs]e|notification/i;
// Longest names first so "West Virginia" wins over "Virginia".
const NAME_RES=Object.entries(STATE_NAMES).sort((a,b)=>b[1].length-a[1].length)
 .map(([code,name])=>[code,name,new RegExp(`\\b${name}\\b`,"i")]);
const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);

export function addressState(address){
 const m=String(address||"").trim().match(/,\s*([A-Za-z]{2})(?:\s+\d{5}(?:-\d{4})?)?\s*$/);
 const code=m?m[1].toUpperCase():null;
 return code&&STATE_NAMES[code]?code:null;}

export function stateMismatchReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{},state=String(m.state||"").toUpperCase();
  if(!STATE_NAMES[state]||!isRealDate(m.startDate))continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const issues=[];
  const addr=addressState(m.address);
  if(addr&&addr!==state)issues.push({kind:"address-state",recorded:state,
   found:addr,address:m.address});
  for(const r of Array.isArray(e.records)?e.records:[]){
   const text=`${r?.title||""} ${r?.note||""}`;
   if(!REG.test(text))continue;
   for(const [code,name,re] of NAME_RES){
    if(code===state)continue;
    // "West Virginia" also matches "Virginia" — skip the substring hit.
    if(code==="VA"&&/\bWest Virginia\b/i.test(text))continue;
    if(re.test(text)){issues.push({kind:"record-state",recorded:state,
     found:code,foundName:name,title:r.title||null,date:r.date||null});break;}}}
  if(!issues.length)continue;
  rows.push({id:e.id,name:e.name,state,startDate:m.startDate,inDays,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),issues,
   addressMismatch:issues.some(i=>i.kind==="address-state"),
   recordMismatch:issues.some(i=>i.kind==="record-state"),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`${issues.map(i=>i.kind==="address-state"
     ?`site address ends in ${i.found} but the job is recorded in ${i.recorded} — the notice clock/agency may be computed for the wrong jurisdiction; correct the state or the address`
     :`record "${i.title}" names ${i.foundName} (${i.found}) on a ${i.recorded} job — wrong-state paper in the packet, or the recorded state is wrong`).join("; ")}.`});}
 rows.sort((a,b)=>a.inDays-b.inDays||(b.addressMismatch-a.addressMismatch)
  ||String(a.name).localeCompare(String(b.name)));
 const address=rows.filter(r=>r.addressMismatch).length;
 const record=rows.filter(r=>r.recordMismatch).length;
 return {asOf:today,days:win,rows,flagged:rows.length,address,record,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose address or evidence names a different state than recorded (${address} address, ${record} record) — first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`No start in next ${win}d has an address or evidence record naming a different state than recorded.`,
  note:"Read-only; window is a hypothesis. Address match is a trailing ', XX [ZIP]'; record match is a full state name in a regulatory-keyword record — a state name can be a place/person name, verify before correcting. No customer evidence."};}
