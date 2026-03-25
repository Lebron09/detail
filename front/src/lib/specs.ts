/**
 * Frontend spec utilities.
 *
 * The authoritative spec config now lives on the backend (GET /specs/config).
 * This module keeps a static copy as a local fallback for:
 *  - mock/offline mode
 *  - ProductTabs (getSpecLabel for single-product view)
 *  - SSR before config fetch completes
 *
 * Comparison logic (normalization, diff, group filtering) has moved to
 * SpecsService on the backend. Do not add it back here.
 */

export interface SpecMeta {
    label: string;
    aliases?: string[];
    group?: string;
    order?: number;
}

/** Static fallback — mirrors backend specs.config.ts */
export const SPEC_CONFIG: Record<string, SpecMeta> = {
    brand:              { label: 'Бренд',                               aliases: ['Brand', 'Бренд'],                                                order: 1  },
    model:              { label: 'Модель',                                                                                                          order: 2  },
    year:               { label: 'Год выпуска',                                                                                                     order: 3  },
    country:            { label: 'Страна производства',                 aliases: ['Страна производства', 'Страна', 'countryOfOrigin'],               order: 4  },
    material:           { label: 'Материал',                                                                                                        order: 5  },
    color:              { label: 'Цвет',                                                                                                            order: 6  },
    weight:             { label: 'Вес',                                 aliases: ['Weight', 'Вес', 'Вес (с подставкой)', 'Вес (без подставки)'],    order: 7  },
    dimensions:         { label: 'Габариты',                                                                                                        order: 8  },
    warranty:           { label: 'Гарантия',                                                                                                        order: 9  },
    processor:          { label: 'Процессор',                           group: 'electronics',                                                        order: 10 },
    cores:              { label: 'Ядра',                                group: 'electronics',                                                        order: 11 },
    ram:                { label: 'ОЗУ',                                 group: 'electronics',                                                        order: 12 },
    storage:            { label: 'Встроенная память',                   group: 'electronics',                                                        order: 13 },
    memory:             { label: 'Память',                              group: 'electronics',                                                        order: 14 },
    gpu:                { label: 'Видеокарта',                          group: 'electronics',                                                        order: 15 },
    display:            { label: 'Дисплей',                             aliases: ['Display', 'Дисплей', 'Экран', 'screen'], group: 'electronics',    order: 16 },
    diagonal:           { label: 'Диагональ',                           group: 'electronics',                                                        order: 17 },
    resolution:         { label: 'Разрешение экрана',                   group: 'electronics',                                                        order: 18 },
    matrix:             { label: 'Тип матрицы',                         group: 'electronics',                                                        order: 19 },
    refreshRate:        { label: 'Частота обновления',                  group: 'electronics',                                                        order: 20 },
    battery:            { label: 'Аккумулятор',                         group: 'electronics',                                                        order: 21 },
    camera:             { label: 'Камера',                              group: 'electronics',                                                        order: 22 },
    os:                 { label: 'Операционная система',                group: 'electronics',                                                        order: 23 },
    sim:                { label: 'SIM',                                 group: 'electronics',                                                        order: 24 },
    nfc:                { label: 'NFC',                                 group: 'electronics',                                                        order: 25 },
    bluetooth:          { label: 'Bluetooth',                           group: 'electronics',                                                        order: 26 },
    wifi:               { label: 'Wi-Fi',                               group: 'electronics',                                                        order: 27 },
    gps:                { label: 'GPS',                                 group: 'electronics',                                                        order: 28 },
    protection:         { label: 'Защита IP',                           group: 'electronics',                                                        order: 29 },
    charging:           { label: 'Зарядка',                             group: 'electronics',                                                        order: 30 },
    smartTv:            { label: 'Smart TV',                            group: 'electronics',                                                        order: 31 },
    hdr:                { label: 'HDR',                                 group: 'electronics',                                                        order: 32 },
    drive:              { label: 'Привод',                              aliases: ['Drive', 'Привод'],    group: 'electronics',                        order: 33 },
    type:               { label: 'Тип',                                 group: 'appliance',                                                          order: 40 },
    power:              { label: 'Мощность',                            group: 'appliance',                                                          order: 41 },
    volume:             { label: 'Объём',                               group: 'appliance',                                                          order: 42 },
    capacity:           { label: 'Ёмкость',                             group: 'appliance',                                                          order: 43 },
    size:               { label: 'Размер',                              group: 'appliance',                                                          order: 44 },
    interface:          { label: 'Интерфейс',                           group: 'appliance',                                                          order: 45 },
    frequency:          { label: 'Частота',                             group: 'appliance',                                                          order: 46 },
    speed:              { label: 'Скорость',                            group: 'appliance',                                                          order: 47 },
    noise:              { label: 'Уровень шума',                        group: 'appliance',                                                          order: 48 },
    modes:              { label: 'Режимы',                              group: 'appliance',                                                          order: 49 },
    functions:          { label: 'Функции',                             group: 'appliance',                                                          order: 50 },
    frameType:          { label: 'Тип рамы',                            aliases: ['Тип рамы', 'Рама', 'frame'],                              group: 'ebike',  order: 60 },
    frameMaterial:      { label: 'Материал рамы',                       aliases: ['Материал рамы'],                                          group: 'ebike',  order: 61 },
    wheelType:          { label: 'Тип колёс',                           aliases: ['Тип колёс', 'Тип колес'],                                 group: 'ebike',  order: 62 },
    wheelDiameter:      { label: 'Диаметр колёс',                       aliases: ['Диаметр колёс', 'Размер колёс', 'wheelSize'],             group: 'ebike',  order: 63 },
    suspension:         { label: 'Амортизация',                         aliases: ['Амортизация'],                                            group: 'ebike',  order: 64 },
    frontSuspension:    { label: 'Передняя подвеска',                   aliases: ['Передняя подвеска'],                                      group: 'ebike',  order: 65 },
    rearSuspension:     { label: 'Задняя подвеска',                     aliases: ['Задняя подвеска'],                                        group: 'ebike',  order: 66 },
    centralSuspension:  { label: 'Центральная подвеска',                aliases: ['Центральная подвеска'],                                   group: 'ebike',  order: 67 },
    frontBrake:         { label: 'Тормоз передний',                     aliases: ['Тормоз передний', 'Передние тормоза', 'frontBrakes'],     group: 'ebike',  order: 68 },
    rearBrake:          { label: 'Тормоз задний',                       aliases: ['Тормоз задний', 'Задние тормоза', 'rearBrakes'],          group: 'ebike',  order: 69 },
    motorPower:         { label: 'Мощность двигателя',                  aliases: ['Мощность двигателя'],                                     group: 'ebike',  order: 70 },
    nominalPower:       { label: 'Номинальная мощность',                aliases: ['Номинальная мощность'],                                   group: 'ebike',  order: 71 },
    peakPower:          { label: 'Пиковая мощность',                    aliases: ['Пиковая мощность'],                                       group: 'ebike',  order: 72 },
    voltage:            { label: 'Напряжение',                          aliases: ['Напряжение'],                                             group: 'ebike',  order: 73 },
    voltageCapacity:    { label: 'Напряжение / ёмкость',                aliases: ['Напряжение / ёмкость'],                                   group: 'ebike',  order: 74 },
    batteryType:        { label: 'Тип АКБ',                             aliases: ['Тип АКБ', 'Тип батареи'],                                 group: 'ebike',  order: 75 },
    batteryCapacity:    { label: 'Ёмкость АКБ',                         aliases: ['Ёмкость АКБ', 'Ёмкость', 'capacity'],                     group: 'ebike',  order: 76 },
    rangeElectric:      { label: 'Запас хода (электрорежим)',            aliases: ['Запас хода (электрорежим)'],                              group: 'ebike',  order: 77 },
    rangePedal:         { label: 'Запас хода (ассистент педалирования)', aliases: ['Запас хода (ассистент педалирования)'],                   group: 'ebike',  order: 78 },
    maxSpeed:           { label: 'Максимальная скорость',               aliases: ['Максимальная скорость'],                                  group: 'ebike',  order: 79 },
    maxLoad:            { label: 'Максимальная нагрузка',               aliases: ['Максимальная нагрузка'],                                  group: 'ebike',  order: 80 },
    speedModes:         { label: 'Режимы скорости',                     aliases: ['Режимы скорости'],                                        group: 'ebike',  order: 81 },
    controller:         { label: 'Контроллер',                          aliases: ['Контроллер'],                                             group: 'ebike',  order: 82 },
    folding:            { label: 'Складная конструкция',                aliases: ['Складная конструкция', 'Складная'],                       group: 'ebike',  order: 83 },
    basket:             { label: 'Корзина',                             aliases: ['Basket', 'Корзина'],                                      group: 'ebike',  order: 84 },
    frontBasket:        { label: 'Передняя корзина',                    aliases: ['Передняя корзина'],                                       group: 'ebike',  order: 85 },
    rearBox:            { label: 'Задний бокс',                         aliases: ['Задний бокс'],                                            group: 'ebike',  order: 86 },
    lighting:           { label: 'Освещение',                           aliases: ['Освещение'],                                              group: 'ebike',  order: 87 },
};

