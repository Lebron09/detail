# Гайд по компонентам

Этот документ описывает структуру и правила создания компонентов в проекте.

## Структура компонентов

```
components/
├── home/          # Компоненты главной страницы
├── catalog/       # Компоненты каталога
├── layout/        # Шапка/подвал
├── ui/            # Переиспользуемые UI компоненты
└── delivery/      # Компоненты доставки
```

## Типы компонентов

### 1. Page Components (страницы)
**Расположение:** `src/app/*/page.tsx`

Отвечают за:
- Загрузку данных
- SEO метаданные
- Компоновку блоков страницы

```tsx
// src/app/catalog/page.tsx
export default function CatalogPage() {
    return (
        <main className="container">
            <FiltersSidebar />
            <ProductGrid />
        </main>
    );
}
```

### 2. Feature Components (функциональные)
**Расположение:** `src/components/home/`, `src/components/catalog/`

Крупные блоки со своей логикой:

```tsx
// src/components/home/FeaturedProducts.tsx
'use client';

import { useEffect, useState } from 'react';
import { getFeaturedProducts } from '@/lib/api';
import { ProductCard } from '@/components/catalog/ProductCard';
import styles from './FeaturedProducts.module.css';

export const FeaturedProducts = () => {
    const [products, setProducts] = useState([]);
    
    useEffect(() => {
        getFeaturedProducts().then(setProducts);
    }, []);
    
    return (
        <section className={styles.section}>
            <h2>Хиты продаж</h2>
            <div className={styles.grid}>
                {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
        </section>
    );
};
```

### 3. UI Components (переиспользуемые)
**Расположение:** `src/components/ui/`

Базовые элементы интерфейса:

```tsx
// src/components/ui/Button.tsx
interface ButtonProps {
    children: React.ReactNode;
    variant?: 'primary' | 'secondary' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    onClick?: () => void;
    disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    ...props
}) => {
    return (
        <button 
            className={`${styles.btn} ${styles[variant]} ${styles[size]}`}
            {...props}
        >
            {children}
        </button>
    );
};
```

## Правила именования

### Файлы

| Тип | Формат | Пример |
|-----|--------|--------|
| Компонент | PascalCase.tsx | `ProductCard.tsx` |
| Стили | PascalCase.module.css | `ProductCard.module.css` |
| Хук | camelCase.ts | `useProducts.ts` |
| Утилита | camelCase.ts | `formatters.ts` |

### Компоненты

```tsx
// ✅ Правильно
export const ProductCard: React.FC<ProductCardProps> = () => {};

// ❌ Неправильно
export default function productCard() {}
```

### CSS классы

```css
/* ✅ Правильно - camelCase */
.productCard { }
.addToCartBtn { }
.priceOld { }

/* ❌ Неправильно */
.product-card { }
.add_to_cart_btn { }
```

## Паттерны

### Client-side компонент

```tsx
'use client';  // Обязательно для хуков и интерактивности

import { useState, useCallback } from 'react';
```

### Мемоизация

```tsx
import { memo } from 'react';

const ProductCardComponent: React.FC<Props> = ({ product }) => {
    // ...
};

export const ProductCard = memo(ProductCardComponent);
```

### Композиция

```tsx
// Составной компонент
<ProductCard>
    <ProductCard.Image />
    <ProductCard.Title />
    <ProductCard.Price />
</ProductCard>
```

## Ключевые компоненты

### ProductCard
**Путь:** `src/components/catalog/ProductCard.tsx`

Карточка товара с:
- Изображение
- Бейджи (Хит, Новинка, Скидка)
- Цена и старая цена
- Рейтинг
- Кнопки: В корзину, Сравнение, Избранное

### FiltersSidebar
**Путь:** `src/components/catalog/FiltersSidebar.tsx`

Боковая панель фильтров:
- Категории
- Ценовой диапазон (слайдер)
- Бренды
- Наличие

### QuickViewModal
**Путь:** `src/components/catalog/QuickViewModal.tsx`

Модальное окно быстрого просмотра товара.

### Header / Footer
**Путь:** `src/components/layout/`

Шапка и подвал сайта.

## Контексты

### CartContext
Управление корзиной:
```tsx
const { cartItems, addToCart, removeFromCart, cartTotal } = useCart();
```

### CompareContext
Сравнение товаров:
```tsx
const { compareItems, addToCompare, isInCompare } = useCompare();
```

### WishlistContext
Избранное:
```tsx
const { wishlistItems, addToWishlist, isInWishlist } = useWishlist();
```

## Работа с API

```tsx
// Используйте готовые функции из lib/api
import { getProducts, getProductById } from '@/lib/api';

// В компоненте
const products = await getProducts({ category: 'tv', limit: 10 });
```

## Чеклист нового компонента

- [ ] Создать `.tsx` файл с компонентом
- [ ] Создать `.module.css` для стилей
- [ ] Типизировать props через `interface`
- [ ] Добавить `'use client'` если нужна интерактивность
- [ ] Добавить экспорт if needed в `index.ts`
- [ ] Добавить `aria-label` для интерактивных элементов
