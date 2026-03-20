import { getConfig } from "./config.js";
import type { LLMProvider } from "../types.js";
import { createLogger } from "./logger.js";
import { parseCalls } from "./parser.js";
import { execCommand } from "./fs.js";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface ToolCallResult {
  command: string;
  output: string;
  err: string;
}

export async function chat(
  messages: LLMMessage[],
  providerName?: string,
): Promise<LLMResponse> {
  const config = getConfig();
  const provider = config.providers.find(
    (p) => p.name === (providerName ?? config.defaultProvider),
  ) as LLMProvider;

  if (!provider) {
    throw new Error(`Provider ${providerName} not found`);
  }

  const bodyModel = {
    model: provider.model,
    messages,
    max_tokens: provider.maxTokens,
    temperature: provider.temperature,
  };

  console.log(
    "LLM CALL:",
    `${provider.baseUrl}/chat/completions`,
    provider.model,
    // bodyModel,
  );

  const response = await fetch(`${provider.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(provider.apiKey
        ? { Authorization: `Bearer ${provider.apiKey}` }
        : {}),
    },
    body: JSON.stringify(bodyModel),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`LLM API error: ${response.status}\n${error}`);
  }

  const data = (await response.json()) as {
    choices: Array<{ message: { content: string } }>;
    usage?: {
      prompt_tokens: number;
      completion_tokens: number;
      total_tokens: number;
      cost: number;
    };
  };

  console.log(
    "LLM response:",
    data.choices.length,
    `In: ${data.usage?.prompt_tokens}`,
    `Out: ${data.usage?.completion_tokens}`,
    `${data.usage?.cost}$`,
  );

  return {
    content: data.choices[0]?.message?.content ?? "",
    usage: data.usage
      ? {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens,
        }
      : undefined,
  };
}

export async function executeCalls(
  calls: ReturnType<typeof parseCalls>,
): Promise<ToolCallResult[]> {
  const logger = createLogger("[tool]");

  const results: ToolCallResult[] = [];

  for (const call of calls) {
    logger.debug(`Executing: ${call.command} ${call.args}`);
    const result = execCommand(`${call.command} ${call.args}`);
    if (result.status !== 0) {
      logger.error(
        `Command failed (${result.status}): ${call.command} ${call.args}`,
      );
      if (result.stderr) logger.error(result.stderr);
      if (result.stdout) logger.debug(result.stdout);

      results.push({
        command: `${call.command} ${call.args}`,
        output: result.stdout,
        err: result.stderr,
      });
    } else {
      logger.debug(`Command output:\n${result.stdout}`);

      results.push({
        command: `${call.command} ${call.args}`,
        output: result.stdout,
        err: "",
      });
    }
  }

  return results;
}

export async function llmCall(
  messages: LLMMessage[],
  description: string,
): Promise<[LLMResponse, ToolCallResult[] | null]> {
  const log = createLogger("[LLM]");
  log.debug(description);

  const response = await chat(messages);
  const calls = parseCalls(response.content);

  if (calls.length > 0) {
    const callsResult = await executeCalls(calls);
    return [response, callsResult];
  }

  return [response, null];
}
