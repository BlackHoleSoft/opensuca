export interface ProjectConfig {
  name: string;
  path: string;
}

export interface LLMProvider {
  name: string;
  baseUrl: string;
  apiKey?: string;
  model: string;
  maxTokens: number;
  temperature: number;
}

export interface SUCAConfig {
  projectPrefix: string;
  maxRetries: number;
  debug: boolean;
  providers: LLMProvider[];
  defaultProvider: string;
}

export interface TaskInfo {
  name: string;
  description: string;
  status: TaskStatus;
}

export type TaskStatus = 'open' | 'wip' | 'done' | 'fail';

export interface TasksMap {
  [key: string]: TaskInfo;
}

export interface Plan {
  title: string;
  description: string;
  tasks: TasksMap;
}
