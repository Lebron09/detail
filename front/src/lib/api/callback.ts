import { apiClient } from './client';

export const requestCallback = async (data: { name: string; phone: string }) => {
    try {
        return await apiClient.post<{ status: string }>('/amocrm/callback-request', data);
    } catch (error) {
        console.warn('API request for callback failed:', error);
        throw error;
    }
};
