import * as readline from "readline";
import {
  buildSystemPrompt,
  loadAgentPrompt,
  buildMessages,
} from "../lib/context.js";
import { chat } from "../lib/llm.js";
import {
  parseCalls,
  extractQuizAsk,
  removeCallsFromText,
} from "../lib/parser.js";
import {
  readText,
  writeText,
  ensureDir,
  resolveProjectPath,
} from "../lib/fs.js";
import { logger, createLogger } from "../lib/logger.js";
import { getConfig } from "../lib/config.js";
import type { LLMMessage } from "../lib/llm.js";
import { getCurrentProject } from "../lib/project.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askUser(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(`\n❓ ${question}\n> `, (answer) => {
      resolve(answer);
    });
  });
}

export async function runQuiz(userTask: string): Promise<string> {
  const config = getConfig();
  const log = createLogger("[QUIZ]");

  const project = getCurrentProject();

  const projectName = project.name;
  const projectDir = resolveProjectPath(project.dir);
  ensureDir(projectDir);

  log.info(`Starting quiz for project: ${projectName}`);
  log.info(`User task: ${userTask}`);

  const systemPrompt = buildSystemPrompt();
  const quizPrompt = loadAgentPrompt("quiz_agent");

  const initialContext = `USER TASK:\n${userTask}\n`;
  const messages: LLMMessage[] = buildMessages(
    systemPrompt,
    quizPrompt,
    initialContext,
  );

  let planContent = "";
  let iterations = 0;
  const maxIterations = config.quizMaxIterations || 20;

  const questions: {
    question: string;
    answer: string;
  }[] = [];

  while (iterations < maxIterations) {
    iterations++;
    log.debug(`Iteration ${iterations}`);

    const response = await chat(messages);

    log.debug(`LLM response:\n${response.content}`);

    const quizQuestion = extractQuizAsk(response.content);
    if (quizQuestion) {
      const answer = await askUser(quizQuestion);
      messages.push({ role: "assistant", content: response.content });
      messages.push({ role: "user", content: answer });

      questions.push({
        question: quizQuestion,
        answer,
      });

      continue;
    }

    messages.push({ role: "assistant", content: response.content });

    messages.push({
      role: "user",
      content: "Если нет больше вопросов, ответь одним словом: DONE",
    });
    const doneResponse = await chat(messages);
    messages.push({ role: "assistant", content: doneResponse.content });

    if (!doneResponse.content.includes("DONE")) {
      continue;
    }

    messages.push({
      role: "assistant",
      content:
        "Отлично. Напиши в ответе содержимое итогового плана в формате .md",
    });

    const planResponse = await chat(messages);
    planContent = planResponse.content;

    if (planContent) {
      const checkMessages = buildMessages(
        `Промежуточный план проекта ${projectName}:\n${planContent}\n\nСписок ответов пользователя:\n${JSON.stringify(questions)}\n\nВ ответе сформируй итоговый план в формате md`,
      );
      const checkResponse = await chat(checkMessages);

      if (checkResponse.content) {
        planContent = checkResponse.content;
      }
    }

    break;
  }

  console.log("Questions:", questions);

  if (iterations >= maxIterations) {
    log.warn("Max iterations reached");
  }

  if (planContent) {
    writeText(resolveProjectPath(projectName, "docs", "plan.md"), planContent);
    log.success(`Plan saved to ${projectDir}/docs/plan.md`);
  } else {
    log.error("Plan was not created");
  }

  return projectName;
}
