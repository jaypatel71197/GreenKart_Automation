// utils/logger.js
const ts = () => new Date().toISOString();

const format = (level, msg, ctx) => {
  const json = ctx && Object.keys(ctx).length ? ' ' + JSON.stringify(ctx) : '';
  return `[${ts()}] ${level.toUpperCase()} ${msg}${json}`;
};

export function createLogger(base = {}) {
  const out = (level, msg, ctx = {}) => {
    const merged = { ...base, ...ctx };
    const line = format(level, msg, merged);
    (console[level] || console.log)(line);
  };
  const api = {
    info:  (msg, ctx) => out('info', msg, ctx),
    warn:  (msg, ctx) => out('warn', msg, ctx),
    error: (msg, ctx) => out('error', msg, ctx),
    debug: (msg, ctx) => out('debug', msg, ctx),
    // Create a scoped logger that always includes these fields
    child: (extra = {}) => createLogger({ ...base, ...extra }),
    // Replace/override base fields for this logger instance
    setBase: (nextBase = {}) => { Object.assign(base, nextBase); }
  };
  return api;
}

// Project-level default logger; you can seed global fields here if desired.
export const projectLogger = createLogger({
  app: 'Automation',
  module: 'Core',
  env: process.env.ENV || 'dev'
});
