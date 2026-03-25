# Technohaos Backend

Backend API for the Technohaos e-commerce platform, built with NestJS.

## 🛠 Tech Stack

- **Framework:** [NestJS](https://nestjs.com/)
- **Database:** PostgreSQL
- **ORM:** [Prisma](https://www.prisma.io/)
- **Caching:** Redis
- **Queue:** BullMQ
- **Logging:** Pino
- **File Storage:** DigitalOcean Spaces (S3-compatible)
- **CRM:** AmoCRM
- **Scraper:** Puppeteer (Onliner.by parser)
- **Documentation:** Swagger / OpenAPI

## 📋 Prerequisites

- Node.js (v18 or later)
- npm or yarn
- Docker & Docker Compose (optional, for running DB/Redis)

## 🚀 Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd "technohaos-backend"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy the example environment file and fill in your values.
   ```bash
   cp .env.example .env
   ```

## ⚙️ Configuration

Ensure your `.env` file has the correct credentials. Key variables include:

- `DATABASE_URL`: Connection string for PostgreSQL.
- `REDIS_URL`: Connection string for Redis.
- `JWT_SECRET` / `JWT_REFRESH_SECRET`: Secrets for authentication tokens.
- `DO_SPACES_*`: DigitalOcean Spaces credentials for file storage.
- `AMOCRM_*`: AmoCRM OAuth credentials.
- `ZOOMOS_API_KEY`: Zoomos pricelist API key.
- `ALLOWED_ORIGINS`: Comma-separated CORS allowed origins.

See `.env.example` for all available options.

## 🏃 Running the App

### Using Docker (Recommended for DB & Redis)

Start PostgreSQL and Redis services:
```bash
docker-compose up -d postgres redis
```

### Local Development

1. **Run migrations:**
   ```bash
   npx prisma migrate dev
   ```

2. **Start the application:**
   ```bash
   # Development mode
   npm run start:dev

   # Watch mode
   npm run start:watch
   ```

The API will be available at `http://localhost:3000`.

### Full Docker Setup

To run the entire stack (App + DB + Redis) in Docker:
```bash
docker-compose up -d
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📚 API Documentation

Swagger UI available at `http://localhost:3000/docs` when `NODE_ENV != production`.

## 🏗 Project Structure

- `src/` - Application source code
  - `auth/` - Authentication logic
  - `common/` - Shared utilities, guards, and decorators
  - `prisma/` - Database connection module
  - `products/`/`categories/`/`orders/` - Feature modules
- `prisma/` - Prisma schema and migrations
- `test/` - End-to-end tests

## 📄 License

[UNLICENSED](LICENSE)
