import { isDev } from './env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
    [key: string]: unknown;
}

interface LogEntry {
    level: LogLevel;
    message: string;
    timestamp: string;
    context?: LogContext;
}

const LOG_LEVELS: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};


const MIN_LEVEL: LogLevel = isDev ? 'debug' : 'info';

function shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[MIN_LEVEL];
}

function formatMessage(entry: LogEntry): string {
    const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}]`;
    return `${prefix} ${entry.message}`;
}

function createLogEntry(level: LogLevel, message: string, context?: LogContext): LogEntry {
    return {
        level,
        message,
        timestamp: new Date().toISOString(),
        context,
    };
}


export const logger = {
    debug(message: string, context?: LogContext) {
        if (!shouldLog('debug')) return;
        const entry = createLogEntry('debug', message, context);
        console.debug(formatMessage(entry), context || '');
    },

    info(message: string, context?: LogContext) {
        if (!shouldLog('info')) return;
        const entry = createLogEntry('info', message, context);
        console.info(formatMessage(entry), context || '');
    },

    warn(message: string, context?: LogContext) {
        if (!shouldLog('warn')) return;
        const entry = createLogEntry('warn', message, context);
        console.warn(formatMessage(entry), context || '');
    },

    error(message: string, error?: Error | unknown, context?: LogContext) {
        if (!shouldLog('error')) return;
        const entry = createLogEntry('error', message, {
            ...context,
            error: error instanceof Error ? {
                name: error.name,
                message: error.message,
                stack: error.stack
            } : error,
        });
        
        console.error(formatMessage(entry), entry.context);
    },

    
    child(defaultContext: LogContext) {
        return {
            debug: (message: string, context?: LogContext) =>
                logger.debug(message, { ...defaultContext, ...context }),
            info: (message: string, context?: LogContext) =>
                logger.info(message, { ...defaultContext, ...context }),
            warn: (message: string, context?: LogContext) =>
                logger.warn(message, { ...defaultContext, ...context }),
            error: (message: string, error?: Error | unknown, context?: LogContext) =>
                logger.error(message, error, { ...defaultContext, ...context }),
        };
    },

    
    time(label: string) {
        const start = performance.now();
        return {
            end: (context?: LogContext) => {
                const duration = performance.now() - start;
                logger.debug(`${label} completed`, { ...context, durationMs: duration.toFixed(2) });
            },
        };
    },
};
