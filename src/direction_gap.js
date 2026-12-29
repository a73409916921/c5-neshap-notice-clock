// Direction gaps (schedule protection / findable site address): suffix
// gaps catch a missing street type; this catches a street that exists
// in directional variants with no pre-directional recorded — "123 Main
// St" in a grid city could be N Main or S Main. Confirm-me heuristic:
// only fires when the street name is a known grid name (Main, Broadway,
// Central, Washington, Lincoln, Jefferson, Madison, Monroe, Adams,
// Franklin, Market, Church, High, State, Union, Park, River, Lake,
// Hill, Spring, Walnut, Chestnut, Maple, Oak, Pine, Elm, Cedar) with a
// suffix but no N/S/E/W/NE/NW/SE/SW pre-directional and no unit form.
// Read-only; window is a hypothesis. Nobody is contacted.
import {isRealDate} from "./data_quality.js";
import {addressKind} from "./pobox_gap.js";
import {streetNumberKind} from "./street_number_gap.js";

const diff=(a,b)=>Math.round((Date.parse(a+"T12:00:00Z")-Date.parse(b+"T12:00:00Z"))/86400e3);
const GRID=new Set(["main","broadway","central","washington","lincoln","jefferson","madison","monroe","adams","franklin","market","church","high","state","union","park","river","lake","hill","spring","walnut","chestnut","maple","oak","pine","elm","cedar"]);
const SUFFIX=/^(?:st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|ct|court|hwy|highway|pl|place|trl|trail|cir|circle|pkwy|parkway|ter|terrace|sq|square|way)$/i;
const DIR=/^(?:n|s|e|w|ne|nw|se|sw|north|south|east|west|northeast|northwest|southeast|southwest)\.?$/i;
const UNIT=/\b(?:suite|ste|unit|apt|apartment|floor|fl|room|rm|#)/i;

export function directionKind(address){
 const s=String(address||"").trim();
 if(!s)return {kind:"complete",found:null};
 if(addressKind(s).kind!=="physical")return {kind:"mailing",found:null};
 if(streetNumberKind(s).kind!=="numbered")return {kind:"complete",found:null};
 const first=s.split(",")[0].trim();
 if(UNIT.test(first))return {kind:"complete",found:null};
 const parts=first.split(/\s+/).map(p=>p.replace(/\.$/,""));
 if(parts.length<3)return {kind:"complete",found:null};
 if(DIR.test(parts[1]))return {kind:"complete",found:parts[1]};
 const name=parts[1].toLowerCase(),suffix=parts[2];
 if(GRID.has(name)&&SUFFIX.test(suffix))
  return {kind:"noDirection",found:`${parts[1]} ${suffix}`};
 return {kind:"complete",found:null};}

export function directionGapReport(db={},today,{days=30}={}){
 const win=Number(days)>0?Number(days):30,rows=[];
 for(const e of Array.isArray(db.entities)?db.entities:[]){
  const m=e?.meta||{};
  if(!isRealDate(m.startDate))continue;
  if(!m.address||!String(m.address).trim())continue;
  const inDays=diff(m.startDate,today);
  if(inDays>win)continue;
  const k=directionKind(m.address);
  if(k.kind!=="noDirection")continue;
  rows.push({id:e.id,name:e.name,state:m.state||null,startDate:m.startDate,
   inDays,address:m.address,kind:k.kind,street:k.found,
   owner:m.owner||null,noticeFiled:isRealDate(m.noticeDate),
   urgency:inDays<0?"overdue":inDays<=7?"critical":"soon",
   warning:`site address "${m.address}" records ${k.found} with no pre-directional — confirm N/S/E/W; grid cities repeat the name in each quadrant`});}
 rows.sort((a,b)=>a.inDays-b.inDays
  ||String(a.name).localeCompare(String(b.name)));
 const filed=rows.filter(r=>r.noticeFiled).length;
 return {asOf:today,days:win,rows,flagged:rows.length,filed,
  verdict:rows.length?`${rows.length} start(s) in next ${win}d on a grid street name with no pre-directional recorded (${filed} already filed) — confirm-me, first ${rows[0].name} ${rows[0].inDays<0?Math.abs(rows[0].inDays)+"d ago":"in "+rows[0].inDays+"d"}.`
   :`Every grid-street start in next ${win}d records a pre-directional or unit.`,
  note:"Read-only; window is a hypothesis; confirm-me heuristic — many cities have no directional variants. Suffix is suffix_gap's seam; PO Box is pobox_gap's. No customer evidence."};}
