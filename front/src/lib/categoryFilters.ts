export interface CategoryFilterEntry {
  key: string;
  specKey?: string;
  label: string;
}

type CategoryFilterConfig = CategoryFilterEntry[];

const CATEGORY_FILTERS: Record<string, CategoryFilterConfig> = {
  smartphones: [
    { key: 'Платформа', label: 'Операционная система' },
    { key: 'Оперативная память', label: 'Оперативная память' },
    { key: 'Встроенная память', label: 'Встроенная память' },
    { key: 'Процессор', label: 'Процессор' },
    { key: 'Быстрая зарядка', label: 'Быстрая зарядка' },
    { key: 'Беспроводная зарядка', label: 'Беспроводная зарядка' },
    { key: 'COLOR', label: 'Цвет' },
    { key: 'NFC', label: 'NFC' },
  ],

  laptops: [
    { key: 'Оперативная память', label: 'Оперативная память' },
    { key: 'Встроенная память', label: 'SSD / Накопитель' },
    { key: 'Процессор', label: 'Процессор' },
    { key: 'Видеокарта', label: 'Видеокарта' },
    { key: 'Операционная система', label: 'Операционная система' },
    { key: 'Матрица', label: 'Тип матрицы' },
    { key: 'COLOR', label: 'Цвет' },
  ],

  tv: [
    { key: 'Диагональ', label: 'Диагональ' },
    { key: 'Разрешение', label: 'Разрешение' },
    { key: 'Smart', label: 'Smart TV' },
    { key: 'Частота', label: 'Частота обновления' },
    { key: 'Тип матрицы', label: 'Тип матрицы' },
    { key: 'HDR', label: 'HDR' },
    { key: 'COLOR', label: 'Цвет' },
  ],

  monitors: [
    { key: 'Диагональ', label: 'Диагональ' },
    { key: 'Разрешение', label: 'Разрешение' },
    { key: 'Частота', label: 'Частота обновления' },
    { key: 'Тип матрицы', label: 'Тип матрицы' },
    { key: 'Время отклика', label: 'Время отклика' },
    { key: 'HDR', label: 'HDR' },
    { key: 'Интерфейс', label: 'Интерфейсы' },
  ],

  'coffee-machines': [
    { key: 'Тип', label: 'Тип кофемашины' },
    { key: 'Давление', label: 'Давление (бар)' },
    { key: 'Капучинатор', label: 'Капучинатор' },
    { key: 'Объём', label: 'Объём бойлера' },
    { key: 'Мощность', label: 'Мощность (Вт)' },
    { key: 'COLOR', label: 'Цвет' },
  ],

  tablets: [
    { key: 'Платформа', label: 'Операционная система' },
    { key: 'Оперативная память', label: 'Оперативная память' },
    { key: 'Встроенная память', label: 'Встроенная память' },
    { key: 'Диагональ', label: 'Диагональ экрана' },
    { key: '4G', label: '4G / SIM' },
    { key: 'Беспроводная зарядка', label: 'Беспроводная зарядка' },
    { key: 'COLOR', label: 'Цвет' },
  ],

  'air-fryers': [
    { key: 'Мощность', label: 'Мощность (Вт)' },
    { key: 'Объём', label: 'Объём (л)' },
    { key: 'Режимы', label: 'Режимы приготовления' },
    { key: 'Управление', label: 'Управление' },
    { key: 'COLOR', label: 'Цвет' },
  ],

  motoblocks: [
    { key: 'Тип двигателя', label: 'Тип двигателя' },
    { key: 'Мощность', label: 'Мощность (л.с.)' },
    { key: 'Ширина захвата', label: 'Ширина захвата' },
    { key: 'Передачи', label: 'Передачи' },
  ],

  minitractors: [
    { key: 'Тип двигателя', label: 'Тип двигателя' },
    { key: 'Мощность', label: 'Мощность (л.с.)' },
    { key: 'Привод', label: 'Привод' },
    { key: 'Объём двигателя', label: 'Объём двигателя' },
  ],

  'electric-transport': [
    { key: 'Тип', label: 'Тип транспорта' },
    { key: 'Тип АКБ', label: 'Тип батареи' },
    { key: 'Мощность двигателя', label: 'Мощность двигателя' },
    { key: 'Пиковая мощность', label: 'Пиковая мощность' },
    { key: 'Пробег', label: 'Запас хода (км)' },
    { key: 'Максимальная скорость', label: 'Макс. скорость' },
    { key: 'Максимальная нагрузка', label: 'Макс. нагрузка' },
    { key: 'COLOR', label: 'Цвет' },
  ],

  robotcleaner: [
    { key: 'Мощность всасывания', label: 'Мощность всасывания' },
    { key: 'Тип навигации', label: 'Навигация' },
    { key: 'Влажная уборка', label: 'Влажная уборка' },
    { key: 'Голосовой помощник', label: 'Голосовой помощник' },
    { key: 'Время работы', label: 'Время работы' },
    { key: 'COLOR', label: 'Цвет' },
  ],

  processors: [
    { key: 'Платформа', label: 'Платформа' },
    { key: 'Ядра', label: 'Кол-во ядер' },
    { key: 'Частота', label: 'Базовая частота' },
    { key: 'Техпроцесс', label: 'Техпроцесс' },
    { key: 'TDP', label: 'TDP (Вт)' },
    { key: 'Встроенная графика', label: 'Встроенная графика' },
  ],
};

