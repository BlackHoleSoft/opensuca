import { buildSystemPrompt, loadAgentPrompt, buildMessages } from '../lib/context.js';
import { chat } from '../lib/llm.js';
import { parseCalls } from '../lib/parser.js';
import { readText, writeText, readJSON, resolveProjectPath } from '../lib/fs.js';
import { logger, createLogger } from '../lib/logger.js';
import type { LLMMessage, LLMResponse } from '../lib/llm.js';
import type { TasksMap } from '../types.js';

function extractJSON(text: string): TasksMap | null {
  const tasksMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?"task-\d+"[\s\S]*?\})\s*```/);
  if (tasksMatch) {
    try {
      return JSON.parse(tasksMatch[1]) as TasksMap;
    } catch {
      const directMatch = text.match(/\{[\s\S]*?"task-\d+"[\s\S]*?\}/);
      if (directMatch) {
        try {
          return JSON.parse(directMatch[0]) as TasksMap;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

export async function runPlan(projectName: string): Promise<void> {
  const log = createLogger('[PLAN]');

  log.info(`Generating tasks for project: ${projectName}`);

  const planPath = resolveProjectPath(projectName, 'plan.md');
  const planContent = readText(planPath);
  log.debug(`Plan content loaded (${planContent.length} chars)`);

  const systemPrompt = buildSystemPrompt();
  const planPrompt = loadAgentPrompt('plan_agent');

  const context = `## PROJECT\n${projectName}\n\n## PLAN\n${planContent}`;
  const messages: LLMMessage[] = buildMessages(systemPrompt, planPrompt, context);

  const response = await chat(messages);

  const tasks = extractJSON(response.content);
  if (!tasks) {
    log.error('Failed to extract tasks JSON from LLM response');
    log.debug(`Response:\n${response.content}`);
    throw new Error('Invalid tasks format');
  }

  const tasksPath = resolveProjectPath(projectName, 'tasks.json');
  writeText(tasksPath, JSON.stringify(tasks, null, 2));

  log.success(`Generated ${Object.keys(tasks).length} tasks`);
  log.success(`Tasks saved to docs/${projectName}/tasks.json`);
}
