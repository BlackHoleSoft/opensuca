import { runDev } from '../scripts/task.js';
import { getConfig } from '../lib/config.js';
import { resolveProjectPath, fileExists } from '../lib/fs.js';

export async function cmdDev(args: string[]): Promise<void> {
  const config = getConfig();
  const projectName = args[0] ?? `${config.projectPrefix}-1`;

  const tasksPath = resolveProjectPath(projectName, 'tasks.json');
  if (!fileExists(tasksPath)) {
    console.error(`Tasks not found: ${tasksPath}`);
    console.error('Run "suca plan" first');
    process.exit(1);
  }

  await runDev(projectName);
  console.log(`\nDev complete.`);
}
