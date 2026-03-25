# API Documentation for Backend Integration

This document describes the API endpoints expected by the TechnoHaos frontend.

## Base Configuration

The frontend expects the API at:
- **Development**: `http://localhost:4000/api` (or configured via `NEXT_PUBLIC_API_URL`)
- **Production**: `https://api.technohaos.by`

### Switching from Mock to Real API

Set in `.env.local`:
```env
NEXT_PUBLIC_USE_MOCK_DATA=false
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

---

## Endpoints

### Products

#### GET /products
Get paginated list of products with optional filters.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category slug |
| `brand` | string | Filter by brand name |
| `minPrice` | number | Minimum price |
| `maxPrice` | number | Maximum price |
| `inStock` | boolean | Only in-stock products |
| `search` | string | Search in title and product code |
| `sortBy` | string | Sort field: `price`, `rating`, `newest`, `popularity` |
| `sortOrder` | string | `asc` or `desc` |
| `page` | number | Page number (1-indexed) |
| `limit` | number | Items per page (default: 10) |
| `isHit` | boolean | Featured products only |
| `isNew` | boolean | New arrivals only |
| `onSale` | boolean | Products with discount |

**Response:**
```json
{
  "data": [Product],
  "total": 150,
  "page": 1,
  "limit": 10,
  "totalPages": 15
}
```

#### GET /products/:id
Get single product by ID.

**Response:** `Product` object

---

### Product Object Schema

```typescript
interface Product {
  id: number;
  title: string;
  price: number;
  oldPrice?: number;  
  discount?: number;         // Percentage (e.g., 15 for 15%)
  image: string;             // Full URL to image
  category: string;          // Category slug
  productCode: string;       // SKU
  rating: number;            // 1-5
  reviewCount: number;
  installmentPrice?: number; // Monthly payment
  installmentMonths?: number;
  inStock: boolean;
  isHit?: boolean;           // Featured
  isNew?: boolean;           // New arrival
  hasVideo?: boolean;
  specs: ProductSpecs;
}

interface ProductSpecs {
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
  [key: string]: any;        // Additional specs
}
```

---

### Categories

#### GET /categories
Get all categories.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Телевизоры",
    "slug": "tv",
    "image": "https://...",
    "productCount": 45,
    "parentId": null
  }
]
```

#### GET /categories/:slug
Get category by slug.

---

### Orders

#### POST /orders
Create a new order.

**Request Body:**
```json
{
  "items": [
    {
      "productId": 1,
      "quantity": 2,
      "price": 999.99
    }
  ],
  "customer": {
    "name": "Иван Иванов",
    "email": "ivan@example.com",
    "phone": "+375291234567"
  },
  "deliveryAddress": {
    "city": "Минск",
    "street": "ул. Примерная",
    "building": "10",
    "apartment": "25",
    "zipCode": "220000"
  },
  "paymentMethod": "card",
  "comment": "Позвонить за час до доставки"
}
```

**Response:**
```json
{
  "id": "order_123",
  "orderNumber": "TH-ABC123",
  "items": [...],
  "total": 1999.98,
  "status": "pending",
  "createdAt": "2025-01-18T10:00:00Z",
  "updatedAt": "2025-01-18T10:00:00Z"
}
```

#### GET /orders/:id
Get order details by ID.

#### GET /orders/status/:orderNumber
Get order status for tracking.

**Response:**
```json
{
  "orderNumber": "TH-ABC123",
  "status": "processing",
  "statusText": "Заказ обрабатывается",
  "estimatedDelivery": "2025-01-21",
  "trackingNumber": "BY123456789"
}
```

#### DELETE /orders/:id
Cancel an order.

---

### Reviews

#### GET /products/:productId/reviews
Get reviews for a product.

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "productId": 1,
      "author": "Марк Зайцев",
      "rating": 5,
      "text": "Отличный товар!",
      "createdAt": "2025-01-10T10:00:00Z",
      "isVerified": true,
      "likes": 12,
      "dislikes": 1
    }
  ],
  "total": 15,
  "averageRating": 4.5
}
```

#### POST /products/:productId/reviews
Create a review.

**Request Body:**
```json
{
  "productId": 1,
  "author": "Иван",
  "email": "ivan@example.com",
  "rating": 5,
  "text": "Отличный товар!"
}
```

#### POST /reviews/:reviewId/like
Like a review.

#### POST /reviews/:reviewId/dislike
Dislike a review.

---

## Error Responses

All errors should follow this format:

```json
{
  "status": 404,
  "message": "Product not found",
  "code": "PRODUCT_NOT_FOUND"
}
```

### Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## CORS Configuration

The backend should allow requests from:
- `http://localhost:3000` (development)
- `https://technohaos.by` (production)

---

## Authentication (Future)

When implementing user authentication, use Bearer tokens:

```
Authorization: Bearer <jwt_token>
```

Protected endpoints:
- `POST /orders` (guest checkout allowed)
- `GET /orders/:id` (only own orders)
- `POST /reviews` (optional auth for verified badge)