let _dynamicConfig: Record<string, CategoryFilterEntry[]> | null = null;
let _dynamicConfigLoading = false;
let _dynamicConfigLoaded = false;

async function loadDynamicConfig(): Promise<Record<string, CategoryFilterEntry[]>> {
  if (_dynamicConfigLoaded && _dynamicConfig !== null) return _dynamicConfig;
  if (_dynamicConfigLoading) return {};

  _dynamicConfigLoading = true;
  try {
    const env = (globalThis as any).__NEXT_PUBLIC_API_URL
      ?? process.env.NEXT_PUBLIC_API_URL
      ?? '';
    const apiUrl = env ? `${env}/api` : '';
    const res = await fetch(`${apiUrl}/settings`, { next: { revalidate: 60 } });
    if (!res.ok) return {};
    const data = await res.json();
    const raw = data?.categoryFilterConfig;
    if (raw) {
      _dynamicConfig = JSON.parse(raw) as Record<string, CategoryFilterEntry[]>;
    } else {
      _dynamicConfig = {};
    }
    _dynamicConfigLoaded = true;
    return _dynamicConfig;
  } catch {
    _dynamicConfig = {};
    return {};
  } finally {
    _dynamicConfigLoading = false;
  }
}


export function getCategoryFilterConfig(slug?: string): CategoryFilterConfig | null {
  if (!slug) return null;
  return CATEGORY_FILTERS[slug.toLowerCase()] ?? null;
}

export async function getCategoryFilterConfigAsync(slug?: string): Promise<CategoryFilterConfig | null> {
  if (!slug) return null;
  const dynamic = await loadDynamicConfig();
  const fromAdmin = dynamic[slug.toLowerCase()];
  if (fromAdmin && fromAdmin.length > 0) return fromAdmin;
  return CATEGORY_FILTERS[slug.toLowerCase()] ?? null;
}

export function applyCategoryFilters(
  slug: string | undefined,
  specs: { key: string; label: string; values: string[] }[],
  overrideConfig?: CategoryFilterConfig | null,
): { key: string; label: string; values: string[] }[] {
  const config = overrideConfig !== undefined ? overrideConfig : getCategoryFilterConfig(slug);
  if (!config) return specs;

  const result: { key: string; label: string; values: string[] }[] = [];

  for (const entry of config) {
    const matchedSpec = specs.find(
      (s) => s.key.toLowerCase().includes(entry.specKey?.toLowerCase() ?? entry.key.toLowerCase()),
    );
    if (matchedSpec && matchedSpec.values.length > 0) {
      result.push({
        key: matchedSpec.key,
        label: entry.label,
        values: matchedSpec.values,
      });
    }
  }

  return result;
}

export async function applyCategoryFiltersAsync(
  slug: string | undefined,
  specs: { key: string; label: string; values: string[] }[],
): Promise<{ key: string; label: string; values: string[] }[]> {
  const config = await getCategoryFilterConfigAsync(slug);
  return applyCategoryFilters(slug, specs, config);
}
