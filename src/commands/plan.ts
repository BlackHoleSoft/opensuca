import { runPlan } from '../scripts/plan.js';
import { getConfig } from '../lib/config.js';
import { resolveProjectPath, fileExists } from '../lib/fs.js';

export async function cmdPlan(args: string[]): Promise<void> {
  const config = getConfig();
  const projectName = args[0] ?? `${config.projectPrefix}-1`;

  const planPath = resolveProjectPath(projectName, 'plan.md');
  if (!fileExists(planPath)) {
    console.error(`Plan not found: ${planPath}`);
    console.error('Run "suca quiz" first');
    process.exit(1);
  }

  await runPlan(projectName);
  console.log(`\nPlan complete. Tasks: docs/${projectName}/tasks.json`);
  console.log('Next: npm run dev:task');
}
