export type Danger = "safe" | "caution" | "destructive";
export interface Inputs { branch: string; file: string; commit: string; remote: string; message: string; count: number; }
export interface Scenario {
  id: string; category: string; title: string; problem: string; danger: Danger;
  needs: (keyof Inputs)[]; keywords: string;
  build: (i: Inputs) => { commands: string[]; steps: string[]; warning?: string };
}
const q = (s: string) => s.replace(/"/g, '\\"');
export const CATEGORIES = ["All", "Undo", "Branches", "Stash & Save", "History", "Remote", "Recovery"];
export const SCENARIOS: Scenario[] = [
 { id:"undo-commit-keep", category:"Undo", title:"Undo last commit, keep my changes", problem:"You committed too early and want the changes back in your working area.", danger:"safe", needs:[], keywords:"undo commit soft reset uncommit",
   build:()=>({commands:["git reset --soft HEAD~1","git status"],steps:["Moves HEAD back one commit but keeps every change staged.","Check status — your files are ready to edit and re-commit."]})},
 { id:"undo-commit-unstage", category:"Undo", title:"Undo last commit and unstage everything", problem:"Undo the commit and put changes back as unstaged edits.", danger:"safe", needs:[], keywords:"mixed reset uncommit unstage",
   build:()=>({commands:["git reset HEAD~1","git status"],steps:["Mixed reset: commit removed, changes stay in your files but unstaged."]})},
 { id:"discard-file", category:"Undo", title:"Discard changes in one file", problem:"Throw away local edits to a single file and restore the committed version.", danger:"destructive", needs:["file"], keywords:"discard checkout restore file revert changes",
   build:i=>({commands:[`git restore ${i.file}`],steps:["Restores the file to the last committed version."],warning:"Uncommitted edits in this file are permanently lost."})},
 { id:"discard-all", category:"Undo", title:"Discard ALL local changes", problem:"Reset the whole working tree to the last commit. Clean slate.", danger:"destructive", needs:[], keywords:"discard all hard reset clean working tree",
   build:()=>({commands:["git reset --hard HEAD","git clean -fd"],steps:["Hard reset discards edits to tracked files.","Clean removes untracked files and folders."],warning:"Everything uncommitted is permanently deleted. There is no undo."})},
 { id:"unstage-file", category:"Undo", title:"Unstage a file (keep edits)", problem:"You ran git add on a file by mistake but want to keep editing it.", danger:"safe", needs:["file"], keywords:"unstage remove index add",
   build:i=>({commands:[`git restore --staged ${i.file}`],steps:["Removes the file from the staging area; your edits stay untouched."]})},
 { id:"amend-message", category:"Undo", title:"Fix the last commit message", problem:"Typo in the commit message you just wrote (not pushed yet).", danger:"caution", needs:["message"], keywords:"amend message typo edit commit",
   build:i=>({commands:[`git commit --amend -m "${q(i.message)}"`],steps:["Rewrites the last commit with the new message."],warning:"Only amend commits you have not pushed (or that nobody else has pulled)."})},
 { id:"amend-add-file", category:"Undo", title:"Add a forgotten file to last commit", problem:"You committed, then realised one file was left out.", danger:"caution", needs:["file"], keywords:"amend forgotten file add last commit",
   build:i=>({commands:[`git add ${i.file}`,"git commit --amend --no-edit"],steps:["Stages the forgotten file, then folds it into the previous commit, keeping its message."]})},
 { id:"revert-commit", category:"Undo", title:"Safely undo a pushed commit", problem:"The bad commit is already pushed and shared — undo it without rewriting history.", danger:"safe", needs:["commit"], keywords:"revert pushed shared public undo",
   build:i=>({commands:[`git revert ${i.commit}`,"git push"],steps:["Creates a new commit that reverses the bad one — safe for shared branches."]})},
 { id:"new-branch", category:"Branches", title:"Create and switch to a new branch", problem:"Start work on a feature branch from where you are now.", danger:"safe", needs:["branch"], keywords:"create branch switch checkout feature",
   build:i=>({commands:[`git switch -c ${i.branch}`],steps:["Creates the branch and switches to it in one command."]})},
 { id:"delete-branch", category:"Branches", title:"Delete a local branch", problem:"Clean up a branch that has already been merged.", danger:"caution", needs:["branch"], keywords:"delete branch cleanup merged",
   build:i=>({commands:[`git branch -d ${i.branch}`],steps:["-d only deletes if the branch is fully merged — Git protects unmerged work."],warning:"Use -D only if you are sure the unmerged commits can be thrown away."})},
 { id:"rename-branch", category:"Branches", title:"Rename the current branch", problem:"Give the branch you are on a better name.", danger:"safe", needs:["branch"], keywords:"rename branch name",
   build:i=>({commands:[`git branch -m ${i.branch}`],steps:["Renames the current branch locally. If it was pushed, push the new name and delete the old remote branch."]})},
 { id:"merge-branch", category:"Branches", title:"Merge a branch into current", problem:"Bring another branch's work into the branch you are on.", danger:"caution", needs:["branch"], keywords:"merge integrate combine",
   build:i=>({commands:[`git merge ${i.branch}`],steps:["Merges the named branch into your current branch.","If conflicts appear: edit the marked files, git add them, then git commit."]})},
 { id:"stash", category:"Stash & Save", title:"Stash work and switch context", problem:"Half-finished work, but you urgently need a clean tree for something else.", danger:"safe", needs:[], keywords:"stash save wip switch context",
   build:()=>({commands:["git stash push -m \"work in progress\"","git stash list"],steps:["Shelves tracked changes (add -u to include untracked files) and cleans your tree."]})},
 { id:"stash-pop", category:"Stash & Save", title:"Bring stashed work back", problem:"Restore your most recent stash and remove it from the list.", danger:"caution", needs:[], keywords:"stash pop restore apply",
   build:()=>({commands:["git stash pop"],steps:["Applies the latest stash. If it conflicts, fix files then drop the stash manually."]})},
 { id:"wip-commit", category:"Stash & Save", title:"Save everything as a WIP commit", problem:"Quick checkpoint of all changes, including new files.", danger:"safe", needs:[], keywords:"wip commit checkpoint save all",
   build:()=>({commands:["git add -A","git commit -m \"wip: checkpoint\""],steps:["Stages everything and commits it. Undo later with a soft reset."]})},
 { id:"undo-n-commits", category:"History", title:"Go back N commits, keep changes", problem:"Uncommit several commits at once but keep all the work.", danger:"caution", needs:["count"], keywords:"reset soft multiple commits back",
   build:i=>({commands:[`git reset --soft HEAD~${Math.max(1,i.count)}`,"git status"],steps:[`Moves HEAD back ${Math.max(1,i.count)} commit(s); all changes stay staged.`]})},
 { id:"cherry-pick", category:"History", title:"Copy one commit to this branch", problem:"You need a single fix from another branch, not the whole branch.", danger:"caution", needs:["commit"], keywords:"cherry pick copy single commit",
   build:i=>({commands:[`git cherry-pick ${i.commit}`],steps:["Applies that commit's changes as a new commit on your current branch."]})},
 { id:"interactive-rebase", category:"History", title:"Squash / reword recent commits", problem:"Clean up your last few commits before opening a pull request.", danger:"caution", needs:["count"], keywords:"rebase interactive squash reword cleanup",
   build:i=>({commands:[`git rebase -i HEAD~${Math.max(2,i.count)}`],steps:["Opens an editor: change pick to squash/fixup/reword, save, and follow the prompts."],warning:"Never rebase commits that are already pushed and shared."})},
 { id:"find-bug-bisect", category:"History", title:"Find which commit broke it (bisect)", problem:"It worked before, it's broken now — binary-search history for the culprit.", danger:"safe", needs:["commit"], keywords:"bisect find bug broken commit search",
   build:i=>({commands:["git bisect start",`git bisect bad HEAD`,`git bisect good ${i.commit}`,"# test each step, then: git bisect good  OR  git bisect bad","git bisect reset"],steps:["Git checks out midpoints; you mark each good or bad until the first bad commit is found."]})},
 { id:"push-branch", category:"Remote", title:"Push a new branch and track it", problem:"First push of a local branch so pull/push work without arguments.", danger:"safe", needs:["branch","remote"], keywords:"push upstream track new branch origin",
   build:i=>({commands:[`git push -u ${i.remote} ${i.branch}`],steps:["Pushes the branch and sets its upstream tracking branch."]})},
 { id:"force-push-safe", category:"Remote", title:"Force-push safely after rebase/amend", problem:"You rewrote your own branch and must update the remote — without clobbering others.", danger:"destructive", needs:["branch","remote"], keywords:"force push lease rebase amend",
   build:i=>({commands:[`git push --force-with-lease ${i.remote} ${i.branch}`],steps:["--force-with-lease refuses if someone else pushed in the meantime — much safer than --force."],warning:"Only force-push branches that are yours alone."})},
 { id:"sync-fork", category:"Remote", title:"Sync a fork with upstream", problem:"Bring your fork up to date with the original repository.", danger:"caution", needs:["branch"], keywords:"fork upstream sync update",
   build:i=>({commands:["git remote add upstream <original-repo-url>","git fetch upstream",`git switch ${i.branch}`,`git merge upstream/${i.branch}`,"git push"],steps:["Adds the original repo as 'upstream', fetches it, merges into your branch, and pushes. Skip line 1 if upstream already exists."]})},
 { id:"recover-deleted-branch", category:"Recovery", title:"Recover a deleted branch / lost commit", problem:"You deleted a branch or reset too far. The commits are probably still in the reflog.", danger:"safe", needs:["branch"], keywords:"reflog recover deleted lost restore branch",
   build:i=>({commands:["git reflog",`# find the commit hash, then:`,`git branch ${i.branch} <hash-from-reflog>`],steps:["Reflog remembers where HEAD has been for ~90 days.","Recreate the branch pointing at the lost commit hash."]})},
 { id:"abort-merge", category:"Recovery", title:"Abort a merge / rebase gone wrong", problem:"Conflicts everywhere and you want to bail out back to safety.", danger:"safe", needs:[], keywords:"abort merge rebase conflict cancel",
   build:()=>({commands:["git merge --abort","# or, during a rebase:","git rebase --abort"],steps:["Returns you to exactly where you were before the merge/rebase started."]})},
 { id:"who-changed", category:"History", title:"Who changed this line, and when?", problem:"Blame a file line-by-line to find the author and commit.", danger:"safe", needs:["file"], keywords:"blame who changed line author",
   build:i=>({commands:[`git blame ${i.file}`,`git log --oneline --follow -- ${i.file}`],steps:["Blame shows author + commit per line; log --follow tracks the file even through renames."]})},
 { id:"undo-pull", category:"Recovery", title:"Undo a bad pull / merge commit", problem:"You just pulled and everything broke — go back to before the pull.", danger:"destructive", needs:[], keywords:"undo pull merge orig head reset",
   build:()=>({commands:["git reset --hard ORIG_HEAD"],steps:["ORIG_HEAD points to where you were before the pull/merge."],warning:"Discards the merge and any uncommitted changes. Commit or stash first if needed."})},
];
export const DANGER_META: Record<Danger,{label:string;cls:string;dot:string}> = {
 safe:{label:"Safe",cls:"bg-emerald-100 text-emerald-800",dot:"bg-emerald-500"},
 caution:{label:"Caution",cls:"bg-amber-100 text-amber-800",dot:"bg-amber-500"},
 destructive:{label:"Destructive",cls:"bg-red-100 text-red-800",dot:"bg-red-500"},
};
export function searchScenarios(qry:string, cat:string){
 const t=qry.trim().toLowerCase();
 return SCENARIOS.filter(s=>(cat==="All"||s.category===cat)&&(!t||`${s.title} ${s.problem} ${s.keywords} ${s.category}`.toLowerCase().includes(t)));
}
