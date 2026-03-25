import { env } from '../env';
import { logger } from '../logger';

export interface ApiError {
    status: number;
    message: string;
    code?: string;
}

export class ApiClientError extends Error {
    status: number;
    code?: string;

    constructor(message: string, status: number, code?: string) {
        super(message);
        this.name = 'ApiClientError';
        this.status = status;
        this.code = code;
    }
}

interface RequestOptions extends RequestInit {
    timeout?: number;
    retries?: number;
    retryDelay?: number;
    next?: { revalidate?: number | false; tags?: string[] };
}

const DEFAULT_TIMEOUT = env.apiTimeout;
const DEFAULT_RETRIES = 2;
const DEFAULT_RETRY_DELAY = 200;

async function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}


async function fetchWithTimeout(
    url: string,
    options: RequestInit,
    timeout: number
): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal,
        });
        return response;
    } finally {
        clearTimeout(timeoutId);
    }
}


class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    private async request<T>(
        endpoint: string,
        options: RequestOptions = {}
    ): Promise<T> {
        const {
            timeout = DEFAULT_TIMEOUT,
            retries = DEFAULT_RETRIES,
            retryDelay = DEFAULT_RETRY_DELAY,
            ...fetchOptions
        } = options;

        const url = `${this.baseUrl}${endpoint}`;
        const timer = logger.time(`API ${fetchOptions.method || 'GET'} ${endpoint}`);

        let lastError: Error | null = null;

        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                const baseOptions: RequestInit = {
                    ...fetchOptions,
                    headers: {
                        'Content-Type': 'application/json',
                        ...fetchOptions.headers,
                    },
                };

                if (!options.next && !baseOptions.cache) {
                    baseOptions.cache = 'no-store';
                }

                const response = await fetchWithTimeout(url, baseOptions, timeout);

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new ApiClientError(
                        errorData.message || `HTTP ${response.status}`,
                        response.status,
                        errorData.code
                    );
                }

                const data = await response.json();
                timer.end({ status: response.status });
                return data as T;
            } catch (error) {
                lastError = error instanceof Error ? error : new Error(String(error));


                if (error instanceof ApiClientError && error.status >= 400 && error.status < 500) {
                    throw error;
                }


                if (error instanceof Error && error.name === 'AbortError') {
                    throw new ApiClientError('Request timeout', 408);
                }


                if (attempt < retries) {
                    logger.warn(`API request failed, retrying...`, {
                        endpoint,
                        attempt: attempt + 1,
                        maxRetries: retries,
                        error: lastError.message,
                    });
                    await sleep(retryDelay * (attempt + 1));
                }
            }
        }

        logger.error('API request failed after all retries', lastError, { endpoint });
        throw lastError;
    }

    async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'GET' });
    }

    async post<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'POST',
            body: JSON.stringify(body),
        });
    }

    async put<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'PUT',
            body: JSON.stringify(body),
        });
    }

    async patch<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'PATCH',
            body: JSON.stringify(body),
        });
    }

    async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'DELETE' });
    }
}


export const apiClient = new ApiClient(env.apiUrl);
