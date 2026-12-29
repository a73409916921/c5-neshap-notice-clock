// Street-name gaps (schedule protection / findable site address):
// street_number_gap flags a missing house number and city_gap a missing
// city, but nothing checks the address names a street. "123, Dallas, TX
// 75201", "123 St, Dallas, TX" and "123 Ste 400, Dallas, TX" carry a
// number and a city yet no street name, so a crew/inspector cannot route
// to the site and the notice does not pinpoint it. Kinds: "numberOnly"
// (house number alone in the street segment), "suffixOnly" (number +
// directional/suffix only, e.g. "123 N St") and "unitOnly" (number +
// unit designator only). No house number stays street_number_gap's seam;
// PO Box/general-delivery stays pobox_gap's; no-address stays
// address_gap's. Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";
import {addressKind} from "./pobox_gap.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const DIRECTIONAL=new Set(["n","s","e","w","ne","nw","se","sw","north","south","east","west","northeast","northwest","southeast","southwest"]);
const SUFFIX=new Set(["st","street","ave","avenue","blvd","boulevard","rd","road","dr","drive","ln","lane","ct","court","hwy","highway","pl","place","trl","trail","cir","circle","pkwy","parkway","ter","terrace","aly","alley","fwy","freeway","sq","square","xing","crossing","ext","extension","loop","row","walk","way"]);
const UNIT=new Set(["ste","suite","unit","apt","apartment","fl","floor","rm","room","bldg","building","dept","lot","trlr","#"]);

// Classify a site address by whether its street segment names a street.
// -> {kind:"hasStreetName",street} | {kind:"numberOnly"|"suffixOnly"|"unitOnly",street:null}
//    | {kind:"mailing"|"noNumber",street:null} (other seams)
export function streetNameKind(address){
 const s=String(address||"").trim();
 if(!s)return {kind:"hasStreetName",street:null}; // address_gap's seam
 if(addressKind(s).kind!=="physical")return {kind:"mailing",street:null};
 const seg=s.split(",")[0].trim();
 const tokens=seg.split(/\s+/).filter(Boolean);
 if(!tokens.length||!/^\d+[a-z]?$/i.test(tokens[0]))
  return {kind:"noNumber",street:null}; // street_number_gap's seam
 let sawSuffix=false,sawUnit=false;
 const name=[];
 for(let i=1;i<tokens.length;i++){
  const t=tokens[i].toLowerCase().replace(/\.$/,"");
  if(UNIT.has(t)){sawUnit=true;i++;continue;} // skip unit value too
  if(DIRECTIONAL.has(t)||SUFFIX.has(t)){sawSuffix=true;continue;}
  name.push(tokens[i]);}
 if(name.length)return {kind:"hasStreetName",street:name.join(" ")};
 if(sawUnit&&!sawSuffix)return {kind:"unitOnly",street:null};
 if(sawSuffix)return {kind:"suffixOnly",street:null};
 return {kind:"numberOnly",street:null};}

export function streetNameGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(!m.address||!String(m.address).trim())continue; // address_gap's seam
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const k=streetNameKind(m.address);
  if(!["numberOnly","suffixOnly","unitOnly"].includes(k.kind))continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,address:m.address,kind:k.kind,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`site address "${m.address}" names no street \u2014 record the street name so the notice pinpoints the site; a house number and city alone cannot be routed to`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const numberOnly=rows.filter(r=>r.kind==="numberOnly").length;
 const suffixOnly=rows.filter(r=>r.kind==="suffixOnly").length;
 const unitOnly=rows.filter(r=>r.kind==="unitOnly").length;
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,numberOnly,suffixOnly,unitOnly,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d whose site address names no street (${numberOnly} number only, ${suffixOnly} suffix only, ${unitOnly} unit only, ${filed} already filed) \u2014 first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every start in next ${win}d with a site address names a street (or is a mailing/no-number address counted by pobox_gap/street_number_gap).`,
  note:"Read-only; window is a hypothesis. Flagged = street segment carries a house number but no street name (number, suffix/directional, or unit only). No house number is street_number_gap's seam; PO Box/general-delivery is pobox_gap's; no-address is address_gap's. No customer evidence."};}
