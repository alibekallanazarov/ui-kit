import { Person } from '@gravity-ui/icons'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, waitFor } from 'storybook/test'

import { Text } from '~/atoms/Text/index.ts'

import avatar from './assets/avatar.png'
import { Avatar } from './Avatar.tsx'

// Иконка person из макета — Person Gravity UI: аватар задаёт ей размер, цвет — currentColor, то есть цвет запасного
// содержимого. aria-hidden: имя аватару задаёт aria-label.

const meta = {
  component: Avatar,
} satisfies Meta<typeof Avatar>

export default meta

type Story = StoryObj<typeof meta>

// Ожидание картинки: в начале полного прогона сервер Vite занят, и она загружается дольше секунды, которую waitFor ждёт
// по умолчанию.
const imageTimeout = { timeout: 5000 }

/**
 * Инициалы, когда фото нет, например у получателя перевода из контактов. Вид по умолчанию; имя для скринридеров задаёт
 * `aria-label`.
 *
 * @summary Инициалы на серой подложке (default)
 */
export const Initials: Story = {
  args: { 'aria-label': 'Дилноза Каримова', children: 'ДК' },
}

export const InitialsTest: Story = {
  ...Initials,
  play: async ({ canvas }) => {
    // Скринридер читает имя, а не инициалы.
    await expect(canvas.getByRole('img', { name: 'Дилноза Каримова' })).toHaveTextContent('ДК')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Инициалы на бледной подложке цвета: в плотных списках, где аватар второстепенен, а цвет помогает различать людей.
 *
 * @summary Инициалы на бледной подложке цвета (soft)
 */
export const InitialsSoft: Story = {
  args: { 'aria-label': 'Жасур Турсунов', children: 'ЖТ', color: 'accent', variant: 'soft' },
}

/**
 * Иконка, когда нет ни фото, ни имени, например у неизвестного отправителя.
 *
 * @summary Иконка человека без фото и имени (svg в children)
 */
export const Icon: Story = {
  args: { 'aria-label': 'Неизвестный отправитель', children: <Person aria-hidden="true" /> },
}

/**
 * Иконка на бледной подложке цвета, например у подтверждённого получателя в списке.
 *
 * @summary Иконка на бледной подложке цвета (soft)
 */
export const IconSoft: Story = {
  args: {
    'aria-label': 'Подтверждённый получатель',
    children: <Person aria-hidden="true" />,
    color: 'success',
    variant: 'soft',
  },
}

/**
 * Фото человека в профиле или на счёте. Инициалы в `children` видны, пока фото загружается, и остаются, если оно не
 * загрузилось.
 *
 * @summary Фото с инициалами на время загрузки (src)
 */
export const Photo: Story = {
  args: { 'aria-label': 'Мадина Юсупова', children: 'МЮ', src: avatar },
}

export const PhotoTest: Story = {
  ...Photo,
  play: async ({ canvas }) => {
    // Загруженное фото заменяет инициалы.
    await waitFor(() => expect(canvas.queryByText('МЮ')).not.toBeInTheDocument(), imageTimeout)
    await expect(canvas.getByRole('img', { name: 'Мадина Юсупова' })).toBeVisible()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Фото не загрузилось, например адрес устарел: аватар показывает инициалы.
 *
 * @summary Инициалы вместо незагрузившегося фото (children)
 */
export const BrokenPhoto: Story = {
  args: { 'aria-label': 'Мадина Юсупова', children: 'МЮ', color: 'warning', src: 'missing-avatar.png' },
}

export const BrokenPhotoTest: Story = {
  ...BrokenPhoto,
  play: async ({ canvas, canvasElement }) => {
    // Картинка по битому адресу загружается с ошибкой: она завершена, но без ширины.
    const image = canvasElement.querySelector('img')
    await waitFor(() => expect(image?.complete === true && image.naturalWidth === 0).toBe(true), imageTimeout)

    // Инициалы остаются на месте битой картинки, а сама она невидима.
    await expect(canvas.getByText('МЮ')).toBeVisible()
    await expect(image).not.toBeVisible()
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}

/**
 * Аватар рядом с именем, например в строке истории переводов: имя уже написано, поэтому аватар — оформление без
 * `aria-label`, и скринридер не читает имя дважды.
 *
 * @summary Аватар рядом с именем (без aria-label)
 */
export const WithName: Story = {
  args: { children: 'ДК', color: 'danger', variant: 'soft' },
  render: (args) => (
    <Text as="div" size="sm" weight="medium">
      <Avatar {...args} /> Дилноза Каримова
    </Text>
  ),
}

export const WithNameTest: Story = {
  ...WithName,
  play: async ({ canvas }) => {
    // Аватар скрыт от скринридеров, имя читается из текста.
    await expect(canvas.getByText('ДК')).toHaveAttribute('aria-hidden', 'true')
  },
  tags: ['!autodocs', '!dev', '!manifest'],
}
