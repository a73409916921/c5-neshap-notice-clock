// Regulatory change watch: fetch each rule-pack source, snapshot text+date,
// report diffs vs previous snapshot. Usage: node scripts/watch-rules.mjs [--fixture file]
import {readFileSync,writeFileSync,existsSync,mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {RULE_PACKS} from "../src/rules.js";
export function extractText(html){return html.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ")
 .replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,20000);}
export function isBlocked(text){return /403|Attention Required|request could not be satisfied|enable cookies|forbidden|request rejected|consult with your administrator|access denied|are you a robot|captcha/i.test(text.slice(0,600))&&text.length<3000;}
export function diffSnapshots(prev,next){const out=[];
 for(const k of Object.keys(next)){if(!prev[k])out.push(k+": new source");
  else if(prev[k].hash!==next[k].hash)out.push(k+((next[k].hash==="fetch-error"||next[k].hash==="blocked")?": FETCH ERROR/BLOCKED (was ok)":prev[k].hash==="fetch-error"?": recovered (was fetch-error)":": CHANGED since "+prev[k].fetchedAt));
  else out.push(k+": unchanged");}
 return out;}
async function main(){
 const fixtureIdx=process.argv.indexOf("--fixture");
 const fixture=fixtureIdx>=0?readFileSync(process.argv[fixtureIdx+1],"utf8"):null;
 const path=new URL("../data/rule-snapshots.json",import.meta.url).pathname;
 const prev=existsSync(path)?JSON.parse(readFileSync(path,"utf8")):{};
 const next={};
 for(const [code,pack] of Object.entries(RULE_PACKS)){
  try{const html=fixture??await (await fetch(pack.url,{signal:AbortSignal.timeout(15000)})).text();
   const text=extractText(html);
   next[code]={url:pack.url,fetchedAt:new Date().toISOString(),hash:isBlocked(text)?"blocked":createHash("sha256").update(text).digest("hex"),excerpt:text.slice(0,500)};
  }catch(e){next[code]={url:pack.url,fetchedAt:new Date().toISOString(),hash:"fetch-error",excerpt:String(e.message||e)};}}
 mkdirSync(new URL("../data",import.meta.url).pathname,{recursive:true});
 writeFileSync(path,JSON.stringify(next,null,1));
 console.log(diffSnapshots(prev,next).join("\n"));}
if(import.meta.url===`file://${process.argv[1]}`)main();
