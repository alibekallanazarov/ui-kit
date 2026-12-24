import './styles.css'

// Язык и направление текста компонентов на React Aria: провайдер из react-aria-components другой версии на них не
// действует.
export { I18nProvider, type I18nProviderProps } from 'react-aria-components/I18nProvider'
export { Avatar, type AvatarProps } from '~/atoms/Avatar/index.ts'
export { Button, type ButtonProps } from '~/atoms/Button/index.ts'
export { Chip, type ChipProps } from '~/atoms/Chip/index.ts'
export { CloseButton, type CloseButtonProps } from '~/atoms/CloseButton/index.ts'
export { Heading, type HeadingProps } from '~/atoms/Heading/index.ts'
export { Input, type InputProps } from '~/atoms/Input/index.ts'
export { Label, type LabelProps } from '~/atoms/Label/index.ts'
export { Link, type LinkProps } from '~/atoms/Link/index.ts'
export { Spinner, type SpinnerProps } from '~/atoms/Spinner/index.ts'
export { Text, type TextProps } from '~/atoms/Text/index.ts'
export { Tooltip, type TooltipProps, TooltipTrigger, type TooltipTriggerProps } from '~/atoms/Tooltip/index.ts'
export {
  ButtonGroup,
  type ButtonGroupProps,
  ButtonGroupSeparator,
  type ButtonGroupSeparatorProps,
} from '~/molecules/ButtonGroup/index.ts'
export {
  Card,
  CardCloseButton,
  type CardCloseButtonProps,
  CardContent,
  type CardContentProps,
  CardDescription,
  type CardDescriptionProps,
  CardFooter,
  type CardFooterProps,
  CardHeader,
  type CardHeaderProps,
  CardImage,
  type CardImageProps,
  type CardProps,
  CardTitle,
  type CardTitleProps,
} from '~/molecules/Card/index.ts'
export { Checkbox, type CheckboxProps } from '~/molecules/Checkbox/index.ts'
export {
  InputGroup,
  InputGroupInput,
  type InputGroupInputProps,
  InputGroupPrefix,
  type InputGroupPrefixProps,
  type InputGroupProps,
  InputGroupSuffix,
  type InputGroupSuffixProps,
} from '~/molecules/InputGroup/index.ts'
export {
  Modal,
  ModalBody,
  type ModalBodyProps,
  ModalCloseButton,
  type ModalCloseButtonProps,
  ModalFooter,
  type ModalFooterProps,
  ModalHeader,
  type ModalHeaderProps,
  ModalHeading,
  type ModalHeadingProps,
  ModalIcon,
  type ModalIconProps,
  type ModalProps,
  ModalTrigger,
  type ModalTriggerProps,
} from '~/molecules/Modal/index.ts'
export { Radio, type RadioProps } from '~/molecules/Radio/index.ts'
export {
  Select,
  SelectItem,
  type SelectItemProps,
  type SelectProps,
  SelectSection,
  type SelectSectionProps,
} from '~/molecules/Select/index.ts'
export { Switch, type SwitchProps } from '~/molecules/Switch/index.ts'
export {
  Table,
  TableBody,
  type TableBodyProps,
  TableCell,
  type TableCellProps,
  TableColumn,
  type TableColumnProps,
  TableContent,
  type TableContentProps,
  TableDragHandle,
  type TableDragHandleProps,
  TableEmpty,
  type TableEmptyProps,
  TableFooter,
  type TableFooterProps,
  TableHeader,
  type TableHeaderProps,
  type TableProps,
  TableRow,
  type TableRowProps,
} from '~/molecules/Table/index.ts'
export {
  Tab,
  TabList,
  type TabListProps,
  TabPanel,
  type TabPanelProps,
  type TabProps,
  Tabs,
  TabSeparator,
  type TabSeparatorProps,
  type TabsProps,
} from '~/molecules/Tabs/index.ts'
export { TextField, type TextFieldProps } from '~/molecules/TextField/index.ts'
export {
  toast,
  Toast,
  ToastActionButton,
  type ToastActionButtonProps,
  ToastCloseButton,
  type ToastCloseButtonProps,
  ToastContent,
  type ToastContentProps,
  type ToastContentValue,
  ToastDescription,
  type ToastDescriptionProps,
  ToastIndicator,
  type ToastIndicatorProps,
  type ToastOptions,
  type ToastProps,
  ToastQueue,
  type ToastQueueOptions,
  ToastRegion,
  type ToastRegionProps,
  ToastTitle,
  type ToastTitleProps,
} from '~/molecules/Toast/index.ts'
export { CheckboxGroup, type CheckboxGroupProps } from '~/organisms/CheckboxGroup/index.ts'
export { RadioGroup, type RadioGroupProps } from '~/organisms/RadioGroup/index.ts'
export { SwitchField, type SwitchFieldProps } from '~/organisms/SwitchField/index.ts'
export { SignUpPage, type SignUpPageProps } from '~/pages/SignUpPage/index.ts'
export { AuthTemplate, type AuthTemplateProps } from '~/templates/AuthTemplate/index.ts'
