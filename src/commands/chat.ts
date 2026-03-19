import readline from "readline";
import { buildMessages, buildSystemPrompt } from "../lib/context.js";
import { llmCall, LLMMessage } from "../lib/llm.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const readLine: (text: string) => Promise<string> = (text) => {
  return new Promise((resolve) => {
    rl.question(text, (answer) => {
      resolve(answer.trim());
    });
  });
};

export async function cmdChat(args: string[]): Promise<void> {
  let userInput = "Привет";

  const systemPrompt = buildSystemPrompt();
  const messages: LLMMessage[] = buildMessages(systemPrompt + "\n\n");

  while (!!userInput && userInput !== "exit()") {
    messages.push({
      role: "user",
      content: userInput,
    });

    const simpleCall = async () => {
      const [resp, calls] = await llmCall(messages, "call LLM");

      console.log("AGENT:\n", resp.content);

      messages.push({
        role: "assistant",
        content: resp.content,
      });

      return [resp, calls] as const;
    };

    let [resp, calls] = await simpleCall();

    while (calls && calls.length > 0) {
      messages.push({
        role: "user",
        content: `Посмотри на результаты выполнения команд:\n${JSON.stringify(calls)}`,
      });
      [resp, calls] = await simpleCall();
    }

    userInput = await readLine("USER:\n");
  }

  console.log(`\nChat exit.`);
  process.exit(0);
}
