const RU_TO_EN: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
};

const CATEGORY_SLUG_MAP: Record<string, string> = {
  Телевизоры: 'tv',
  Ноутбуки: 'laptops',
  Смартфоны: 'smartphones',
  Холодильники: 'refrigerators',
  'Стиральные машины': 'washing-machines',
  Пылесосы: 'vacuum-cleaners',
  'Кухонная техника': 'kitchen',
  'Климатическая техника': 'climate',
  Планшеты: 'tablets',
  Мониторы: 'monitors',
  Компьютеры: 'computers',
  Часы: 'watches',
  Аудиотехника: 'audio',
  'Фото и видео': 'photo',
  'Игровые приставки': 'gaming',
  Электротранспорт: 'electric-transport',
  Кофемашины: 'coffee-machines',
  'Мотоблоки и культиваторы': 'motoblocks',
  Минитракторы: 'minitractors',
  'Аэрогрили и аэрофритюрницы': 'air-fryers',
};

export function generateSlug(name: string): string {
  if (CATEGORY_SLUG_MAP[name]) {
    return CATEGORY_SLUG_MAP[name];
  }

  return name
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/[а-яА-Я]/g, (char) => RU_TO_EN[char.toLowerCase()] ?? char);
}
