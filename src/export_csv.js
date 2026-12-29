// Spreadsheet export of every project + notice deadline (filed and unfiled),
// worst deadline first. Pilot firms live in Excel/Sheets; JSON backup is for
// restore, this is for humans. Read-only; formula-injection guarded.
import {readiness} from "./logic.js";
const DATE=/^\d{4}-\d{2}-\d{2}$/;
const daysBetween=(a,b)=>Math.round((Date.parse(b+"T12:00:00Z")-Date.parse(a+"T12:00:00Z"))/86400e3);
const cell=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
export function exportRows(db={},today){
 const rows=[];
 for(const e of db?.entities||[]){const m=e.meta||{};
  const raw=m.startDate?readiness(e,today).facts["Notice deadline"]:null;
  const deadline=DATE.test(raw||"")?raw:"";
  const slack=deadline?daysBetween(today,deadline):null;
  const status=!m.startDate?"no-start-date"
   :m.noticeDate?(deadline&&m.noticeDate>deadline?"filed-late":"filed")
   :slack!==null&&slack<0?"overdue":slack!==null&&slack<=3?"due-soon":"unfiled";
  rows.push({id:e.id??"",name:e.name??"",state:m.state||"FED",client:m.client||"",
   kind:m.kind||"",sqft:m.sqft??"",linearFt:m.linearFt??"",startDate:m.startDate||"",
   noticeDate:m.noticeDate||"",deadline,slackDays:slack??"",status});}
 rows.sort((a,b)=>(a.deadline||"9999").localeCompare(b.deadline||"9999")||String(a.name).localeCompare(String(b.name)));
 return rows;}
export function entitiesCsv(db={},today){
 const cols=["id","name","state","client","kind","sqft","linearFt","startDate","noticeDate","deadline","slackDays","status"];
 return [cols.join(","),...exportRows(db,today).map(r=>cols.map(c=>cell(r[c])).join(","))].join("\n")+"\n";}
