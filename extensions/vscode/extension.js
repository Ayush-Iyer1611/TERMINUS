const vscode=require("vscode");
const fs=require("fs");
const path=require("path");
const EXTENSIONS=new Set([".html",".htm",".py",".c",".h",".cpp",".hpp",".js",".jsx",".ts",".tsx",".java",".php",".go",".rb",".rs",".sh"]);
const SKIP=new Set([".git","node_modules","vendor","dist","build",".next",".venv","venv","coverage"]);
const MAX_FILES=50,MAX_BYTES=250*1024,MAX_TOTAL=2*1024*1024;
function activate(context){
 const output=vscode.window.createOutputChannel("TERMINUS Security");
 const secrets=context.secrets;
 context.subscriptions.push(output);
 context.subscriptions.push(vscode.commands.registerCommand("terminus.configure",async()=>{
  const token=await vscode.window.showInputBox({prompt:"Paste your TERMINUS bearer session token",password:true,ignoreFocusOut:true});
  if(token===undefined)return;
  if(!token.trim()){vscode.window.showErrorMessage("A session token is required.");return;}
  await secrets.store("terminus.sessionToken",token.trim());
  vscode.window.showInformationMessage("TERMINUS session token saved securely in VS Code SecretStorage.");
 }));
 context.subscriptions.push(vscode.commands.registerCommand("terminus.scanWorkspace",async()=>{
  const folder=vscode.workspace.workspaceFolders?.[0];
  if(!folder){vscode.window.showWarningMessage("Open a project folder first.");return;}
  const token=await secrets.get("terminus.sessionToken");
  if(!token){const choice=await vscode.window.showWarningMessage("Configure your TERMINUS session token first.", "Configure");if(choice==="Configure")await vscode.commands.executeCommand("terminus.configure");return;}
  const api=(vscode.workspace.getConfiguration("terminus").get("apiUrl")||"http://localhost:5000/api").replace(/\/$/,"");
  const root=folder.uri.fsPath,queue=[];let total=0;
  function walk(dir){
   if(queue.length>=MAX_FILES||total>=MAX_TOTAL)return;
   for(const name of fs.readdirSync(dir)){
    if(queue.length>=MAX_FILES||total>=MAX_TOTAL)return;
    const full=path.join(dir,name);let stat;try{stat=fs.lstatSync(full);}catch{continue;}
    if(stat.isSymbolicLink())continue;
    if(stat.isDirectory()){if(!SKIP.has(name)&&!name.startsWith("."))walk(full);continue;}
    if(!stat.isFile()||!EXTENSIONS.has(path.extname(name).toLowerCase())||stat.size>MAX_BYTES||total+stat.size>MAX_TOTAL)continue;
    queue.push(full);total+=stat.size;
   }
  }
  walk(root);if(!queue.length){vscode.window.showInformationMessage("No eligible source files found within the safety limits.");return;}
  output.clear();output.show(true);output.appendLine("TERMINUS read-only workspace review: "+root);output.appendLine("Files queued: "+queue.length);
  const diagnostics=new vscode.DiagnosticCollection("terminus");context.subscriptions.push(diagnostics);let count=0;
  await vscode.window.withProgress({location:vscode.ProgressLocation.Notification,title:"TERMINUS security review",cancellable:false},async progress=>{
   for(let i=0;i<queue.length;i++){
    const full=queue[i],relative=path.relative(root,full),sourceCode=fs.readFileSync(full,"utf8");
    progress.report({message:relative,increment:100/queue.length});
    try{
     const response=await fetch(api+"/code/analyze",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({fileName:relative,sourceCode})});
     const result=await response.json();if(!response.ok)throw new Error(result.message||"HTTP "+response.status);
     const doc=await vscode.workspace.openTextDocument(vscode.Uri.file(full));
     const items=(result.findings||[]).map(f=>{
      const line=Math.max(0,Math.min(doc.lineCount-1,(Number(f.line)||1)-1));
      const range=doc.lineAt(line).range;
      const severity=f.severity==="CRITICAL"||f.severity==="HIGH"?vscode.DiagnosticSeverity.Error:f.severity==="MEDIUM"?vscode.DiagnosticSeverity.Warning:vscode.DiagnosticSeverity.Information;
      const diagnostic=new vscode.Diagnostic(range,"["+f.severity+"] "+f.title+" — "+(f.recommendation||f.summary||"Review this finding."),severity);
      diagnostic.source="TERMINUS";diagn.code=f.id||f.ruleId;return diagnostic;
     });
     diagnostics.set(vscode.Uri.file(full),items);count+=items.length;
     output.appendLine(items.length+" finding(s) · "+relative);
    }catch(error){output.appendLine("ERROR · "+relative+" · "+error.message);}
   }
  });
  vscode.window.showInformationMessage("TERMINUS review complete: "+count+" finding(s) across "+queue.length+" file(s). No files were modified.");
 }));
}
function deactivate(){}
module.exports={activate,deactivate};
