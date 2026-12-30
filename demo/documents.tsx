import React, { useState } from "react";
import InputMask from "react-input-mask-format";
import {
  usSsn, usEin, usZip, usZipPlus4, trTckn, trVkn, trIban, trPostal, plPesel, plNip, plRegon, plIban, plPostal
} from "react-input-mask-format/presets";
import type { MaskPreset } from "react-input-mask-format/presets";
import {
  isValidUsSsn, isValidTrTckn, isValidTrVkn, isValidTrIban, isValidPlPesel, isValidPlNip, isValidPlRegon,
  isValidPlIban
} from "react-input-mask-format/validators";

const bg = "#0e1420", panel = "#131c2c", line = "#223049", ink = "#f4f8ff", dim = "#6b7f9c", gold = "#FFC800";
const mono = "ui-monospace, monospace";

type Field = [label: string, name: string, note: string, preset: MaskPreset, validate?: (value: string) => boolean];

const PACKS: Record<string, Field[]> = {
  US: [
    ["SSN", "usSsn", "structure", usSsn, isValidUsSsn],
    ["EIN", "usEin", "", usEin],
    ["ZIP", "usZip", "", usZip],
    ["ZIP+4", "usZipPlus4", "", usZipPlus4]
  ],
  TR: [
    ["T.C. Kimlik No", "trTckn", "checksum", trTckn, isValidTrTckn],
    ["Vergi No", "trVkn", "checksum", trVkn, isValidTrVkn],
    ["IBAN", "trIban", "MOD-97", trIban, isValidTrIban],
    ["Posta kodu", "trPostal", "", trPostal]
  ],
  PL: [
    ["PESEL", "plPesel", "checksum + date", plPesel, isValidPlPesel],
    ["NIP", "plNip", "checksum", plNip, isValidPlNip],
    ["REGON", "plRegon", "checksum", plRegon, isValidPlRegon],
    ["IBAN", "plIban", "MOD-97", plIban, isValidPlIban],
    ["Kod pocztowy", "plPostal", "", plPostal]
  ]
};

function DocumentField({ field }: { field: Field }) {
  const [label, name, note, preset, validate] = field;
  const [value, setValue] = useState("");
  const ok = validate && value.trim() ? validate(value) : null;
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 14, background: panel, border: `1px solid ${line}`,
        borderRadius: 10, padding: "11px 14px"
      }}
    >
      <div style={{ width: 128, flex: "none" }}>
        <div style={{ fontSize: 13, color: ink, fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 11, color: dim, fontFamily: mono }}>{note ? `${name} · ${note}` : name}</div>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center" }} data-testid={`${name}-state`} data-value={value}>
        <InputMask
          {...preset}
          value={value}
          onChange={e => setValue(e.target.value)}
          data-testid={name}
          style={{
            fontFamily: mono, fontSize: 15, background: "#0a0f18", border: "1px solid #2c3d59", borderRadius: 7,
            padding: "9px 12px", color: ink, width: "100%", boxSizing: "border-box"
          }}
        />
        {ok !== null && (
          <span data-testid={`${name}-valid`} style={{ marginLeft: 10, color: ok ? "#7fd6a3" : "#e06c75", fontSize: 13 }}>
            {ok ? "✓" : "✗"}
          </span>
        )}
      </div>
    </div>
  );
}

export function Documents() {
  const [pack, setPack] = useState("US");
  return (
    <section data-testid="documents" style={{ display: "grid", gap: 9 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", color: dim }}>
          Documents beyond the CIS · /presets
        </div>
        <div role="tablist" style={{ display: "flex", gap: 6 }}>
          {Object.keys(PACKS).map(code => (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={pack === code}
              data-testid={`documents-${code}`}
              onClick={() => setPack(code)}
              style={{
                fontFamily: mono, fontSize: 12, fontWeight: 700, cursor: "pointer", padding: "4px 12px",
                borderRadius: 20, border: `1px solid ${pack === code ? gold : line}`,
                background: pack === code ? gold : "transparent", color: pack === code ? bg : dim
              }}
            >
              {code}
            </button>
          ))}
        </div>
      </div>
      {PACKS[pack].map(field => <DocumentField key={field[1]} field={field} />)}
    </section>
  );
}
