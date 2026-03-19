import { buildMessages, buildSystemPrompt } from "../lib/context.js";
import { llmCall, LLMMessage } from "../lib/llm.js";

export async function cmdLlm(args: string[]): Promise<void> {
  const userTask = args[0] ?? `Поприветствуй пользователя`;

  console.log("user task:", userTask);

  const systemPrompt = buildSystemPrompt();

  const descriptionMessages: LLMMessage[] = buildMessages(
    systemPrompt + "\n\n" + userTask,
  );
  const [resp] = await llmCall(descriptionMessages, "call LLM");

  console.log("LLM says:", resp.content);

  console.log(`\nLLM exit.`);
}
