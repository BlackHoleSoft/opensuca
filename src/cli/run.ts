import { loadConfig } from '../lib/config.js';
import { cmdQuiz } from '../commands/quiz.js';
import { cmdPlan } from '../commands/plan.js';
import { cmdDev } from '../commands/dev.js';
import { cmdLlm } from '../commands/llm.js';
import { cmdChat } from '../commands/chat.js';

export async function run(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0] ?? 'help';
  const subArgs = args.slice(1);

  loadConfig();

  switch (command) {
    case 'quiz':
      await cmdQuiz(subArgs);
      break;
    case 'plan':
      await cmdPlan(subArgs);
      break;
    case 'dev':
      await cmdDev(subArgs);
      break;
    case 'llm':
      await cmdLlm(subArgs);
      break;
    case 'chat':
      await cmdChat(subArgs);
      break;
    case 'help':
    default:
      console.log('Usage: suca <command> [args]');
      console.log('');
      console.log('Commands:');
      console.log('  quiz "<task>"  - Clarify task with user');
      console.log('  plan [project] - Generate tasks from plan.md');
      console.log('  dev  [project] - Execute tasks');
      console.log('  help            - Show this help');
      break;
  }
}
