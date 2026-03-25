export const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
        case 'DELIVERED':
        case 'COMPLETED':
            return 'success';
        case 'PROCESSING':
        case 'SHIPPED':
            return 'info';
        case 'CANCELLED':
        case 'REFUNDED':
            return 'error';
        case 'PENDING':
        case 'NEW':
        default:
            return 'warning';
    }
};

export const getStatusLabel = (status: string): string => {
    switch (status?.toUpperCase()) {
        case 'DELIVERED': return 'Доставлен';
        case 'COMPLETED': return 'Выполнен';
        case 'PROCESSING': return 'В обработке';
        case 'SHIPPED': return 'Передан в доставку';
        case 'CANCELLED': return 'Отменен';
        case 'REFUNDED': return 'Возврат';
        case 'PENDING': return 'Ожидает оплаты';
        case 'NEW': return 'Новый';
        default: return status;
    }
};