// ── Thin local utilities (used by ProductTabs, SSR) ──────────────────────────

const KEY_LOOKUP: Map<string, string[]> = (() => {
    const m = new Map<string, string[]>();
    for (const [key, meta] of Object.entries(SPEC_CONFIG)) {
        const group = [key, ...(meta.aliases ?? [])];
        for (const alias of group) m.set(alias, group);
    }
    return m;
})();

const SPEC_ORDER: string[] = Object.entries(SPEC_CONFIG)
    .filter(([, v]) => v.order != null)
    .sort((a, b) => (a[1].order ?? 999) - (b[1].order ?? 999))
    .map(([k]) => k);

export function normalizeSpecKey(key: string): string {
    return KEY_LOOKUP.get(key)?.[0] ?? key;
}

export function getSpecLabel(key: string): string {
    const canonical = normalizeSpecKey(key);
    return SPEC_CONFIG[canonical]?.label ?? canonical;
}

export function formatSpecValue(value: unknown): string | null {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value === 'boolean') return value ? 'Да' : 'Нет';
    return String(value);
}

export function sortSpecKeys(keys: string[]): string[] {
    const orderIndex = new Map(SPEC_ORDER.map((k, i) => [k, i]));
    return [...keys].sort((a, b) => (orderIndex.get(a) ?? Infinity) - (orderIndex.get(b) ?? Infinity));
}
