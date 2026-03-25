# TechnoHaos Frontend 🚀

E-commerce платформа нового поколения для продажи бытовой техники и электроники. Проект построен на современном стеке технологий с фокусом на производительность, SEO и UX.

![Tech Stack](https://img.shields.io/badge/Stack-Next.js_16_|_React_19_|_TypeScript-blue)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyour-org%2Ftechnohaos-front)

---

## � Оглавление
1. [Быстрый старт](#-быстрый-старт)
2. [Архитектура](#-архитектура)
3. [Структура проекта](#-структура-проекта)
4. [Ключевые концепции](#-ключевые-концепции)
5. [Разработка](#-разработка)

---

## ⚡ Быстрый старт

### Требования
- **Node.js**: v18.17.0 или выше
- **Package Manager**: Yarn (рекомендуется) или npm

### Установка

```bash
# 1. Клонирование репозитория
git clone https://github.com/your-org/technohaos-front.git
cd technohaos-front

# 2. Установка зависимостей
yarn install

# 3. Настройка окружения
cp .env.example .env.local
# (Опционально) Отредактируйте .env.local для подключения к реальному API

# 4. Запуск dev-сервера
yarn dev
```

Приложение будет доступно по адресу: http://localhost:3000

---

## 🏗 Архитектура

Проект построен на **Next.js App Router** и использует гибридный подход к рендерингу (SSR + Client Components).

### Технологический стек
- **Framework**: Next.js 16.1 (App Router, Turbopack)
- **UI Library**: React 19, Tailwind CSS v4
- **State Management**:
  - *Server State*: React Server Components (RSC) + Fetch API
  - *Client State*: React Context (`src/context/`)
  - *Persistent State*: Custom `useLocalStorage` hooks
- **Form Handling**: Formik + Yup
- **Animation**: Framer Motion
- **Icons**: Lucide React

### Потоки данных
1. **Server Components** получают данные напрямую из API (`src/lib/api`) во время рендеринга.
2. **Client Components** используют Context для интерактива (Корзина, Избранное) и SWR-подобные паттерны для клиентского фетчинга.
3. **Mock Data Mode**: Проект поддерживает работу без бэкенда через флаг `NEXT_PUBLIC_USE_MOCK_DATA=true`.

---

## 📂 Структура проекта

Мы используем Feature-Sliced Design (упрощенный) для организации кода:

```bash
src/
├── app/                  # Next.js App Router (страницы и layouts)
│   ├── auth/             # Страницы авторизации (login, register)
│   ├── catalog/          # Динамические маршруты каталога ([...slug])
│   ├── (checkout)/       # Группировка маршрутов оформления заказа
│   └── layout.tsx        # Корневой лейаут (Header, Footer, Providers)
│
├── components/           # UI компоненты
│   ├── ui/               # Базовые атомы (Button, Input, Modal)
│   ├── catalog/          # Компоненты специфичные для каталога (Card, Filters)
│   ├── home/             # Секции главной страницы (Hero, Features)
│   └── layout/           # Глобальные блоки (Header, MegaMenu, Footer)
│
├── context/              # React Context (Global Client State)
│   ├── CartContext.tsx       # Логика корзины (add/remove/total)
│   ├── AuthContext.tsx       # Авторизация пользователя
│   └── CompareContext.tsx    # Сравнение товаров
│
├── hooks/                # Кастомные хуки
│   ├── useProducts.ts        # Фильтрация и поиск товаров
│   └── useLocalStorage.ts    # SSR-safe работа с localStorage
│
├── lib/                  # Утилиты и конфигурации
│   ├── api/              # Клиент API и типизированные запросы
│   ├── logger.ts         # Централизованный логгер (вместо console.log)
│   └── env.ts            # Валидация переменных окружения
│
└── types/                # TypeScript определения (Interfaces, Enums)
```

---

## 🔑 Ключевые концепции

### 1. API Слой (`src/lib/api`)
Весь обмен данными с бэкендом инкапсулирован в модули. Не делайте `fetch` напрямую в компонентах.
```typescript
import { getProducts } from '@/lib/api/products';
const data = await getProducts({ category: 'tv' });

### 2. UI Kit (`src/components/ui`)
Мы используем собственные переиспользуемые компоненты, стилизованные через Tailwind.
- Используйте `<Button variant="primary">`, а не `<button className="...">`.
- Все базовые компоненты поддерживают пропсы доступности (a11y).

### 3. Адаптивность
Дизайн реализован по принципу **Mobile First**.
- Базовые стили для мобильных устройств.
- `md:`, `lg:`, `xl:` префиксы для планшетов и десктопов.

---

## 💻 Разработка

### Команды
- `yarn dev`: Запуск локального сервера (с Hot Reload).
- `yarn build`: Продакшн сборка (автоматическая оптимизация).
- `yarn lint`: Проверка кода линтером (ESLint).
- `yarn start`: Запуск собранного приложения.

### Правила написания кода
- **Naming**: PascalCase для компонентов (`ProductCard.tsx`), camelCase для утилит (`formatPrice.ts`).
- **Imports**: Используйте алиасы `@/` (напр. `import Button from '@/components/ui/Button'`).
- **Types**: Строгая типизация. Избегайте `any`. Определяйте интерфейсы в `src/types`.
