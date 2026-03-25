

interface EnvConfig {

    apiUrl: string;
    apiTimeout: number;
    useMockData: boolean;


    enableAnalytics: boolean;
    enableDebugMode: boolean;


    appName: string;
    appUrl: string;
}

function getEnvVar(key: string, defaultValue?: string): string {
    const value = process.env[key] ?? defaultValue;
    if (value === undefined) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}

function getEnvBool(key: string, defaultValue: boolean = false): boolean {
    const value = process.env[key];
    if (value === undefined) return defaultValue;
    return value === 'true' || value === '1';
}

function getEnvNumber(key: string, defaultValue: number): number {
    const value = process.env[key];
    if (value === undefined) return defaultValue;
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? defaultValue : parsed;
}


export const env: EnvConfig = {

    apiUrl: process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'development' ? 'http://localhost:4000/api' : 'https://api.technohaos.by/api'),
    apiTimeout: getEnvNumber('NEXT_PUBLIC_API_TIMEOUT', 10000),
    useMockData: true, // getEnvBool('NEXT_PUBLIC_USE_MOCK_DATA', false),


    enableAnalytics: getEnvBool('NEXT_PUBLIC_ENABLE_ANALYTICS', false),
    enableDebugMode: getEnvBool('NEXT_PUBLIC_DEBUG_MODE', process.env.NODE_ENV === 'development'),


    appName: getEnvVar('NEXT_PUBLIC_APP_NAME', 'Perfect Look'),
    appUrl: getEnvVar('NEXT_PUBLIC_APP_URL', 'https://detailing.local'),
};


export const isServer = typeof window === 'undefined';


export const isDev = process.env.NODE_ENV === 'development';


export const isProd = process.env.NODE_ENV === 'production';
