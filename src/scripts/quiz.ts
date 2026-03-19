import * as readline from 'node:readline';
import { buildSystemPrompt, loadAgentPrompt, buildMessages } from '../lib/context.js';
import { chat } from '../lib/llm.js';
import { parseCalls, extractQuizAsk, removeCallsFromText } from '../lib/parser.js';
import { readText, writeText, ensureDir, resolveProjectPath } from '../lib/fs.js';
import { logger, createLogger } from '../lib/logger.js';
import { getConfig } from '../lib/config.js';
import type { LLMMessage } from '../lib/llm.js';

function askUser(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise(resolve => {
    rl.question(`\n❓ ${question}\n> `, answer => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

export async function runQuiz(userTask: string): Promise<string> {
  const config = getConfig();
  const log = createLogger('[QUIZ]');

  const projectName = `${config.projectPrefix}-1`;
  const projectDir = resolveProjectPath(projectName);
  ensureDir(projectDir);

  log.info(`Starting quiz for project: ${projectName}`);
  log.info(`Task: ${userTask}`);

  const systemPrompt = buildSystemPrompt();
  const quizPrompt = loadAgentPrompt('quiz_agent');

  const initialContext = `## USER TASK\n${userTask}`;
  const messages: LLMMessage[] = buildMessages(systemPrompt, quizPrompt, initialContext);

  let planContent = '';
  let planStarted = false;
  let iterations = 0;
  const maxIterations = 20;

  while (iterations < maxIterations) {
    iterations++;
    log.debug(`Iteration ${iterations}`);

    const response = await chat(messages);

    if (config.debug) {
      log.debug(`LLM response:\n${response.content}`);
    }

    const quizQuestion = extractQuizAsk(response.content);
    if (quizQuestion) {
      const answer = await askUser(quizQuestion);
      messages.push({ role: 'assistant', content: response.content });
      messages.push({ role: 'user', content: answer });
      continue;
    }

    if (!planStarted) {
      const cleaned = removeCallsFromText(response.content);
      if (cleaned.includes('# ') || cleaned.includes('## ')) {
        planStarted = true;
        planContent = cleaned;
        messages.push({ role: 'assistant', content: response.content });
        messages.push({
          role: 'user',
          content: 'Понятно, сохрани план в docs/' + projectName + '/plan.md и заверши работу.'
        });
        continue;
      }
    }

    if (response.content.includes('docs/' + projectName + '/plan.md')) {
      planContent = removeCallsFromText(response.content);
      break;
    }

    messages.push({ role: 'assistant', content: response.content });
  }

  if (iterations >= maxIterations) {
    log.warn('Max iterations reached');
  }

  if (planContent) {
    writeText(resolveProjectPath(projectName, 'plan.md'), planContent);
    log.success(`Plan saved to docs/${projectName}/plan.md`);
  }

  return projectName;
}
