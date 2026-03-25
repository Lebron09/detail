import { apiClient } from './client';
import { env } from '../env';



export interface OrderItem {
    productId: number;
    quantity: number;
    price: number;
}

export interface CreateOrderDto {
    items: OrderItem[];
    customer: {
        name: string;
        email: string;
        phone?: string;
    };
    deliveryAddress?: {
        city: string;
        street: string;
        building: string;
        apartment?: string;
        zipCode?: string;
    };
    paymentMethod?: 'cash' | 'card' | 'installment';
    comment?: string;
}

export interface Order {
    id: string;
    orderNumber: string;
    items: OrderItem[];
    total: number;
    status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    createdAt: string;
    updatedAt: string;
}

export interface OrderStatusResponse {
    orderNumber: string;
    status: Order['status'];
    statusText: string;
    estimatedDelivery?: string;
    trackingNumber?: string;
}


export async function createOrder(orderData: CreateOrderDto): Promise<Order> {
    if (env.useMockData) {

        const mockOrder: Order = {
            id: `mock-${Date.now()}`,
            orderNumber: `TH-${Date.now().toString(36).toUpperCase()}`,
            items: orderData.items,
            total: orderData.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        await new Promise(resolve => setTimeout(resolve, 500));
        return mockOrder;
    }

    try {
        return await apiClient.post<Order>('/orders', orderData);
    } catch (error) {
        console.warn('API request to create order failed, falling back to mock data:', error);

        const mockOrder: Order = {
            id: `mock-${Date.now()}`,
            orderNumber: `TH-${Date.now().toString(36).toUpperCase()}`,
            items: orderData.items,
            total: orderData.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        return mockOrder;
    }
}


export async function getOrderById(orderId: string): Promise<Order | null> {
    if (env.useMockData) {
        
        return null;
    }

    try {
        return await apiClient.get<Order>(`/orders/${orderId}`);
    } catch {
        return null;
    }
}


export async function getOrderStatus(orderNumber: string): Promise<OrderStatusResponse | null> {
    if (env.useMockData) {
        
        await new Promise(resolve => setTimeout(resolve, 300));
        return {
            orderNumber,
            status: 'processing',
            statusText: 'Заказ обрабатывается',
            estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('ru-RU'),
        };
    }

    try {
        return await apiClient.get<OrderStatusResponse>(`/orders/status/${orderNumber}`);
    } catch {
        return null;
    }
}


export async function cancelOrder(orderId: string): Promise<boolean> {
    if (env.useMockData) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return true;
    }

    try {
        await apiClient.delete(`/orders/${orderId}`);
        return true;
    } catch {
        return false;
    }
}
