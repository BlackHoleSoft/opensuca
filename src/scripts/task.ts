import {
  buildSystemPrompt,
  loadAgentPrompt,
  buildMessages,
} from "../lib/context.js";
import { llmCall } from "../lib/llm.js";
import {
  readText,
  writeText,
  readJSON,
  writeJSON,
  ensureDir,
  fileExists,
  resolveProjectPath,
} from "../lib/fs.js";
import { createLogger } from "../lib/logger.js";
import { getConfig } from "../lib/config.js";
import type { LLMMessage, LLMResponse } from "../lib/llm.js";
import type { TasksMap, TaskInfo } from "../types.js";

export async function runTask(
  projectName: string,
  taskKey: string,
  task: TaskInfo,
): Promise<boolean> {
  //   const config = getConfig();
  //   const log = createLogger(`[TASK-${taskKey}]`);
  //   const taskDir = resolveProjectPath(projectName, taskKey);
  //   const maxRetries = config.maxRetries;

  //   log.info(`Starting task: ${task.name}`);
  //   ensureDir(taskDir);

  //   const systemPrompt = buildSystemPrompt();
  //   const taskPrompt = loadAgentPrompt('task_agent');
  //   const codePrompt = loadAgentPrompt('task_code_agent');
  //   const reviewPrompt = loadAgentPrompt('task_review_agent');
  //   const checkPrompt = loadAgentPrompt('task_check_agent');

  //   const taskContext = `## TASK\n${JSON.stringify(task, null, 2)}`;

  //   const descriptionMessages: LLMMessage[] = buildMessages(systemPrompt, taskPrompt, taskContext);
  //   await llmCall(descriptionMessages, 'Describing task');

  //   const descriptionFile = resolveProjectPath(projectName, taskKey, 'description.md');
  //   const descContent = readText(descriptionFile).trim();

  //   const codeContext = `
  // ## TASK DESCRIPTION
  // ${descContent}

  // ## TASK INFO
  // Name: ${task.name}
  // Key: ${taskKey}
  // `;
  //   const codeMessages: LLMMessage[] = buildMessages(systemPrompt, codePrompt, codeContext);

  //   let retries = 0;
  //   while (retries < maxRetries) {
  //     retries++;
  //     log.info(`Code iteration ${retries}/${maxRetries}`);

  //     const codeResponse = await llmCall(codeMessages, 'Writing/implementing code');

  //     const reviewFile = resolveProjectPath(projectName, taskKey, 'review.md');
  //     if (fileExists(reviewFile)) {
  //       const reviewContent = readText(reviewFile);
  //       codeMessages.push({ role: 'system', content: `## REVIEW FIXES NEEDED\n${reviewContent}` });
  //     }

  //     const reviewMessages: LLMMessage[] = buildMessages(
  //       systemPrompt,
  //       reviewPrompt,
  //       codeContext + `\n\n## CODE\n${codeResponse.content}`
  //     );
  //     const reviewResponse = await llmCall(reviewMessages, 'Reviewing code');
  //     writeText(reviewFile, reviewResponse.content);

  //     const checkMessages: LLMMessage[] = buildMessages(
  //       systemPrompt,
  //       checkPrompt,
  //       codeContext + `\n\n## CODE\n${codeResponse.content}`
  //     );
  //     const checkResponse = await llmCall(checkMessages, 'Checking tests');

  //     if (checkResponse.content.includes('done.md') || checkResponse.content.includes('DONE')) {
  //       const doneFile = resolveProjectPath(projectName, taskKey, 'done.md');
  //       writeText(doneFile, checkResponse.content);
  //       log.success(`Task ${taskKey} completed`);
  //       return true;
  //     }

  //     log.warn('Tests not passing, repeating...');
  //   }

  //   log.error(`Task ${taskKey} failed after ${maxRetries} retries`);
  return false;
}

export async function runDev(projectName: string): Promise<void> {
  const log = createLogger("[DEV]");

  log.info(`Starting dev for project: ${projectName}`);

  const tasksPath = resolveProjectPath(projectName, "tasks.json");
  const tasks = readJSON<TasksMap>(tasksPath);

  for (const [taskKey, task] of Object.entries(tasks)) {
    if (task.status === "done") {
      log.info(`Skipping ${taskKey} (already done)`);
      continue;
    }

    task.status = "wip";
    writeJSON(resolveProjectPath(projectName, "tasks.json"), tasks);

    const success = await runTask(projectName, taskKey, task);

    if (success) {
      task.status = "done";
    } else {
      task.status = "fail";
    }
    writeJSON(resolveProjectPath(projectName, "tasks.json"), tasks);

    if (!success) {
      log.error(`Task ${taskKey} failed, stopping`);
      break;
    }
  }

  log.success("Dev run complete");
}
