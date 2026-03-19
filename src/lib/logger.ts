import { getConfig } from './config.js';

type LogLevel = 'info' | 'warn' | 'error' | 'debug' | 'success';

const LEVEL_ICONS: Record<LogLevel, string> = {
  info: 'ℹ️',
  warn: '⚠️',
  error: '❌',
  debug: '🔍',
  success: '✅',
};

class Logger {
  private prefix: string;

  constructor(prefix: string = '[SUCA]') {
    this.prefix = prefix;
  }

  private log(level: LogLevel, message: string, ...args: unknown[]): void {
    const config = getConfig();
    if (level === 'debug' && !config.debug) return;

    const icon = LEVEL_ICONS[level];
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
    console.log(`${timestamp} ${icon} ${this.prefix} ${message}`, ...args);
  }

  info(message: string, ...args: unknown[]): void {
    this.log('info', message, ...args);
  }

  warn(message: string, ...args: unknown[]): void {
    this.log('warn', message, ...args);
  }

  error(message: string, ...args: unknown[]): void {
    this.log('error', message, ...args);
  }

  debug(message: string, ...args: unknown[]): void {
    this.log('debug', message, ...args);
  }

  success(message: string, ...args: unknown[]): void {
    this.log('success', message, ...args);
  }
}

export const logger = new Logger();

export function createLogger(prefix: string): Logger {
  return new Logger(prefix);
}
