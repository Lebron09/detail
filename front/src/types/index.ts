
export interface Category {
    id: number;
    name: string;
    image?: string | null;
    slug?: string;
}

export interface Product {
    id: number;
    title: string;
    price: number;
    oldPrice?: number;
    discount?: number;
    image: string;
    images?: string[];
    category: Category;
    productCode: string;
    description?: string;


    rating: number;
    reviewCount: number;


    installmentPrice?: number;
    installmentMonths?: number;


    inStock: boolean;


    isHit?: boolean;
    isNew?: boolean;
    hasVideo?: boolean;

    specs: ProductSpecs;
    groupId?: string | null;
    variants?: Product[];
    complementaryProducts?: Product[];
    updatedAt?: string | Date;
}


export interface ProductSpecs {
    diagonal?: string;
    resolution?: string;
    smartTv?: boolean;
    year: number;
    brand?: string;
    color?: string;
    weight?: string;
    warranty?: string;
    memory?: string;
    processor?: string;
    nfc?: boolean;
    [key: string]: string | number | boolean | undefined;
}


export interface AddonOption {
    id: number;
    groupId: number;
    title: string;
    description?: string | null;
    priceType: 'FIXED' | 'PERCENTAGE';
    priceValue: number;
    isDefault: boolean;
    isRecommended: boolean;
    isActive: boolean;
    order: number;
}

export interface AddonGroup {
    id: number;
    title: string;
    type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE';
    displayType: 'ACCORDION' | 'CHIPS';
    isRequired: boolean;
    isActive: boolean;
    order: number;
    options: AddonOption[];
}

export interface CartAddon {
    addonOptionId: number;
    title: string;
    price: number;
}

export interface CartItem {
    product: Product;
    quantity: number;
    addons?: CartAddon[];
}


export interface TimeLeft {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
}


export interface FormFieldState {
    value: string;
    error?: string;
    touched: boolean;
}


export interface FilterOptions {
    categories: string[];
    brands: string[];
    priceRange: {
        min: number;
        max: number;
    };
    inStockOnly: boolean;
    onSaleOnly: boolean;
}


export interface Vehicle {
    id: string;
    brand: string;
    model: string;
    year: number;
}

export interface User {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: 'user' | 'admin';
    avatar?: string;
    addresses: Address[];
    vehicles?: Vehicle[];
}

export interface Address {
    id: number;
    city: string;
    street: string;
    building: string;
    apartment?: string;
    isDefault: boolean;
}

export interface LoginCredentials {
    email: string;
    password?: string;
}

export interface RegisterCredentials {
    name: string;
    email: string;
    phone: string;
    password?: string;
}

export interface Review {
    id: number;
    productId: number;
    author: string;
    rating: number;
    text: string;
    date: string;
    pros?: string;
    cons?: string;
}
