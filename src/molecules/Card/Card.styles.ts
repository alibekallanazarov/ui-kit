import type { CardLayout, CardVariant } from './Card.types.ts'

// Раскладки — типы карточки из макета, в его порядке (так же в JSDoc и историях). basic — тип basic (иконка svg 24px) и
// basic img (картинка 56px): части в столбец. side — картинка слева от содержимого. item — плитка коллекции: картинка с
// отступом 4px от края и короткий подвал под ней; карточка квадратная. full — типы basic full и item full: картинка на
// весь фон, подвал внизу, высота не меньше 280px (размер карточек макета). Под подвалом — размытие ProgressiveBlur из
// макета: полоса высотой 40% карточки (правило ProgressiveBlur макета; в типах basic full и item full — 134px и 112px)
// с размытием фона 5px и подложкой цвета background с непрозрачностью 20%, которая проявляется сверху вниз (маска
// макета: от прозрачной до непрозрачной на 40% высоты). У ProgressiveBlur в макете варианты color=light (#f5f5f5) и
// color=dark (#060607) без привязки к переменным; это значения background в светлой и тёмной теме, поэтому подложка
// берёт его и меняет тон вместе с темой. Полоса лежит над картинкой (-z-10), но под текстом.
export const layouts: Record<CardLayout, string> = {
  basic: 'tw:flex-col tw:gap-3 tw:p-4 tw:[&>svg]:size-6 tw:[&>svg]:shrink-0',
  full: 'tw:min-h-70 tw:flex-col tw:justify-end tw:gap-3 tw:p-4 tw:after:pointer-events-none tw:after:absolute tw:after:inset-x-0 tw:after:bottom-0 tw:after:-z-5 tw:after:h-2/5 tw:after:rounded-b-3xl tw:after:bg-background/20 tw:after:backdrop-blur-[5px] tw:after:mask-[linear-gradient(transparent,black_40%)]',
  item: 'tw:aspect-square tw:flex-col tw:gap-2 tw:p-1',
  side: 'tw:gap-4 tw:p-4',
}

// Варианты подложки Surface из макета: цвет фона и тень shadow-surface с размытием фона из того же стиля эффекта.
// transparent — без фона и тени, для карточек-строк в списке. В режиме принудительных цветов (контрастные темы Windows)
// браузер убирает фон и тень, и границы карточки с подложкой видны только по контуру: outline, а не border, чтобы не
// менять размеры карточки; цвет задаёт браузер.
export const variants: Record<CardVariant, string> = {
  default: 'tw:bg-surface tw:shadow-surface tw:backdrop-blur-blur tw:forced-colors:outline',
  secondary: 'tw:bg-surface-secondary tw:shadow-surface tw:backdrop-blur-blur tw:forced-colors:outline',
  tertiary: 'tw:bg-surface-tertiary tw:shadow-surface tw:backdrop-blur-blur tw:forced-colors:outline',
  transparent: 'tw:bg-surface-transparent',
}

// Картинка в каждой раскладке, по макету: basic — 56px с радиусом 12px, side — 116px с радиусом 16px, item — заполняет
// карточку над подвалом (радиус 20px), full — фон всей карточки под её содержимым. В макете side картинка — квадрат
// высотой с содержимое (align-self: stretch и aspect-ratio), но в CSS так не выйдет: в строке flex без заданной высоты
// растянутая высота не считается определённой, и ширину картинка берёт из своего исходного размера. Поэтому размер
// задан явно: 116px, как у картинки типа side в макете, — но не больше 5/12 ширины содержимого карточки, чтобы в
// карточке шириной меньше 320px осталось место тексту; не меньше 56px — размера картинки basic. 5/12 — ближайшая дробь,
// при которой в самой узкой карточке side макета (320px, содержимое 288px) картинка ещё 116px. Квадрат — через
// aspect-square, а self-start не даёт строке растянуть её по высоте.
export const images: Record<CardLayout, string> = {
  basic: 'tw:size-14 tw:rounded-xl',
  full: 'tw:absolute tw:inset-0 tw:-z-10 tw:size-full tw:rounded-3xl',
  item: 'tw:min-h-0 tw:w-full tw:flex-1 tw:rounded-2.5xl',
  side: 'tw:aspect-square tw:w-5/12 tw:max-w-29 tw:min-w-14 tw:self-start tw:rounded-2xl',
}
