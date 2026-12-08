const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 } as const;
type Level = Exclude<keyof typeof LEVELS, 'silent'>;
type Fields = Record<string, unknown>;

function isLevel(value: string | undefined): value is keyof typeof LEVELS {
  return value !== undefined && value in LEVELS;
}

function threshold() {
  const configured = process.env.LOG_LEVEL;
  return LEVELS[isLevel(configured) ? configured : 'info'];
}

function serialise(value: unknown): unknown {
  if (value instanceof Error)
    return { name: value.name, message: value.message, stack: value.stack };
  return value;
}

function write(level: Level, message: string, fields: Fields = {}) {
  if (LEVELS[level] < threshold()) return;
  const entries = Object.entries(fields).map(([key, value]) => [key, serialise(value)]);
  const line = JSON.stringify({
    time: new Date().toISOString(),
    level,
    msg: message,
    ...Object.fromEntries(entries)
  });
  if (LEVELS[level] >= LEVELS.warn) process.stderr.write(`${line}\n`);
  else process.stdout.write(`${line}\n`);
}

export const logger = {
  debug: (message: string, fields?: Fields) => write('debug', message, fields),
  info: (message: string, fields?: Fields) => write('info', message, fields),
  warn: (message: string, fields?: Fields) => write('warn', message, fields),
  error: (message: string, fields?: Fields) => write('error', message, fields)
};
