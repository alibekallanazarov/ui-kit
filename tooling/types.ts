// Тип конфигурации без индексных сигнатур, на всех уровнях вложенности. Типы Oxfmt и карта правил Oxlint допускают
// любой ключ ([k: string]: unknown — для настроек и правил плагинов), и satisfies с ними не ловит опечатку в имени
// опции или правила: Oxfmt такую опцию молча игнорирует, а Oxlint отвергает неизвестное правило только при чтении
// конфига, не в редакторе. Без индексных сигнатур satisfies проверяет лишние ключи. Массивы и кортежи обходятся
// поэлементно с сохранением формы (кортеж [уровень, настройки] остаётся кортежем), функции не меняются.
export type StrictConfig<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? { [I in keyof T]: StrictConfig<T[I]> }
    : T extends object
      ? { [K in keyof T as string extends K ? never : K]: StrictConfig<T[K]> }
      : T
