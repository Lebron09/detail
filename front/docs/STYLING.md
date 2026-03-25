# Гайд по стилизации

## Технологии

- **CSS Modules** — изоляция стилей
- **CSS Variables** — дизайн токены
- **Mobile-first** — responsive подход

## CSS переменные

Глобальные переменные определены в `src/app/globals.css`:

```css
:root {
    /* Цвета */
    --primary: #FF6B00;
    --primary-hover: #E65C00;
    --primary-light: rgba(255, 107, 0, 0.1);
    
    --text-main: #1a1a1a;
    --text-secondary: #555;
    --text-muted: #888;
    
    --surface: #FFFFFF;
    --background: #FBEFE4;
    --border: #E5E5E5;
    --border-light: rgba(0, 0, 0, 0.04);
    
    --success: #2ED573;
    --error: #FF4757;
    --warning: #FFB800;
    
    /* Типографика */
    --font-sofia: 'Sofia Sans', sans-serif;
    --font-work: 'Work Sans', sans-serif;
    
    /* Тени */
    --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.06);
    --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.08);
    --shadow-lg: 0 10px 40px rgba(0, 0, 0, 0.1);
    
    /* Радиусы */
    --radius-sm: 8px;
    --radius-md: 16px;
    --radius-lg: 24px;
    --radius-xl: 32px;
    --radius-2xl: 60px;
    --radius-pill: 100px;
    --radius-large: 60px;
    
    /* Переходы */
    --transition-fast: 0.15s ease;
    --transition-normal: 0.3s ease;
    --transition-slow: 0.5s cubic-bezier(0.19, 1, 0.22, 1);
}
```

## Использование переменных

```css
/* ✅ Правильно */
.button {
    background: var(--primary);
    border-radius: var(--radius-pill);
    box-shadow: var(--shadow-md);
    transition: all var(--transition-normal);
}

/* ❌ Неправильно */
.button {
    background: #FF6B00;
    border-radius: 100px;
}
```

## CSS Modules

### Структура файлов

```
ComponentName/
├── ComponentName.tsx
└── ComponentName.module.css
```

### Импорт стилей

```tsx
import styles from './ComponentName.module.css';

export const ComponentName = () => (
    <div className={styles.wrapper}>
        <h2 className={styles.title}>Hello</h2>
    </div>
);
```

### Условные классы

```tsx
import clsx from 'clsx';

<button 
    className={clsx(
        styles.btn,
        isActive && styles.btnActive,
        size === 'lg' && styles.btnLarge
    )}
>
```

Или без библиотеки:

```tsx
<button 
    className={`${styles.btn} ${isActive ? styles.btnActive : ''}`}
>
```

## Именование классов

```css
/* Корневой элемент */
.section { }
.wrapper { }
.card { }

/* Дочерние элементы — camelCase */
.cardHeader { }
.cardTitle { }
.cardBody { }

/* Модификаторы */
.btnActive { }
.btnDisabled { }
.cardHovered { }

/* Состояния */
.isLoading { }
.hasError { }
```

## Responsive дизайн

### Брейкпоинты

| Имя | Значение | Устройства |
|-----|----------|------------|
| sm | 480px | Мобильные |
| md | 768px | Планшеты |
| lg | 1024px | Ноутбуки |
| xl | 1280px | Десктопы |
| 2xl | 1440px | Большие экраны |

### Mobile-first подход

```css
/* Базовые стили — мобильные */
.grid {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

/* Планшеты и выше */
@media (min-width: 768px) {
    .grid {
        flex-direction: row;
        flex-wrap: wrap;
    }
}

/* Десктопы */
@media (min-width: 1024px) {
    .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 24px;
    }
}
```

## Типичные паттерны

### Контейнер секции

```css
.section {
    padding: 60px 0;
    background: transparent;
}

.wrapper {
    background: linear-gradient(135deg, #FFFFFF 0%, #FFF9F5 50%, #FFFFFF 100%);
    border-radius: var(--radius-2xl);
    padding: 60px;
    box-shadow: var(--shadow-md);
    max-width: 1320px;
    margin: 0 auto;
}
```

### Кнопка с gradient

```css
.ctaButton {
    height: 56px;
    padding: 0 36px;
    border-radius: var(--radius-pill);
    background: linear-gradient(135deg, #FF6B00 0%, #FF8C42 100%);
    color: #FFF;
    border: none;
    font-weight: 700;
    cursor: pointer;
    transition: all var(--transition-slow);
    box-shadow: 0 8px 24px rgba(255, 107, 0, 0.3);
}

.ctaButton:hover {
    transform: translateY(-3px) scale(1.02);
    box-shadow: 0 16px 32px rgba(255, 107, 0, 0.4);
}
```

### Карточка с hover эффектом

```css
.card {
    background: white;
    border-radius: var(--radius-lg);
    padding: 24px;
    border: 1px solid var(--border-light);
    transition: all var(--transition-slow);
}

.card:hover {
    transform: translateY(-10px);
    box-shadow: var(--shadow-lg);
    border-color: transparent;
}
```

### Glassmorphism

```css
.floatingCard {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-radius: var(--radius-lg);
    border: 1px solid rgba(255, 255, 255, 0.8);
    box-shadow: var(--shadow-lg);
}
```

## Анимации

### Базовые переходы

```css
.element {
    transition: transform 0.3s ease, opacity 0.3s ease;
}
```

### Keyframe анимации

```css
@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.animated {
    animation: fadeIn 0.5s ease forwards;
}
```

### Framer Motion

```tsx
import { motion } from 'framer-motion';

<motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
>
```

## Чеклист стилей

- [ ] Использовать CSS переменные для цветов, теней, радиусов
- [ ] Следовать mobile-first подходу
- [ ] Использовать camelCase для классов
- [ ] Добавить hover/focus состояния для интерактивных элементов
- [ ] Проверить на разных размерах экрана
- [ ] Использовать `pointer-events: none` для декоративных элементов
