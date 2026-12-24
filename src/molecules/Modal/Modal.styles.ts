import type {
  ModalBackdrop,
  ModalFooterOrientation,
  ModalHeaderAlign,
  ModalPlacement,
  ModalSize,
} from './Modal.types.ts'

// Подложка — компонент Backdrop макета: blur — цвет backdrop и размытие страницы (стиль эффекта blur-backdrop), opaque
// — только цвет, transparent — без фона. На сенсорных устройствах размытие во время появления и исчезновения выключено:
// backdrop-filter на весь экран тормозит графику телефонов средней мощности, и анимация пропускается.
export const backdrops: Record<ModalBackdrop, string> = {
  blur: 'tw:bg-backdrop tw:backdrop-blur-backdrop tw:pointer-coarse:data-entering:backdrop-blur-none tw:pointer-coarse:data-exiting:backdrop-blur-none',
  opaque: 'tw:bg-backdrop',
  transparent: '',
}

// Сдвиг при появлении: окно у нижнего края выезжает на 4px снизу, у верхнего — сверху, по центру — без сдвига.
export const containerPlacements: Record<ModalPlacement, string> = {
  auto: 'tw:data-entering:translate-y-1 tw:sm:data-entering:translate-y-0',
  bottom: 'tw:data-entering:translate-y-1',
  center: '',
  top: 'tw:data-entering:-translate-y-1',
}

// Положение окна в столбце контейнера: auto — внизу на узком экране и по центру на широком; top — начало столбца,
// отступ не нужен.
export const dialogPlacements: Record<ModalPlacement, string> = {
  auto: 'tw:mt-auto tw:sm:my-auto',
  bottom: 'tw:mt-auto',
  center: 'tw:my-auto',
  top: '',
}

// Размеры макета: xs, sm, md и lg — ширина 320, 480, 640 и 800px с брейкпоинта sm, а на узком экране — вся его ширина
// за вычетом отступов контейнера, как размер mobile макета. cover — на всю высоту контейнера с отступами (размеры cover
// и mobile cover); full — весь экран без скруглений (и без тени, см. Modal.tsx).
export const dialogSizes: Record<ModalSize, string> = {
  cover: 'tw:h-full',
  full: 'tw:h-full tw:rounded-none',
  lg: 'tw:sm:max-w-200',
  md: 'tw:sm:max-w-160',
  sm: 'tw:sm:max-w-120',
  xs: 'tw:sm:max-w-80',
}

// Расположение кнопок подвала (тип _ModalFooter макета). В столбце кнопки растягиваются на всю ширину, а порядок
// обратный: главное действие, последнее в разметке, оказывается сверху, как в типах breakpoint=mobile и vertical.
export const footerOrientations: Record<ModalFooterOrientation, string> = {
  horizontal: 'tw:flex-col-reverse tw:sm:flex-row tw:sm:flex-wrap tw:sm:items-center tw:sm:justify-end',
  vertical: 'tw:flex-col-reverse',
}

// Тип _ModalHeader макета: center — по центру, с отступом 4px сверху; left (здесь start) — по левому краю, справа место
// 24px под кнопку закрытия.
export const headerAligns: Record<ModalHeaderAlign, string> = {
  center: 'tw:items-center tw:pt-1 tw:text-center',
  start: 'tw:items-start tw:pe-6',
}
