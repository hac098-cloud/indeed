import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { applicationStore } from './db.js';
import { IndeedWorkflow } from './indeed.js';

const [command,arg] = process.argv.slice(2);
const workflow = new IndeedWorkflow();
const prompt = async (message:string) => { const rl=createInterface({input,output}); await rl.question(message); rl.close(); };

try {
  if (command === 'login') {
    await workflow.captureLogin();
    await prompt('Create/sign in to your own Indeed account and complete all verification. Press Enter here when the account page is fully loaded...');
    await workflow.close(true); console.log('Encrypted session saved.');
  } else if (command === 'discover') {
    const jobs=await workflow.discover(Number(arg??3)); await workflow.close(true); console.table(jobs);
  } else if (command === 'run') {
    await workflow.open(); const jobs=applicationStore.resumable().filter(j=>j.status!=='manual_action_required').slice(0,Number(arg??3));
    for(const job of jobs) console.log(await workflow.apply(job)); await workflow.close(true);
  } else if (command === 'resume') {
    const jobs=applicationStore.resumable().filter(j=>j.status==='manual_action_required'); await workflow.open(false);
    await prompt('Complete the verification shown in the browser. Press Enter only when it is finished...');
    for(const job of jobs) console.log(await workflow.apply(job)); await workflow.close(true);
  } else if (command === 'status') console.table(applicationStore.list());
  else console.log('Usage: npm run workflow -- <login|discover [limit]|run [limit]|resume|status>');
} catch(error) { console.error(error instanceof Error?error.message:error); await workflow.close(true).catch(()=>undefined); process.exitCode=1; }
