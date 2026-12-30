# react-input-mask-format

[English](README.md) · **Русский**

[![npm version](https://img.shields.io/npm/v/react-input-mask-format.svg)](https://www.npmjs.com/package/react-input-mask-format)
[![npm downloads](https://img.shields.io/npm/dm/react-input-mask-format.svg)](https://www.npmjs.com/package/react-input-mask-format)
[![CI](https://github.com/Temirtator/react-input-mask-format/actions/workflows/ci.yml/badge.svg)](https://github.com/Temirtator/react-input-mask-format/actions/workflows/ci.yml)

Маски ввода для React: телефоны, даты, карты, числа, время, свои токены и готовые наборы по странам
(Казахстан, Россия, Узбекистан, Кыргызстан, Беларусь, Таджикистан, Армения, Азербайджан; телефоны и индексы
Грузии, Молдовы, Украины и Туркменистана). Поддерживаемый форк
[react-input-mask](https://github.com/sanniassin/react-input-mask).

**[Демо](https://temirtator.github.io/react-input-mask-format/)** (с песочницей для любой маски) ·
**[Открыть в StackBlitz](https://stackblitz.com/github/Temirtator/react-input-mask-format/tree/master/examples/basic)** ·
**[Changelog](CHANGELOG.md)**

Это краткое руководство. Полная документация — в [английском README](README.md): там подробно разобраны
все свойства, известные ограничения, рецепты и миграция с других библиотек.

## Зачем этот форк

У оригинального `react-input-mask` последний релиз — 2.0.4 (сентябрь 2018), репозиторий в архиве, а его 2.x
использует `findDOMNode`, который убрали в React 19. Здесь:

- React 17–19, без `defaultProps` и `findDOMNode`, работает в StrictMode
- TypeScript, ноль зависимостей, ESM + CJS, отдельные точки входа — в бандл попадает только то, что импортировано
- API совместим с `react-input-mask` v2 и v3-alpha — можно заменить импорт
  ([миграция](README.md#migrating-from-react-input-mask))
- свой компонент в `children` снова работает

Сравнение с `react-imask`, `react-number-format` и `@react-input/mask` —
[в таблице](README.md#compared-with-other-libraries).

## Установка

```
npm install react-input-mask-format
```

Нужен React 17 или новее и окружение с ES2020 (Chrome 80, Firefox 74, Safari 13.1, Node 14 и новее).
Работает с серверным рендерингом и Next.js App Router — подробности
[в разделе Installation](README.md#installation).

## Быстрый старт

```jsx
import InputMask, { useMask } from "react-input-mask-format";
import { kzPhone } from "react-input-mask-format/presets";

// компонент
<InputMask mask="99/99/9999" value={value} onChange={onChange} />

// пресет
<InputMask {...kzPhone} value={phone} onChange={onChange} />

// хук для своего <input>
const ref = useMask({ mask: "+7 (999) 999-99-99" });
<input ref={ref} />
```

## Свойства

| Свойство | Тип | По умолчанию | Что делает |
| --- | --- | :---: | --- |
| `mask` | `string \| Array<string \| RegExp>` | | Формат маски |
| `maskPlaceholder` | `string \| null` | `_` | Чем закрыты незаполненные позиции; `null` — ничем |
| `alwaysShowMask` | `boolean` | `false` | Показывать маску в пустом поле без фокуса |
| `transform` | `"uppercase" \| "lowercase" \| Function` | | Приводит каждый введённый символ до проверки маской |
| `formatChars` | `Record<string, RegExp>` | | Свои токены помимо `9`, `a`, `*` |
| `beforeMaskedStateChange` | `Function` | | Правит значение и выделение перед применением |
| `children` | `ReactElement` | | Другой компонент вместо `<input>` |

В строковой маске `9` — цифра, `a` — латинская буква, `*` — буква или цифра. Чтобы символ формата стал
обычным, экранируйте его обратной чертой: `"+\\9\\98 (99) 999-99-99"`. Маска-массив задаёт правило для каждой
позиции отдельно:

```jsx
<InputMask mask="99/99/99" maskPlaceholder="dd/mm/yy" value="12" /> // 12/mm/yy
<InputMask mask="99/99/99" maskPlaceholder={null} value="12" />     // 12/
<InputMask mask="aaaaaa" transform="uppercase" />                   // "abc" → "ABC"
<InputMask mask="ww-ww" formatChars={{ w: /[a-z]/ }} />
```

`onChange` получает значение вместе с маской (`+7 (701) 234-56-78`). Подробно о каждом свойстве —
[Properties](README.md#properties).

## Хук `useMask`

Вешает маску на ваш `<input>` через ref. Опции те же: `mask`, `maskPlaceholder`, `alwaysShowMask`,
`formatChars`, `transform`, `beforeMaskedStateChange`.

```tsx
const ref = useMask({ mask: "+7 (999) 999-99-99", maskPlaceholder: "_" });
<input ref={ref} name="phone" onChange={(e) => setPhone(e.target.value)} />
```

Поле с `useMask` неуправляемое: `value` из React в него не передают. Для управляемого поля берите `<InputMask>`.

Отформатировать или проверить значение вне поля:

```ts
import { formatMask, isMaskComplete } from "react-input-mask-format";
import { kzPhone } from "react-input-mask-format/presets";

formatMask("7011234567", kzPhone);             // "+7 (701) 123-45-67"
isMaskComplete("+7 (701) 123-45-6_", kzPhone); // false
```

## Пресеты

Готовые конфиги в отдельной точке входа `react-input-mask-format/presets`. Их разворачивают в `<InputMask>`
или передают в `useMask`. Телефонные пресеты сами ставят `inputMode="tel"` и `autoComplete="tel"`, цифровые —
`inputMode="numeric"`.

Общие: `card` (`9999 9999 9999 9999`), `vin` (17 символов без `I`, `O`, `Q`), `iban` (любая страна).

| Страна | Пресеты |
| --- | --- |
| Казахстан | `kzPhone`, `kzIin`, `kzBin`, `kzIban`, `kzPlate`, `kzPostal` |
| Россия | `ruPhone`, `ruInnPerson`, `ruInnCompany`, `ruSnils`, `ruOgrn`, `ruOgrnip`, `ruKpp`, `ruBik`, `ruAccount`, `ruIban`, `ruPlate`, `ruPostal`, `ruPassport` |
| Узбекистан | `uzPhone`, `uzPinfl`, `uzInn`, `uzAccount`, `uzMfo`, `uzPlate`, `uzPlateCompany`, `uzPostal`, `uzPassport` |
| Кыргызстан | `kgPhone`, `kgInnPerson`, `kgInnCompany`, `kgAccount`, `kgBik`, `kgPlate`, `kgPlateCompany`, `kgPostal`, `kgPassport` |
| Беларусь | `byPhone`, `byPersonalId`, `byUnp`, `byIban`, `byPlate`, `byPostal`, `byPassport` |
| Таджикистан | `tjPhone`, `tjInn`, `tjEin`, `tjAccount`, `tjBik`, `tjPlate`, `tjPlateCompany`, `tjPostal` |
| Армения | `amPhone`, `amPsn`, `amTin`, `amAccount`, `amPlate`, `amPostal`, `amPassport` |
| Азербайджан | `azPhone`, `azFin`, `azVoen`, `azIban`, `azPlate`, `azPostal`, `azPassport` |
| Грузия, Молдова, Украина, Туркменистан | `gePhone`, `gePostal`, `mdPhone`, `mdPostal`, `uaPhone`, `uaPostal`, `tmPhone`, `tmPostal` |

Телефоны:

| Пресет | Маска | Пример |
| --- | --- | --- |
| `kzPhone` | `+7 (799) 999-99-99` | `+7 (701) 234-56-78` |
| `ruPhone` | `+7 (999) 999-99-99` (первая цифра 3/4/8/9) | `+7 (912) 345-67-89` |
| `uzPhone` | `+998 (99) 999-99-99` | `+998 (90) 123-45-67` |
| `kgPhone` | `+996 (999) 99-99-99` | `+996 (555) 12-34-56` |
| `byPhone` | `+375 (99) 999-99-99` | `+375 (29) 123-45-67` |
| `tjPhone` | `+992 (99) 999-99-99` | `+992 (93) 123-45-67` |
| `amPhone` | `+374 (99) 99-99-99` | `+374 (77) 12-34-56` |
| `azPhone` | `+994 (99) 999-99-99` | `+994 (50) 123-45-67` |
| `gePhone` | `+995 (999) 99-99-99` | `+995 (555) 12-34-56` |
| `mdPhone` | `+373 (99) 999-999` | `+373 (69) 123-456` |
| `uaPhone` | `+380 (99) 999-99-99` | `+380 (67) 123-45-67` |
| `tmPhone` | `+993 (99) 99-99-99` | `+993 (65) 12-34-56` |

Документы и счета Казахстана и России:

| Пресет | Маска | Пример |
| --- | --- | --- |
| `kzIin`, `kzBin` | `999999999999` | `901010123458` |
| `kzIban` | `KZ99 999* **** **** ****` | `KZ86 125K ZT50 0410 0100` |
| `kzPlate` | `123 ABC 02` | `123 ABC 02` |
| `ruInnPerson` | `999999999999` | `500100732259` |
| `ruInnCompany` | `9999999999` | `7707083893` |
| `ruSnils` | `999-999-999 99` | `112-233-445 95` |
| `ruOgrn` | `9999999999999` | `1027700132195` |
| `ruAccount` | `99999 999 9 9999 9999999` | `40817 810 5 3809 1310419` |
| `ruPlate` | `А 999 АА 999` | `А 123 ВС 77` |
| `ruPassport` | `9999 999999` | `4506 123456` |

Маски и примеры остальных пресетов, а также оговорки по каждой стране — в разделе
[Presets](README.md#presets).

Маски с фиксированным началом (`+7`, `+998`, `KZ…`) понимают вставленный текст и `value` и с префиксом, и без:
в `kzPhone` подойдут `+7 701 …`, `7 701 …` и `"7011234567"`, в `ruPhone` — `+7 912 …` и `8 912 …`. Все правила —
[Masks with a fixed prefix](README.md#masks-with-a-fixed-prefix).

Для поля с выбором страны есть `phonePresets` (пресет по ISO-коду) и `detectPhoneCountry(text)`, который
определяет страну по международному номеру: `+7 701…` → `KZ`, `+7 912…` → `RU`, `+998…` → `UZ`. Готовый пример —
[Phone with a country picker](README.md#phone-with-a-country-picker).

## Валидаторы

Проверка контрольных сумм и формата — в `react-input-mask-format/validators`. Функции принимают и «сырое», и
отформатированное значение; на пустой или неверный ввод возвращают `false`.

```jsx
import { isValidIin, isValidRuAccount, luhn } from "react-input-mask-format/validators";

isValidIin("901010123458");                            // true
isValidRuAccount("40817810538091310419", "044525225"); // true
luhn("4242 4242 4242 4242");                           // true
```

| Функции | Что проверяют |
| --- | --- |
| `luhn` | номер карты, алгоритм Луна |
| `isValidIban(value, country?)` | любой IBAN: структура и MOD-97 |
| `isValidVin` | только формат VIN |
| `isValidIin`, `isValidBin`, `isValidKzIban` | ИИН, БИН и IBAN Казахстана |
| `isValidRuInn`, `isValidRuSnils`, `isValidRuOgrn`, `isValidRuOgrnip` | ИНН, СНИЛС, ОГРН, ОГРНИП |
| `isValidRuAccount(account, bik)`, `isValidRuIban`, `isValidRuKpp`, `isValidRuBik`, `isValidRuPlate` | счёт с БИК, IBAN, КПП, БИК, госномер |
| `isValidUzPinfl`, `isValidUzInn` | ПИНФЛ и ИНН Узбекистана |
| `isValidKgInn`, `isValidKgAccount`, `isValidKgBik` | ИНН, счёт и БИК Кыргызстана |
| `isValidByPersonalId`, `isValidByUnp`, `isValidByIban` | личный номер, УНП и IBAN Беларуси |
| `isValidTjInn` | ИНН Таджикистана |
| `isValidAmPsn`, `isValidAmTin`, `isValidAmAccount` | номер общественных услуг (ՀԾՀ), ИНН и счёт Армении |
| `isValidAzFin`, `isValidAzVoen`, `isValidAzIban` | ФИН, VÖEN и IBAN Азербайджана |

Не у всех документов опубликована контрольная сумма — часть функций проверяет только структуру. Что именно
проверяет каждая, написано в [Validators](README.md#validators).

## Числа и валюта — `react-input-mask-format/number`

```tsx
import { NumberFormat, useNumberFormat, formatNumber } from "react-input-mask-format/number";

<NumberFormat
  value={value ?? ""}
  onValueChange={({ floatValue }) => setValue(floatValue)}
  thousandSeparator="," decimalScale={2} fixedDecimalScale prefix="$ "
/>
// ввод "1234.5" → { value: "1234.5", formattedValue: "$ 1,234.50", floatValue: 1234.5 }

const ref = useNumberFormat({ thousandSeparator: " ", decimalScale: 2 }); // <input ref={ref} />
formatNumber(1234.5, { thousandSeparator: ",", decimalScale: 2, fixedDecimalScale: true }); // "1,234.50"
```

Опции: `thousandSeparator`, `decimalSeparator`, `allowedDecimalSeparators`, `decimalScale`, `fixedDecimalScale`,
`prefix`, `suffix`, `allowNegative`, `allowLeadingZeros`, `isAllowed`. Названия совпадают с `NumericFormat` из
`react-number-format`. Подробнее — [Numbers & currency](README.md#numbers--currency--react-input-mask-formatnumber).

## Время — `react-input-mask-format/time`

```tsx
import { TimeFormat, useTimeFormat, formatTime, parseTime } from "react-input-mask-format/time";

<TimeFormat value={time} onValueChange={(v) => setTime(v.value)} />
const ref = useTimeFormat({ onValueChange: (v) => setTime(v.value) }); // <input ref={ref} />

formatTime("2999");  // "23:59"
parseTime("14:30");  // { value: "14:30", formattedValue: "14:30", complete: true, hours: 14, minutes: 30 }
```

Время в формате `ЧЧ:ММ`, 24 часа. Часы ограничены 23, минуты — 59. `value` пустое, пока время не введено
целиком. Подробнее — [Time](README.md#time--react-input-mask-formattime).

## Дата — `react-input-mask-format/date`

```tsx
import { DateFormat, useDateFormat, formatDate, parseDate } from "react-input-mask-format/date";

<DateFormat value={date} onValueChange={(v) => setDate(v.value)} />            // ДД.ММ.ГГГГ
<DateFormat order="mdy" separator="/" value={date} onValueChange={(v) => setDate(v.value)} />
const ref = useDateFormat({ order: "ymd", separator: "-" }); // <input ref={ref} />

formatDate("2024-05-12");  // "12.05.2024"
parseDate("12.05.2024");   // { value: "2024-05-12", formattedValue: "12.05.2024", complete: true, day: 12, month: 5, year: 2024 }
```

`order` — `"dmy"` (по умолчанию), `"mdy"` или `"ymd"`, `separator` по умолчанию — точка. В `onValueChange`
приходит `value` в ISO-формате `YYYY-MM-DD` при любом порядке и разделителе. Оно пустое, пока дата не введена
целиком или такой даты нет: у `31.04.2024` будет `complete: true` и `value: ""`. Подробнее —
[Date](README.md#date--react-input-mask-formatdate).

## Карты — `react-input-mask-format/card`

Номер карты с определением платёжной системы и группировкой цифр под неё, срок действия `MM/YY` и CVC.

```tsx
import { CardNumberFormat, CardExpiryFormat, CardCvcFormat } from "react-input-mask-format/card";
import type { CardBrand } from "react-input-mask-format/card";

const [number, setNumber] = useState("");
const [brand, setBrand] = useState<CardBrand>();
const [expiry, setExpiry] = useState("");
const [cvc, setCvc] = useState("");

<CardNumberFormat
  value={number}
  onValueChange={(v) => {
    setNumber(v.value);
    setBrand(v.brand);
  }}
/>
<CardExpiryFormat value={expiry} onValueChange={(v) => setExpiry(v.value)} />
<CardCvcFormat brand={brand} value={cvc} onValueChange={(v) => setCvc(v.value)} />
```

Определяются `visa`, `mastercard`, `amex`, `diners`, `discover`, `unionpay`, `jcb`, `maestro`, `mir`, `uzcard`,
`humo`, `belkart` и `elcart`. Логотипов в пакете нет: `brand` приходит строкой, иконки подставляете сами.
У каждого поля есть хук (`useCardNumberFormat`, `useCardExpiryFormat`, `useCardCvcFormat`) и чистые функции:

```ts
import { formatCardNumber, detectCardBrand, isCardExpired } from "react-input-mask-format/card";

formatCardNumber("378282246310005");            // "3782 822463 10005"
detectCardBrand("2200");                        // "mir"
isCardExpired(10, 2026, new Date(2026, 9, 31)); // false: карта действует до конца месяца
```

Подробнее — [Cards](README.md#cards--react-input-mask-formatcard).

## react-hook-form

`InputMask` — управляемый компонент, поэтому его подключают через `Controller`. `isMaskComplete` проверяет,
что заполнены все позиции маски; для документов добавьте валидатор контрольной суммы.

```tsx
import { useForm, Controller } from "react-hook-form";
import InputMask, { isMaskComplete } from "react-input-mask-format";
import { kzPhone } from "react-input-mask-format/presets";

type FormValues = { phone: string };

function Form({ onSubmit }: { onSubmit: (data: FormValues) => void }) {
  const { control, handleSubmit } = useForm<FormValues>({ defaultValues: { phone: "" } });
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="phone"
        control={control}
        rules={{
          required: "Введите телефон",
          validate: (v) => isMaskComplete(v, kzPhone) || "Введите номер полностью",
        }}
        render={({ field, fieldState }) => (
          <>
            <InputMask {...kzPhone} {...field} />
            {fieldState.error && <p role="alert">{fieldState.error.message}</p>}
          </>
        )}
      />
      <button type="submit">Отправить</button>
    </form>
  );
}
```

В форму попадает значение с маской (`"+7 (701) 234-56-78"`); если API ждёт только цифры, уберите лишнее в
`onSubmit`. Варианты с `register` и `useMask`, с числами, датами и картами, а также MUI и Ant Design —
в [Recipes](README.md#recipes).

## Что ещё есть в английском README

- [Known issues](README.md#known-issues) — значения, записанные библиотеками форм, `required` при видимой
  маске, автозаполнение, Playwright, Testing Library, Cypress
- [TypeScript](README.md#typescript) — какие типы экспортирует каждая точка входа
- [Migration](README.md#migration) — переход с 2.x на 3.0, с `react-input-mask`, `react-number-format`,
  `react-imask` и `@react-input/mask`
- [CONTRIBUTING](CONTRIBUTING.md) — как добавить пресет своей страны

Вопросы и идеи — в [Discussions](https://github.com/Temirtator/react-input-mask-format/discussions), ошибки —
в [Issues](https://github.com/Temirtator/react-input-mask-format/issues).
