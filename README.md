# ui-kit

Библиотека React-компонентов, собирается [Vite+](https://viteplus.dev) в режиме библиотеки (`vp pack`) и стилизуется [Tailwind CSS](https://tailwindcss.com) v4. Компоненты организованы по [atomic design](https://atomicdesign.bradfrost.com/). Это проект для портфолио: пакет в npm не публикуется.

Библиотека собрана 30 ноября 2026 года: зависимости, настройки и подходы соответствуют официальной документации и лучшим практикам на эту дату.

Документация и примеры компонентов — [Storybook](https://ui-kit-alibekallanazarov.vercel.app).

## Использование

Импортируйте шрифт и таблицу стилей один раз, в корне приложения:

```ts
import '@fontsource-variable/inter'
import 'ui-kit/style.css'
```

Шрифт библиотеки — [Inter](https://fontsource.org/fonts/inter) (вариативный, с кириллицей); таблица стилей задаёт его для всей страницы, а файлы шрифта загружает приложение из пакета `@fontsource-variable/inter` (peer dependency, установите его вместе с библиотекой). Без него текст отображается запасным системным шрифтом.

Таблица стилей заранее скомпилирована, поэтому самому приложению-потребителю Tailwind не нужен. Utility-классы и переменные темы (`--tw-color-*` и другие) имеют префикс `tw` и не пересекаются с собственными классами и темой Tailwind приложения. Служебные переменные утилит (`--tw-shadow`, `--tw-translate-x` и другие) Tailwind v4 называет так же и без префикса, поэтому с Tailwind v4 в приложении они общие; это не мешает: каждое правило задаёт их значения само. Таблица стилей включает базовые стили Preflight из Tailwind, которые действуют на всю страницу.

Цвета библиотеки — переменные темы со значениями для светлой и тёмной темы. Тёмная тема включается классом `dark`: на `<html>` — для всей страницы, на отдельном элементе — только внутри него. Окна, списки `Select`, подсказки и уведомления выводятся в конце `body` (портал), поэтому тёмная тема действует на них, только если класс стоит на `<body>` или `<html>`. Тот же класс включает тёмную тему Tailwind приложения, если в нём задан вариант `dark` по классу (`@custom-variant dark (&:where(.dark, .dark *))`). Сама тема по системной настройке не переключается: класс ставит приложение. Storybook открывается в теме системы; тема компонентов и документации переключается кнопкой на панели инструментов, а интерфейс самого Storybook остаётся в теме системы.

```ts
document.documentElement.classList.toggle('dark', isDark)
```

Фон и цвет текста страницы библиотека не задаёт: текст `Heading` и `Text` наследует цвет от страницы. Задайте их из темы, иначе в тёмной теме текст останется чёрным:

```css
body {
  background: var(--tw-color-background);
  color: var(--tw-color-foreground);
}
```

Типографика — компоненты `Heading` (стили Heading 1–6) и `Text` (Body base, sm, xs). Размер задаёт стиль, `as` — тег, поэтому уровень заголовка в структуре страницы не зависит от его размера:

```tsx
import type { ReactElement } from 'react'

import { Heading, Text } from 'ui-kit'

// Карточка сразу под разделом (h2): уровень h3, размер Heading 4.
export function CardHeader(): ReactElement {
  return (
    <header>
      <Heading as="h3" size={4}>
        Основная карта
      </Heading>
      <Text size="sm">Обновлено 18 ноября в 14:32</Text>
    </header>
  )
}
```

Поле формы — компонент `TextField`: подпись, поле ввода и подсказка или сообщение об ошибке, уже связанные для скринридеров (`aria-describedby`, `aria-invalid`, `htmlFor`). Атрибуты поля (`name`, `onChange`, `required`, `value`) и `ref` он передаёт элементу `input`, а `className` — корневому элементу, чтобы задавать ширину и отступы:

```tsx
import type { ReactElement } from 'react'

import { TextField } from 'ui-kit'

// Ошибка заменяет подсказку; пустая строка или undefined её убирают.
export function CardNumberField({ error }: { error?: string }): ReactElement {
  return (
    <TextField
      autoComplete="cc-number"
      className="max-w-80"
      description="16 цифр с лицевой стороны карты"
      errorMessage={error}
      inputMode="numeric"
      label="Номер карты"
      name="cardNumber"
      required
    />
  )
}
```

Поле без видимой подписи — `Input` с `aria-label`, подпись для своего элемента управления — `Label`.

Поле с иконкой, единицей измерения или кнопкой в одной рамке — `InputGroup`, который собирается из частей: префикс `InputGroupPrefix`, поле `InputGroupInput` (атрибуты и `ref` элемента `input`, как у `Input`) и суффикс `InputGroupSuffix`. Ошибку и блокировку задайте полю (`aria-invalid`, `disabled`) — вид меняет вся группа. `variant` (`primary`, `secondary`) — как у `Input`, `separated` отделяет префикс и суффикс от поля промежутком и линией, `color="active"` у префикса или суффикса даёт им цвет текста поля. Подпись, подсказку и ошибку добавляет `TextField`: передайте ему группу в `children` вместо `Input` — он свяжет их с `InputGroupInput` так же, как с `Input`, передаст ему свои атрибуты поля и `ref`, а группе — `variant`. Скринридер не связывает префикс и суффикс с полем, поэтому валюту или единицу назовите в подписи:

```tsx
import type { ReactElement } from 'react'

import { InputGroup, InputGroupInput, InputGroupSuffix, TextField } from 'ui-kit'

export function TransferAmount({ error }: { error?: string }): ReactElement {
  return (
    <TextField
      errorMessage={error}
      inputMode="decimal"
      label="Сумма перевода, сум"
      name="amount"
      required
    >
      <InputGroup>
        <InputGroupInput />
        <InputGroupSuffix>сум</InputGroupSuffix>
      </InputGroup>
    </TextField>
  )
}
```

Флажок — компонент `Checkbox`: подпись, описание и сообщение об ошибке он связывает так же, как `TextField`, но сообщение не заменяет описание, а показывается под ним — описание объясняет, на что соглашается пользователь. Атрибуты он распределяет так же, как `TextField`: `className` — корневому элементу, `checked`, `defaultChecked`, `name`, `onChange` и `ref` — элементу `input`. Черту частичного выбора (флажок «выбрать все») показывает проп `indeterminate`: он не зависит от `checked`, поэтому пересчитывайте его в `onChange`. Флажок без видимой подписи — `Checkbox` без `label`, с `aria-label`.

Несколько связанных флажков под общей подписью — `CheckboxGroup` (элемент `fieldset`): передайте флажки `Checkbox` в `children`, у каждого свои `checked` или `defaultChecked`, `name` и `value` — состояние хранят флажки, а не группа. `errorMessage` группы делает ошибочными все флажки и показывается под ними, описание при этом остаётся под подписью; `disabled` блокирует все флажки; `orientation="horizontal"` ставит их в строку. `className`, `ref` и остальные атрибуты получает `fieldset`. Группа без видимой подписи — `CheckboxGroup` без `label`, с `aria-label`:

```tsx
import type { ReactElement } from 'react'

import { Checkbox, CheckboxGroup } from 'ui-kit'

export function ReceiptChannels({ error }: { error?: string }): ReactElement {
  return (
    <CheckboxGroup
      description="Чеки об оплате коммунальных услуг"
      errorMessage={error}
      label="Куда присылать чеки"
    >
      <Checkbox label="SMS" name="receiptChannels" value="sms" />
      <Checkbox label="Электронная почта" name="receiptChannels" value="email" />
    </CheckboxGroup>
  )
}
```

Выбор одного варианта из нескольких — `RadioGroup` (элемент `fieldset` с ролью `radiogroup`) с радиокнопками `Radio` в `children`. Дайте им одно `name` и разные `value`, выбор задайте `checked` или `defaultChecked` одной из них — состояние хранят радиокнопки, как нативные поля; Tab переводит фокус в группу, стрелки выбирают соседний вариант. `required` группы ставит звёздочку у подписи и делает обязательными все радиокнопки, `errorMessage` делает группу ошибочной и показывается под радиокнопками, `disabled` и `orientation` работают как у `CheckboxGroup`. `Radio` распределяет атрибуты так же, как `Checkbox`; описание и сообщение об ошибке отдельной радиокнопки показываются вместе:

```tsx
import type { ReactElement } from 'react'

import { Radio, RadioGroup } from 'ui-kit'

export function DepositTerm({ error }: { error?: string }): ReactElement {
  return (
    <RadioGroup
      description="Чем дольше срок, тем выше ставка"
      errorMessage={error}
      label="Срок вклада"
      required
    >
      <Radio label="6 месяцев" name="depositTerm" value="6" />
      <Radio label="12 месяцев" name="depositTerm" value="12" />
    </RadioGroup>
  )
}
```

Переключатель — компонент `Switch`: настройка, которая применяется сразу, без отправки формы. Атрибуты он распределяет так же, как `Checkbox`, но `required` не принимает: обязательное согласие — `Checkbox`; `size` (`lg`, `md`, `sm`) задаёт размер переключателя и подписи, а иконку в бегунке — `svg` с цветом `currentColor` — передайте в `children`. Строка настройки с подписью и описанием слева и переключателем справа — `SwitchField`:

```tsx
import type { ReactElement } from 'react'

import { SwitchField } from 'ui-kit'

export function DebitNotifications({
  enabled,
  onToggle,
}: {
  enabled: boolean
  onToggle: () => void
}): ReactElement {
  return (
    <SwitchField
      checked={enabled}
      description="Пришлём push-уведомление о каждом списании с карты"
      label="Уведомления о списаниях"
      onChange={onToggle}
    />
  )
}
```

Карточка — компонент `Card`, который собирается из частей: картинка `CardImage` (или, в раскладке `basic`, иконка `svg` первым дочерним элементом), шапка `CardHeader` с заголовком `CardTitle` (по умолчанию `h3`, уровень задаёт `as`) и описанием `CardDescription`, подвал `CardFooter` с действием и кнопка закрытия `CardCloseButton`. Расположение частей задаёт проп `layout` карточки: `basic` — в столбец, `side` — картинка слева, а шапка и подвал справа в `CardContent` (в узкой карточке картинка меньше), `item` — плитка коллекции с картинкой и подвалом, `full` — картинка на весь фон. Текст в `full` лежит на картинке и берёт цвет из темы (тёмный в светлой, светлый в тёмной), поэтому передавайте в `CardImage` картинку под текущую тему. Подложку задаёт `variant` (`default`, `secondary`, `tertiary`, `transparent`), ширину — контейнер. Надзаголовок — `Text` размера `xs` среднего начертания перед `CardTitle`. Скрывает карточку приложение в `onClick` кнопки закрытия; та же кнопка отдельно — `CloseButton`:

```tsx
import type { ReactElement } from 'react'

import {
  Button,
  Card,
  CardCloseButton,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Text,
} from 'ui-kit'

export function TransfersPromo({ onHide }: { onHide: () => void }): ReactElement {
  return (
    <Card className="max-w-90">
      <CardHeader>
        <Text size="xs" weight="medium">
          Переводы
        </Text>
        <CardTitle>Переводы по номеру телефона без комиссии</CardTitle>
        <CardDescription>Отправляйте деньги клиентам любого банка бесплатно</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button size="sm" variant="tertiary">
          Перевести
        </Button>
      </CardFooter>
      <CardCloseButton aria-label="Скрыть сообщение о переводах" onClick={onHide} />
    </Card>
  )
}
```

Ссылка — компонент `Link` (элемент `a`): подчёркнута всегда, размер `base` для основного текста и `sm` (по умолчанию) для мелкого. `external` открывает её в новой вкладке, ставит стрелку ↗ и сообщает скринридеру о новой вкладке; `disabled` убирает `href`, и ссылка становится недоступной. Метка статуса, категории или счётчик (бейдж) — `Chip`: `color` задаёт смысл (`default`, `accent`, `success`, `warning`, `danger`), `variant` — заметность (`primary`, `secondary`, `tertiary`, `soft`), `size` — размер (`sm`, `md`, `lg`). Аватар — `Avatar`: фото из `src`, а пока оно загружается или если не загрузилось — инициалы или иконка из `children`. Имя для скринридеров задаёт `aria-label` или `aria-labelledby`; без него аватар считается оформлением (имя написано рядом) и скрыт от них.

Индикатор загрузки — `Spinner` (роль `status`, имя по умолчанию «Загрузка»). Для загрузки по кнопке задайте `Button` проп `pending`: кнопка останется в фокусе, но не будет нажиматься и отправлять форму. Спиннер с `color="current"` поставьте в `children`, кнопка задаст ему размер иконки:

```tsx
import type { ReactElement } from 'react'

import { Button, Spinner } from 'ui-kit'

export function TransferButton({ sending }: { sending: boolean }): ReactElement {
  return (
    <Button pending={sending} type="submit">
      {sending ? (
        <>
          <Spinner aria-hidden color="current" />
          Переводим…
        </>
      ) : (
        'Перевести'
      )}
    </Button>
  )
}
```

Связанные кнопки в одной плашке — `ButtonGroup` с кнопками `Button` в `children` (элемент `div` с ролью `group`; если назначение группы не ясно из кнопок, задайте имя `aria-label`). Группа задаёт кнопкам размер (`size`) и скругляет только внешние углы; `orientation="vertical"` ставит кнопки в столбец, `fullWidth` растягивает группу на ширину контейнера. Разделитель `ButtonGroupSeparator` ставится первым дочерним элементом каждой кнопки, кроме первой, и берёт цвет её текста:

```tsx
import type { ReactElement } from 'react'

import { ChevronDown } from '@gravity-ui/icons'
import { Button, ButtonGroup, ButtonGroupSeparator } from 'ui-kit'

// Кнопка меню — по шаблону WAI-ARIA APG Menu Button: aria-haspopup и aria-expanded, пока меню приложения открыто.
export function TransferActions({
  menuOpen,
  onMenu,
}: {
  menuOpen: boolean
  onMenu: () => void
}): ReactElement {
  return (
    <ButtonGroup aria-label="Перевод">
      <Button type="submit">Перевести</Button>
      <Button
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label="Другие способы перевода"
        iconOnly
        onClick={onMenu}
      >
        <ButtonGroupSeparator />
        <ChevronDown aria-hidden="true" />
      </Button>
    </ButtonGroup>
  )
}
```

Модальное окно — `Modal` (поведение и доступность — [React Aria](https://react-spectrum.adobe.com/react-aria/Modal.html)): фокус заперт в окне и возвращается на кнопку после закрытия, Escape и щелчок по подложке закрывают окно, страница под ним не прокручивается. Окно собирается из частей: кнопка закрытия `ModalCloseButton` (первой, `aria-label` обязателен), шапка `ModalHeader` с иконкой `ModalIcon` и заголовком `ModalHeading` (`h2`, по нему скринридер называет окно), тело `ModalBody` и подвал `ModalFooter` с кнопками — второстепенной, затем главной. Кнопку, которая открывает окно, и само окно оберните в `ModalTrigger`; закрыть окно из кнопки внутри него можно функцией `close`, которую получает функция в `children`. Подложку задаёт `backdrop`, положение — `placement`, прокрутку длинного содержимого — `scroll`, размер — `size` (`xs`, `sm`, `md`, `lg`, `cover`, `full`); окно без кнопки открывайте пропом `open`:

```tsx
import type { ReactElement } from 'react'

import {
  Button,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  ModalHeader,
  ModalHeading,
  ModalTrigger,
} from 'ui-kit'

export function DeleteTemplate({ onDelete }: { onDelete: () => void }): ReactElement {
  return (
    <ModalTrigger>
      <Button variant="dangerSoft">Удалить шаблон</Button>
      <Modal size="xs">
        {({ close }) => (
          <>
            <ModalCloseButton aria-label="Закрыть окно удаления" />
            <ModalHeader>
              <ModalHeading>Удалить шаблон?</ModalHeading>
            </ModalHeader>
            <ModalBody>Проведённые по нему платежи останутся в истории.</ModalBody>
            <ModalFooter>
              <Button onClick={close} variant="tertiary">
                Отмена
              </Button>
              <Button
                onClick={() => {
                  onDelete()
                  close()
                }}
                variant="danger"
              >
                Удалить
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  )
}
```

Поле выбора — `Select` (поведение и доступность — [React Aria](https://react-spectrum.adobe.com/react-aria/Select.html)): щелчок, Enter, пробел и стрелки вверх и вниз открывают список под полем (стрелки влево и вправо меняют выбор, не открывая его), стрелки и первые буквы подписи переводят фокус по вариантам, Enter выбирает, Escape закрывает список. Как у `TextField`, подсказку, ошибку и подпись задают пропсы `description`, `errorMessage` и `label`, а `className` и `ref` получает корневой элемент; `aria-describedby`, `aria-details`, `aria-label`, `aria-labelledby` и `id` получает кнопка поля; варианты — `SelectItem` с `id` в `children`, группы с заголовком — `SelectSection` с `title`. Недоступный вариант — `disabled` у `SelectItem`, вид поля — `variant`. Выбранным вариантом управляют `onChange` и `value`; в форме поле передаёт `id` выбранного варианта под именем `name`, а `required` не даёт отправить форму без выбора:

```tsx
import type { ReactElement } from 'react'

import { Select, SelectItem } from 'ui-kit'

export function AccountCurrency(): ReactElement {
  return (
    <Select label="Валюта счёта" name="currency" placeholder="Выберите валюту" required>
      <SelectItem id="uzs">Узбекский сум</SelectItem>
      <SelectItem id="usd">Доллар США</SelectItem>
    </Select>
  )
}
```

Таблица — `Table`: только вид, на семантических `table`, `thead`, `tbody`, `tr`, `th` и `td`. Перетаскивание строк подключите библиотекой перетаскивания (например, [dnd-kit](https://dndkit.com): `handleRef` из `useSortable` передайте ручке `TableDragHandle`, `isDragging` — в `dragging` строки `TableRow`, `ref` — самой строке), сортировку, выбор строк и пагинацию — headless-библиотекой ([TanStack Table](https://tanstack.com/table)); части таблицы показывают их состояние. Таблица собирается из частей: `TableContent` (имя задайте `aria-label`) с шапкой `TableHeader` из заголовков `TableColumn` и телом `TableBody` из строк `TableRow` с ячейками `TableCell`; под ним — подвал `TableFooter` с итогом или пагинацией. Ширину колонок задаёт `layout` (`leading` — первая колонка с данными занимает остаток ширины, `equal` — поровну), вид — `variant` (`primary` — в серой рамке, `secondary` — без неё). Ячейку, по которой строку узнают, сделайте заголовком строки (`as="th"`); сумму выровняйте по концу (`align="end"`). Сортировка — `onSort` и `sortDirection` у `TableColumn`, флажки выбора и ручки `TableDragHandle` — в служебной колонке (`control` у `TableCell` и `TableColumn`), колонка действий — подпись с `hideHeader`, пустой список — `TableEmpty`:

```tsx
import type { ReactElement } from 'react'

import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
  type SortDirection,
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableContent,
  TableHeader,
  TableRow,
  type TableColumnProps,
} from 'ui-kit'

interface Payment {
  amount: number
  id: string
}

// TanStack Table v9 подключает только переданные функции сортировки: колонке задайте одну из них в sortFn.
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
})
const columnHelper = createColumnHelper<typeof features, Payment>()
const columns = columnHelper.columns([
  columnHelper.accessor('id', { header: 'Номер', sortFn: 'alphanumeric' }),
  columnHelper.accessor('amount', { header: 'Сумма', sortFn: 'basic' }),
])
const sortDirections: Record<SortDirection, TableColumnProps['sortDirection']> = {
  asc: 'ascending',
  desc: 'descending',
}

export function Payments({ data }: { data: Payment[] }): ReactElement {
  // Сортировка только по одной колонке: aria-sort ставится одному заголовку (JSDoc onSort у TableColumn).
  const table = useTable({
    columns,
    data,
    enableMultiSort: false,
    features,
    getRowId: (row) => row.id,
  })

  return (
    <Table>
      <TableContent aria-label="Автоплатежи">
        <TableHeader>
          {table.getHeaderGroups()[0]?.headers.map((header) => {
            const sorted = header.column.getIsSorted()

            return (
              <TableColumn
                align={header.column.id === 'amount' ? 'end' : 'start'}
                key={header.id}
                onSort={
                  header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined
                }
                sortDirection={sorted ? sortDirections[sorted] : undefined}
              >
                <table.FlexRender header={header} />
              </TableColumn>
            )
          })}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell as="th">{row.original.id}</TableCell>
              <TableCell align="end">{row.original.amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableContent>
    </Table>
  )
}
```

Вкладки — `Tabs` (поведение и доступность — [React Aria](https://react-spectrum.adobe.com/react-aria/Tabs.html)): стрелки переводят фокус между вкладками и выбирают их, Home и End — к первой и последней. Вкладки собираются из частей: список `TabList` (имя задайте `aria-label`) с вкладками `Tab` и панели `TabPanel` с тем же `id`, что у вкладки. Растяжение на ширину контейнера задаёт `fullWidth`, направление — `orientation`, иконку над подписью — `stacked`, вид — `variant` (`primary` — на плашке, `secondary` — с подчёркиванием); иконка вкладки — `svg` в `children`, разделитель `TabSeparator` — первым дочерним элементом вкладки, кроме первой. Если вкладки не помещаются, список прокручивается. Выбранной вкладкой управляют `onSelectionChange` и `selectedKey`:

```tsx
import type { ReactElement } from 'react'

import { Tab, TabList, TabPanel, Tabs } from 'ui-kit'

export function StatementPeriod(): ReactElement {
  return (
    <Tabs>
      <TabList aria-label="Период выписки">
        <Tab id="week">Неделя</Tab>
        <Tab id="month">Месяц</Tab>
      </TabList>
      <TabPanel id="week">Операции за неделю</TabPanel>
      <TabPanel id="month">Операции за месяц</TabPanel>
    </Tabs>
  )
}
```

Уведомления — `Toast` (поведение и доступность — [React Aria](https://react-spectrum.adobe.com/react-aria/Toast.html)): короткие сообщения у края экрана, которые закрываются сами через 5 секунд или кнопкой; уведомление с кнопкой действия само не закрывается. Поставьте `ToastRegion` один раз в корне приложения и показывайте уведомления функцией `toast` из любого места: `toast(title, options)` и методы по типам `toast.info` (тип `accent`), `toast.success`, `toast.warning`, `toast.danger`; в `options` — кнопка действия `actionProps` (пропсы `Button`), `description`, своя иконка `indicator` (`false`, `null` или пустая строка убирает её) и `timeout` (`0` — не закрывать само). Функция возвращает ключ для `toast.close`. Область — ориентир, в который переводит фокус F6; пока указатель или фокус в ней, тайм-ауты остановлены. Положение задаёт `placement` (край `bottom` или `top` и выравнивание `end` или `start`); видно до трёх новых уведомлений, лимит другой очереди — `new ToastQueue({ maxVisibleToasts })` в `queue` у `ToastRegion`. Своё уведомление собирается из частей (`Toast`, `ToastIndicator`, `ToastContent`, `ToastTitle`, `ToastDescription`, `ToastActionButton`, `ToastCloseButton`) в функции `children` у `ToastRegion`. Появление и исчезновение анимируются через View Transitions там, где браузер их поддерживает. Переход в документе идёт один, поэтому уведомление, показанное во время перехода приложения (навигации с View Transition), обрывает его анимацию (показывайте его после перехода), а элементы приложения со своим `view-transition-name` на время анимации уведомления (350 мс) заменяются снимком поверх страницы:

```tsx
import type { ReactElement } from 'react'

import { Button, toast, ToastRegion } from 'ui-kit'

export function App(): ReactElement {
  return (
    <>
      <ToastRegion />
      <Button
        onClick={() => {
          toast.success('Перевод отправлен', {
            description: '150 000 сум зачислены на карту •• 4521',
          })
        }}
      >
        Перевести
      </Button>
    </>
  )
}
```

Подсказка — `Tooltip` (поведение и доступность — [React Aria](https://react-spectrum.adobe.com/react-aria/Tooltip.html)): появляется при наведении указателя через `delay` (по умолчанию 1500 мс) и сразу при фокусе с клавиатуры, исчезает через `closeDelay` после ухода указателя, при потере фокуса, нажатии и при любой клавише в элементе (Escape, Tab, стрелки); элемент ссылается на неё через `aria-describedby`. Элемент, который получает фокус (`Button`, `Link`), и саму подсказку оберните в `TooltipTrigger`; у кнопки-иконки подсказка не заменяет `aria-label`. Инверсный стиль задаёт `inverse`, положение — `placement` (сторона `bottom`, `end`, `start` или `top` и выравнивание вдоль неё, например `top start`), стрелку — `showArrow`:

```tsx
import type { ReactElement } from 'react'

import { Copy } from '@gravity-ui/icons'
import { Button, Tooltip, TooltipTrigger } from 'ui-kit'

export function CopyAccountNumber({ onCopy }: { onCopy: () => void }): ReactElement {
  return (
    <TooltipTrigger>
      <Button aria-label="Скопировать номер счёта" iconOnly onClick={onCopy} variant="tertiary">
        <Copy aria-hidden="true" />
      </Button>
      <Tooltip showArrow>Скопировать номер счёта</Tooltip>
    </TooltipTrigger>
  )
}
```

Экран входа или регистрации — шаблон `AuthTemplate`: на всю высоту окна, на фоне страницы карточка с картинкой, заголовком `h1` и формой. Шаблон сам рисует `main` экрана, поэтому размещайте его вне своего `main`. Обработчик формы передайте в `action` (обязательное действие формы React 19, получает `FormData`), поля и кнопку отправки — в `children`, заголовок — в `heading`, картинку (её адрес) — в `image`. После действия React очищает поля формы, поэтому значение, которое должно остаться рядом с ошибкой, храните в состоянии `useActionState` и передавайте полю в `defaultValue`; состояние отправки из того же хука передайте в `pending` кнопки и в `readOnly` поля (иначе правку во время отправки React сотрёт тем же `defaultValue`). Ошибки сервиса возвращайте из действия состоянием, а не исключением, и показывайте в `role="alert"`, как в примере ниже. Готовая страница регистрации по электронной почте — `SignUpPage` с пропсами `action` (получает адрес и возвращает промис с сообщением об ошибке или без значения; отклонённый промис страница показывает общим сообщением о сбое) и `image`; в отличие от остальных компонентов, она не принимает `className`, `ref` и HTML-атрибуты.

```tsx
import { useActionState, type ReactElement } from 'react'

import { AuthTemplate, Button, Spinner, TextField } from 'ui-kit'

import illustration from './illustration.png'

interface SignInState {
  errorMessage?: string
  phone: string
  submission: number
}

export function SignInScreen({
  requestCode,
}: {
  requestCode: (phone: string) => Promise<string | void>
}): ReactElement {
  const [state, action, pending] = useActionState(
    async (previous: SignInState, formData: FormData): Promise<SignInState> => {
      const phone = String(formData.get('phone'))
      const submission = previous.submission + 1

      // Ошибку возвращайте состоянием: исключение из действия React отдаст ближайшему Error Boundary.
      try {
        return { errorMessage: (await requestCode(phone)) ?? undefined, phone, submission }
      } catch {
        return { errorMessage: 'Не удалось отправить код. Попробуйте ещё раз', phone, submission }
      }
    },
    { phone: '', submission: 0 },
  )

  return (
    <AuthTemplate action={action} heading="Войдите в интернет-банк" image={illustration}>
      <TextField
        autoComplete="tel"
        defaultValue={state.phone}
        // role="alert" объявляет ошибку сразу, а key по номеру отправки — и ту же ошибку после повторной отправки.
        errorMessage={
          state.errorMessage && (
            <span key={state.submission} role="alert">
              {state.errorMessage}
            </span>
          )
        }
        label="Номер телефона"
        name="phone"
        // После действия поле вернётся к defaultValue: правка во время отправки пропала бы.
        readOnly={pending}
        type="tel"
        variant="secondary"
      />
      <Button pending={pending} size="sm" type="submit">
        {pending ? (
          <>
            <Spinner aria-hidden color="current" />
            Отправляем…
          </>
        ) : (
          'Получить код'
        )}
      </Button>
    </AuthTemplate>
  )
}
```

Описание пропсов и примеры — в Storybook (`pnpm run storybook`), основы дизайн-системы — там же, на страницах `foundations/ColorPalette`, `foundations/EffectStyles`, `foundations/Radius` и `foundations/Typography`.

Компоненты, кроме страниц, `ModalTrigger` и `TooltipTrigger` (своего элемента у них нет), принимают `className`, остальные HTML-атрибуты и `ref` (у `Checkbox`, `Radio`, `Select`, `Switch`, `SwitchField` и `TextField` они распределены, как сказано выше). Части на React Aria (`Modal`, `Select`, `SelectItem`, `SelectSection`, `Tab`, `TabPanel`, `Tabs`, `Toast`, `ToastRegion`, `Tooltip`) принимают из HTML-атрибутов только те, что React Aria передаёт в DOM: `className`, `data-*`, `dir`, `hidden`, `inert`, `lang`, `style`, `translate` и обработчики мыши, указателя, касания, прокрутки и анимаций (у `Modal`, `Select` и `Tabs` ещё `id`, у `Modal`, `Select`, `Tab` и `Toast` — `aria-label` и другие атрибуты имени и описания, у `Select` — `onBlur` и `onFocus`, у `SelectItem` и `Tab` — без `onClick`, у `ToastRegion` — только `aria-label` и без `dir`: направление область берёт из локали); остальные TypeScript не пропустит. Собственные классы приложения не сливаются с классами библиотеки, а применяются вместе с ними, поэтому при совпадении свойства побеждает правило, которое идёт позже в каскаде. Утилиты библиотеки находятся в каскадном слое `utilities`. Чтобы переопределение работало, подключайте стили приложения после `ui-kit/style.css`: если они тоже в слое `utilities` (Tailwind v4), побеждает более поздний; CSS вне слоёв приоритетнее любого слоя.

Язык и направление текста компоненты на React Aria (`Modal`, `Select`, `Tabs`, `Toast`, `Tooltip`) берут из локали: по умолчанию — языка браузера, а для приложения справа налево или на одном языке оберните его в `I18nProvider` из `react-aria-components` с `locale` (например, `ar-AE` или `ru-RU`). Локаль задаёт тексты по умолчанию (плейсхолдер `Select`, имя области уведомлений) и направление стрелок, выпадающего списка и сторон `end` и `start` подсказки.

`@fontsource-variable/inter` 5, `react` и `react-dom` 19 — peer dependencies; `@gravity-ui/icons`, `@react-types/shared`, `cn` и `react-aria-components` менеджер пакетов ставит вместе с библиотекой.

Иконки библиотеки — [Gravity UI Icons](https://preview.gravity-ui.com/icons/) (`@gravity-ui/icons`), как в макете. Иконки в `children` компонентов берите оттуда же: установите пакет в приложение (`pnpm add @gravity-ui/icons`; транзитивную зависимость pnpm импортировать не даёт), импортируйте иконку по имени (`import { Copy } from '@gravity-ui/icons'`) и задайте ей `aria-hidden="true"`, если смысл передаёт текст или `aria-label`. Размер иконке задаёт компонент: атрибуты `height` и `width` иконки (16px) его не перекрывают.

## Доступность

Цвета библиотеки — цвета макета, и в двух критериях WCAG 2.2 уровня AA они не проходят:

- 1.4.3 (контраст текста, норма 4,5:1): текст `accent-foreground` на `accent` (кнопка `primary`) — 3,58:1; белый текст на `danger` (кнопка `danger`) — 3,47:1 в светлой теме и 4,34:1 в тёмной; в светлой теме текст `danger` (сообщение об ошибке под полем) на фоне страницы `background` — 3,27:1, на `surface` — 3,56:1, `success-soft-foreground` на полупрозрачном `success-soft` (`Chip`) на фоне страницы — 4,46:1, приглушённый текст `foreground-muted` (подсказка под полем, подпись невыбранной вкладки) на `background` — 4,43:1, на `surface-secondary` — 4,2:1, на `default` — 4,05:1 (заголовки колонок `Table`, описание карточки `secondary`, плейсхолдер полей `secondary`).
- 1.4.11 (контраст нетекстовых элементов, норма 3:1): граница полей, флажка и радиокнопки прозрачная (`field-border`), и край поля видно только по заливке: `field-background` на фоне страницы `background` — 1,09:1 в светлой теме (неотмеченный флажок — белый квадрат на `#f5f5f5`) и 1,14:1 в тёмной, заливка `default` полей `secondary` на `surface` — 1,19:1 в светлой теме и 1,18:1 в тёмной; дорожка выключенного `Switch` (`default`) на `background` — 1,09:1 в светлой теме и 1,35:1 в тёмной, белый бегунок на ней — 1,19:1 в светлой теме; ручка перетаскивания `TableDragHandle` (`foreground` 20%) на `surface` — 1,52:1 в светлой теме и 1,88:1 в тёмной.

Если вашему продукту нужен уровень AA, переопределите переменные темы (`--tw-color-…`) в своих стилях вне каскадных слоёв, после `ui-kit/style.css`: светлые значения — на `:root`, тёмные — на `.dark` ниже него. Объявление вне слоёв сильнее слоёв библиотеки, поэтому без своего `.dark` значение с `:root` действовало бы и в тёмной теме.

## Разработка

Нужны Node.js 26 (точная версия закреплена в `.node-version`) и pnpm 12.

Vite+ установлен как локальная зависимость проекта, поэтому команды запускаются через pnpm.

| Команда                                 | Что делает                                                                                    |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm install`                          | Установка зависимостей                                                                        |
| `pnpm exec playwright install chromium` | Установка Chromium для тестов историй (один раз и после обновления `playwright`)              |
| `pnpm run build`                        | Сборка библиотеки в `dist/`                                                                   |
| `pnpm run check`                        | Проверка форматирования, линтинг и проверка типов без изменения файлов                        |
| `pnpm run check:fix`                    | То же с форматированием и автоисправлением                                                    |
| `pnpm run dev`                          | Пересборка при изменениях                                                                     |
| `pnpm run fmt`                          | Форматирование кода                                                                           |
| `pnpm run fmt:check`                    | Проверка форматирования                                                                       |
| `pnpm run lint`                         | Линтинг и проверка типов                                                                      |
| `pnpm run lint:fix`                     | Линтинг и проверка типов с автоисправлением                                                   |
| `pnpm run storybook`                    | Storybook на `http://localhost:6006`                                                          |
| `pnpm run storybook:build`              | Сборка статического Storybook в `storybook-static/`                                           |
| `pnpm run test`                         | Тесты однократно: юнит-тесты в jsdom и истории Storybook в Chromium, в светлой и тёмной темах |
| `pnpm run test:coverage`                | Тесты с отчётом о покрытии в `coverage/`                                                      |
| `pnpm run test:watch`                   | Тесты в режиме наблюдения                                                                     |

Пока Storybook запущен, на `http://localhost:6006/mcp` работает MCP-сервер для AI-агентов: он отдаёт документацию компонентов, правила написания историй и запускает их тесты. Claude Code подключает его из `.mcp.json` (при первом запуске попросит подтвердить сервер `storybook`); другим агентам добавьте этот адрес как HTTP MCP-сервер.

Любая другая команда Vite+ доступна через `pnpm exec vp <command>`.

CI (GitHub Actions, `.github/workflows/ci.yml`) на каждый pull request и push в `main` проверяет код, запускает тесты с покрытием и собирает библиотеку и Storybook; из `main` статический Storybook публикуется на Vercel. Для публикации задайте в секретах репозитория `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` и `VERCEL_TOKEN`; проект Vercel не подключайте к репозиторию через Git-интеграцию, иначе Vercel будет публиковать каждый push сам, в обход проверок.

## Добавление компонента

Компоненты организованы по atomic design: `src/atoms/`, `src/molecules/`, `src/organisms/`, `src/templates/`, `src/pages/`. Слой импортирует только из слоёв ниже себя, никогда из своего слоя или слоя выше; за этим следит линтер. Исключение — истории: они показывают компонент вместе с компонентами своего слоя (`Button` со `Spinner`), но не со слоями выше.

1. Создайте `src/<layer>/<Name>/` с файлами `<Name>.stories.tsx`, `<Name>.test.tsx`, `<Name>.tsx`, `<Name>.types.ts` и `index.ts`, а если они нужны, — `<Name>.context.ts` и `<Name>.styles.ts`. В `<Name>.tsx` — только компоненты; типы и интерфейсы пропсов — в `<Name>.types.ts`, карты классов вариантов — в `<Name>.styles.ts`, контекст — в `<Name>.context.ts` (правила — в `.claude/rules/components.md`). Каждая история — ещё и тест: она рендерится в браузере и проверяется на доступность. Взаимодействия проверяет play-функция скрытой истории-теста `<Story>Test` рядом с историей: у истории, которую видят читатели Storybook, play-функции нет (правила — в `.claude/rules/storybook.md`).
2. Опишите компонент, его пропсы и истории JSDoc-комментариями с тегом `@summary` (правила — в разделе «Документация компонентов» в `.claude/rules/components.md`): из них строится документация, которую получают AI-агенты.
3. Стилизуйте его классами Tailwind с префиксом: `tw:flex`, `tw:hover:bg-blue-700`; цвета и шрифт берите из темы в `src/styles.css` (`tw:text-foreground`). Варианты задавайте картой «значение пропса → полная строка классов» (если классы зависят от двух пропсов сразу — двухуровневой картой), условные классы и `className` из пропсов объединяйте через `cn` (`import { cn } from 'cn'`). Тег, если их может быть несколько, задавайте пропом `as`, а `ref` принимайте как обычный проп (правила — в разделе «API компонентов» в `.claude/rules/components.md`).
4. Другие слои импортируйте через алиас `~/` (`~/atoms/Button/index.ts`).
5. Экспортируйте компонент из `<Name>.tsx`, а тип его пропсов — из `<Name>.types.ts` в `index.ts` папки, затем оба — из `src/index.ts`.
6. Запустите `pnpm run check:fix`: он форматирует код и сортирует импорты, классы Tailwind и ключи объектов.

## Коммиты

Сообщения коммитов — по [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): subject`. Перед коммитом Vite+ форматирует и проверяет изменения (`vp check --fix`), commitlint проверяет сообщение.

## Лицензия

[MIT](LICENSE)
