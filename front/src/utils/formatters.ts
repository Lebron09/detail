
export function formatPrice(price: number, currency: string = 'BYN'): string {
    return `${price.toLocaleString('ru-RU')} ${currency}`;
}


export function formatInstallmentPrice(price: number, currency: string = 'BYN'): string {
    return `от ${price.toFixed(2)} ${currency}/мес`;
}


export function calculateDiscount(oldPrice: number, newPrice: number): number {
    return Math.round(((oldPrice - newPrice) / oldPrice) * 100);
}


export function pluralize(
    count: number,
    one: string,
    few: string,
    many: string
): string {
    const absCount = Math.abs(count);
    const mod10 = absCount % 10;
    const mod100 = absCount % 100;

    if (mod100 >= 11 && mod100 <= 19) {
        return `${count} ${many}`;
    }

    if (mod10 === 1) {
        return `${count} ${one}`;
    }

    if (mod10 >= 2 && mod10 <= 4) {
        return `${count} ${few}`;
    }

    return `${count} ${many}`;
}


export function formatPhoneNumber(value: string): string {
    const digits = value.replace(/\D/g, '');

    if (digits.length === 0) return '';
    if (digits.length <= 3) return `+${digits}`;
    if (digits.length <= 5) return `+${digits.slice(0, 3)} (${digits.slice(3)}`;
    if (digits.length <= 8) return `+${digits.slice(0, 3)} (${digits.slice(3, 5)}) ${digits.slice(5)}`;
    if (digits.length <= 10)
        {return `+${digits.slice(0, 3)} (${digits.slice(3, 5)}) ${digits.slice(5, 8)}-${digits.slice(8)}`;}
    return `+${digits.slice(0, 3)} (${digits.slice(3, 5)}) ${digits.slice(5, 8)}-${digits.slice(8, 10)}-${digits.slice(10, 12)}`;
}


export function truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return `${text.slice(0, maxLength - 3)}...`;
}


export function getProductUrl(productId: number): string {
    return `/catalog/${productId}`;
}


export function debounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<T>) => {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        timeoutId = setTimeout(() => {
            func(...args);
        }, wait);
    };
}
