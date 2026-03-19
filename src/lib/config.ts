import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { SUCAConfig } from '../types.js';

let _config: SUCAConfig | null = null;

export function loadConfig(configPath?: string): SUCAConfig {
  if (_config) return _config;
  const path = configPath ?? resolve(process.cwd(), 'opensuca.json');
  const raw = readFileSync(path, 'utf-8');
  _config = JSON.parse(raw) as SUCAConfig;
  return _config;
}

export function getConfig(): SUCAConfig {
  if (!_config) return loadConfig();
  return _config;
}
