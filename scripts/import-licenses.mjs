// Local lead-research tool: normalize a PUBLIC license-directory CSV export (file you
// already have) into pilot-tracker firm records. No scraping, no contact.
import fs from "node:fs";
import {parseCsv} from "../src/integrations.js";
export function normalizeLicenses(csv){
 const head=String(csv).trim().split(/\r?\n/)[0].split(",").map(h=>h.trim().toLowerCase());
 if(!head.includes("name")||!head.includes("state"))return{records:[],errors:["header must include name,state (optional: license,source_url)"]};
 const rows=parseCsv(csv);
 const seen=new Set(),records=[],errors=[];
 rows.forEach((r,i)=>{
  const name=(r.name||"").trim(),state=(r.state||"").trim().toUpperCase(),
   license=(r.license||"").trim(),source=(r.source_url||"").trim();
  if(!name||!/^[A-Z]{2}$/.test(state)){errors.push(`row ${i+2}: name + 2-letter state required`);return;}
  if(source&&!/^https?:\/\//.test(source)){errors.push(`row ${i+2}: source_url must be http(s)`);return;}
  const key=(name+"|"+state+"|"+license).toLowerCase();
  if(seen.has(key))return;seen.add(key);
  records.push({name,state,license,source_url:source,stage:"target"});
 });
 return{records,errors};
}
export const toCsv=recs=>["name,state,license,source_url,stage",
 ...recs.map(r=>[r.name,r.state,r.license,r.source_url,r.stage].map(v=>/[",]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v).join(","))].join("\n")+"\n";
if(import.meta.url==="file://"+process.argv[1]){
 const [inp,out]=process.argv.slice(2);
 if(!inp){console.error("usage: node scripts/import-licenses.mjs in.csv [out.csv]");process.exit(2);}
 const {records,errors}=normalizeLicenses(fs.readFileSync(inp,"utf8"));
 errors.forEach(e=>console.error(e));
 const csv=toCsv(records);
 if(out)fs.writeFileSync(out,csv);else process.stdout.write(csv);
 console.error(records.length+" records, "+errors.length+" errors");
}
