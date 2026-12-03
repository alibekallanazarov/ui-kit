import { createContext } from 'react'

// Ошибка группы флажков: id сообщения об ошибке CheckboxGroup, пока у него есть errorMessage. Каждый Checkbox внутри
// становится ошибочным (aria-invalid, красные рамка и подпись), как в макете, и ссылается на сообщение через
// aria-describedby: не все скринридеры читают описание fieldset, переходя к флажку. Контекст объявлен в молекуле, а
// заполняет его организм: слой импортирует только из слоёв ниже себя.
export const CheckboxGroupErrorContext = createContext<string | undefined>(undefined)
