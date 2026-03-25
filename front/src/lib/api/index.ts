


export { apiClient, ApiClientError, type ApiError } from './client';


export {
    getProducts,
    getProductById,
    searchProducts,
    getProductsByCategory,
    getFeaturedProducts,
    getNewProducts,
    getSaleProducts,
    type GetProductsParams,
    type PaginatedResponse,
} from './products';


export {
    getCategories,
    getCategoryBySlug,
    type Category,
} from './categories';


export {
    createOrder,
    getOrderById,
    getOrderStatus,
    cancelOrder,
    type Order,
    type OrderItem,
    type CreateOrderDto,
    type OrderStatusResponse,
} from './orders';


export {
    getProductReviews,
    createReview,
    likeReview,
    dislikeReview,
    type Review,
    type CreateReviewDto,
    type ReviewsResponse,
} from './reviews';


export {
    getSpecsConfig,
    compareProducts,
    type SpecsConfigResponse,
    type SpecMetaEntry,
    type CompareResult,
    type CompareRow,
    type CompareProductSummary,
} from './specs';
