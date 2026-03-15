interface LogEntry {
  level: 'info' | 'warn' | 'error';
  message: string;
  timestamp: string;
  userId?: string;
  requestId?: string;
  metadata?: Record<string, unknown>;
}

class Logger {
  private log(entry: LogEntry) {
    const logString = JSON.stringify({
      ...entry,
      timestamp: new Date().toISOString()
    });
    
    if (entry.level === 'error') {
      console.error(logString);
    } else if (entry.level === 'warn') {
      console.warn(logString);
    } else {
      console.log(logString);
    }
  }
  
  info(message: string, metadata?: Record<string, unknown>) {
    this.log({ level: 'info', message, timestamp: '', metadata });
  }
  
  warn(message: string, metadata?: Record<string, unknown>) {
    this.log({ level: 'warn', message, timestamp: '', metadata });
  }
  
  error(message: string, error?: Error, metadata?: Record<string, unknown>) {
    this.log({
      level: 'error',
      message,
      timestamp: '',
      metadata: {
        ...metadata,
        error: error ? {
          name: error.name,
          message: error.message,
          stack: error.stack
        } : undefined
      }
    });
  }
  
  apiError(
    endpoint: string,
    error: Error,
    userId?: string,
    requestData?: unknown
  ) {
    this.error(`API Error: ${endpoint}`, error, {
      userId,
      endpoint,
      requestData: process.env.NODE_ENV === 'development' ? requestData : undefined
    });
  }
}

export const logger = new Logger();