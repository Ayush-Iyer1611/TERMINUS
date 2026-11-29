#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import readline from "node:readline/promises";
import {stdin as input,stdout as output} from "node:process";

const API=(process.env.TERMINUS_API_URL||"http://localhost:5000/api").replace(/\/$/,"");
const EXTENSIONS=new Set([".html",".htm",".py",".c",".h",".cpp",".hpp",".js",".jsx",".ts",".tsx",".java",".php",".go",".rb",".rs",".sh"]);
const SKIP=new Set([".git","node_modules","vendor","dist","build",".next",".venv","venv","coverage"]);
const MAX_FILES=50,MAX_FILE_BYTES=250*1024,MAX_TOTAL_BYTES=2*1024*1024;
const args=process.argv.slice(2);
const root=path.resolve(args[0]||".");
const rl=readline.createInterface({input,output});
try{
 const token=process.env.TERMINUS_TOKEN||await rl.question("TERMINUS session token (stored only for this run): ");
 if(!token.trim())throw new Error("A session token is required. Sign in to TERMINUS and provide its bearer token.");
 const stat=await fs.stat(root);if(!stat.isDirectory())throw new Error("Provide a project directory.");
 const files=[];let total=0;
 async function walk(dir){
  for(const entry of await fs.readdir(dir,{withFileTypes:true})){
   if(files.length>=MAX_FILES||total>=MAX_TOTAL_BYTES) return;
   if(entry.isSymbolicLink())continue;
   if(entry.isDirectory()){if(!SKIP.has(entry.name)&&!entry.name.startsWith("."))await walk(path.join(dir,entry.name));continue;}
   if(!entry.isFile()||!EXTENSIONS.has(path.extname(entry.name).toLowerCase()))continue;
   const full=path.join(dir,entry.name);const info=await fs.stat(full);
   if(info.size>MAX_FILE_BYTES||total+info.size>MAX_TOTAL_BYTES)continue;
   files.push(full);total+=info.size;
  }
 }
 await walk(root);
 if(!files.length)throw new Error("No supported source files found (or all files exceeded the size limits).");
 console.log("\nTERMINUS local agent · read-only workspace review");
 console.log("Workspace: "+root+"\nFiles queued: "+files.length+" · source bytes: "+total+"\nNo files will be modified or executed.\n");
 const report={tool:"TERMINUS local agent",workspace:root,createdAt:new Date().toISOString(),files:[]};
 for(const full of files){
  const sourceCode=await fs.readFile(full,"utf8");const fileName=path.relative(root,full);
  try{
   const response=await fetch(API+"/code/analyze",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token.trim()},body:JSON.stringify({fileName,sourceCode})});
   const result=await response.json();if(!response.ok)throw new Error(result.message||"HTTP "+response.status);
   report.files.push({fileName,mode:result.mode,summary:result.summary||"",findings:result.findings||[]});
   console.log((result.findings||[]).length+" finding(s) · "+fileName+" ["+(result.mode||"static")+"]");
  }catch(error){report.files.push({fileName,error:error.message,findings:[]});console.error("Failed · "+fileName+" · "+error.message);}
 }
 const reportPath=path.join(process.cwd(),"terminus-agent-report.json");
 await fs.writeFile(reportPath,JSON.stringify(report,null,2),"utf8");
 const count=report.files.reduce((n,f)=>n+(f.findings?.length||0),0);
 console.log("\nReview complete: "+count+" finding(s) across "+report.files.length+" file(s).");
 console.log("Report: "+reportPath);
 console.log("Review findings manually. This agent is advisory and does not apply patches.");
}catch(error){console.error("TERMINUS agent: "+error.message);process.exitCode=1;}
finally{rl.close();}
