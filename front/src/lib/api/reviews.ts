import { apiClient } from './client';
import { env } from '../env';



export interface Review {
    id: number;
    productId: number;
    author: string;
    rating: number;
    text: string;
    createdAt: string;
    isVerified: boolean;
    likes?: number;
    dislikes?: number;
}

export interface CreateReviewDto {
    productId: number;
    author: string;
    email: string;
    rating: number;
    text: string;
}

export interface ReviewsResponse {
    data: Review[];
    total: number;
    averageRating: number;
}


const mockReviews: Review[] = [
    {
        id: 1,
        productId: 1,
        author: 'Марк Зайцев',
        rating: 5,
        text: 'Отличный телевизор! Качество изображения просто потрясающее, звук тоже радует.',
        createdAt: '2025-01-10T10:00:00Z',
        isVerified: true,
        likes: 12,
        dislikes: 1,
    },
    {
        id: 2,
        productId: 1,
        author: 'Карина Сёмина',
        rating: 4,
        text: 'Хороший товар за свои деньги. Доставка была быстрой.',
        createdAt: '2025-01-08T14:30:00Z',
        isVerified: true,
        likes: 8,
        dislikes: 0,
    },
    {
        id: 3,
        productId: 2,
        author: 'Мария Иванова',
        rating: 5,
        text: 'Очень довольна покупкой! Рекомендую всем.',
        createdAt: '2025-01-05T09:15:00Z',
        isVerified: true,
        likes: 5,
        dislikes: 0,
    },
];


export async function getProductReviews(productId: number): Promise<ReviewsResponse> {
    if (env.useMockData) {
        const productReviews = mockReviews.filter(r => r.productId === productId);
        const averageRating = productReviews.length > 0
            ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
            : 0;

        return {
            data: productReviews,
            total: productReviews.length,
            averageRating,
        };
    }

    try {
        return await apiClient.get<ReviewsResponse>(`/products/${productId}/reviews`);
    } catch (error) {
        console.warn(`API request for reviews of product ${productId} failed, falling back to mock data:`, error);
        const productReviews = mockReviews.filter(r => r.productId === productId);
        const averageRating = productReviews.length > 0
            ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
            : 0;

        return {
            data: productReviews,
            total: productReviews.length,
            averageRating,
        };
    }
}


export async function createReview(reviewData: CreateReviewDto): Promise<Review> {
    if (env.useMockData) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return {
            id: Date.now(),
            productId: reviewData.productId,
            author: reviewData.author,
            rating: reviewData.rating,
            text: reviewData.text,
            createdAt: new Date().toISOString(),
            isVerified: false,
            likes: 0,
            dislikes: 0,
        };
    }

    return apiClient.post<Review>(`/products/${reviewData.productId}/reviews`, reviewData);
}


export async function likeReview(reviewId: number): Promise<void> {
    if (env.useMockData) {
        return;
    }
    await apiClient.post(`/reviews/${reviewId}/like`, {});
}


export async function dislikeReview(reviewId: number): Promise<void> {
    if (env.useMockData) {
        return;
    }
    await apiClient.post(`/reviews/${reviewId}/dislike`, {});
}
