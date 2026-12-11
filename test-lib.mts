import { SCENARIOS, searchScenarios } from "./lib/git.ts";
const i={branch:"feature/x",file:"a.ts",commit:"abc123",remote:"origin",message:"fix: hi",count:3};
let fail=0;
for(const s of SCENARIOS){const r=s.build(i); if(!r.commands.length||r.commands.some(c=>c.includes("undefined")||c.includes("NaN"))){console.log("FAIL",s.id,r);fail++;}}
console.log("scenarios",SCENARIOS.length,"search undo",searchScenarios("undo","All").length,"search reflog",searchScenarios("reflog","All").length);
console.log(SCENARIOS.find(s=>s.id==="undo-n-commits")!.build(i).commands);
if(fail||SCENARIOS.length<25) process.exit(1); console.log("ALL PASS");
