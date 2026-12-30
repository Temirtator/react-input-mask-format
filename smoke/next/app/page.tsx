import InputMask, { formatMask, isMaskComplete, defaultFormatChars } from "react-input-mask-format";
import { kzPhone } from "react-input-mask-format/presets";
import { isValidIin } from "react-input-mask-format/validators";
import { NumberFormat, formatNumber, parseNumber } from "react-input-mask-format/number";
import { DateFormat, formatDate, parseDate } from "react-input-mask-format/date";
import { TimeFormat, formatTime, parseTime } from "react-input-mask-format/time";
import { CardNumberFormat, formatCardNumber, detectCardBrand, isCardExpired } from "react-input-mask-format/card";

export default function Page() {
  const server = [
    formatMask("7011234567", kzPhone),
    String(isMaskComplete("7011234567", kzPhone)),
    Object.keys(defaultFormatChars).join(""),
    formatNumber(1234.5, { thousandSeparator: ",", decimalScale: 2, fixedDecimalScale: true }),
    parseNumber("1,234.50", { thousandSeparator: "," }).value,
    formatDate("2024-05-12", {}),
    parseDate("12.05.2024", {}).value,
    formatTime("0905", {}),
    parseTime("09:05", {}).value,
    formatCardNumber("4111111111111111"),
    String(detectCardBrand("4111")),
    String(isCardExpired(1, 2020))
  ];
  return (
    <form>
      <InputMask {...kzPhone} defaultValue="7011234567" />
      <NumberFormat value="1234.5" thousandSeparator="," />
      <DateFormat defaultValue="2024-05-12" />
      <TimeFormat defaultValue="09:05" />
      <CardNumberFormat defaultValue="4111111111111111" />
      <output>{String(isValidIin("000000000000"))}</output>
      <output id="server">{server.join("|")}</output>
    </form>
  );
}
