import { describe, it, expect } from "vitest";
import { z } from "zod";
import * as v from "valibot";
import * as yup from "yup";
import { isMaskComplete } from "../../src/index";
import { kzPhone } from "../../src/presets";
import { isValidIin } from "../../src/validators";

const valid = { phone: "+7 (701) 234-56-78", iin: "901010123458", amount: 1234.5 };

describe("recipe: Zod", () => {
  const schema = z.object({
    phone: z
      .string()
      .refine((value) => isMaskComplete(value, kzPhone), "Enter the full number")
      .transform((value) => "+" + value.replace(/\D/g, "")),
    iin: z.string().refine(isValidIin, "Invalid IIN"),
    amount: z.number("Enter an amount").positive("Enter an amount")
  });

  it("accepts a complete phone, a valid IIN and a number, and stores the phone as digits", () => {
    expect(schema.parse(valid)).toEqual({ phone: "+77012345678", iin: "901010123458", amount: 1234.5 });
  });

  it.each(["", "+7 (7__) ___-__-__", "+7 (701) 234-56-7_"])("rejects the phone %j", (phone) => {
    const result = schema.safeParse({ ...valid, phone });
    expect(result.success).toBe(false);
    expect(result.error!.issues.map((issue) => [issue.path.join("."), issue.message])).toEqual([
      ["phone", "Enter the full number"]
    ]);
  });

  it("rejects an IIN with a wrong check digit and a missing amount", () => {
    const result = schema.safeParse({ ...valid, iin: "901010123450", amount: undefined });
    expect(result.error!.issues.map((issue) => [issue.path.join("."), issue.message])).toEqual([
      ["iin", "Invalid IIN"],
      ["amount", "Enter an amount"]
    ]);
  });

  it("infers the masked text as input and the digits as output", () => {
    const input: z.input<typeof schema> = valid;
    const output: z.output<typeof schema> = schema.parse(input);
    expect(output.phone).toBe("+77012345678");
  });
});

describe("recipe: Valibot", () => {
  const schema = v.object({
    phone: v.pipe(
      v.string(),
      v.check((value) => isMaskComplete(value, kzPhone), "Enter the full number"),
      v.transform((value) => "+" + value.replace(/\D/g, ""))
    ),
    iin: v.pipe(v.string(), v.check(isValidIin, "Invalid IIN"))
  });

  it("accepts a complete phone and a valid IIN, and stores the phone as digits", () => {
    expect(v.parse(schema, { phone: valid.phone, iin: valid.iin })).toEqual({
      phone: "+77012345678",
      iin: "901010123458"
    });
  });

  it("rejects an incomplete phone and an invalid IIN with the messages", () => {
    const result = v.safeParse(schema, { phone: "+7 (701) 234-__-__", iin: "901010123450" });
    expect(result.success).toBe(false);
    expect(result.issues!.map((issue) => issue.message)).toEqual(["Enter the full number", "Invalid IIN"]);
  });
});

describe("recipe: Yup", () => {
  const schema = yup.object({
    phone: yup
      .string()
      .required("Enter a phone")
      .test("complete", "Enter the full number", (value) => isMaskComplete(value, kzPhone)),
    iin: yup.string().required("Enter an IIN").test("iin", "Invalid IIN", (value) => isValidIin(value))
  });

  it("accepts a complete phone and a valid IIN", async () => {
    await expect(schema.validate({ phone: valid.phone, iin: valid.iin })).resolves.toEqual({
      phone: valid.phone,
      iin: valid.iin
    });
  });

  it("rejects an incomplete phone and an invalid IIN with the messages", async () => {
    const error = await schema
      .validate({ phone: "+7 (701) 234-__-__", iin: "901010123450" }, { abortEarly: false })
      .catch((caught: yup.ValidationError) => caught);
    expect((error as yup.ValidationError).errors).toEqual(["Enter the full number", "Invalid IIN"]);
  });

  it("asks for the phone when it is empty", async () => {
    await expect(schema.validateAt("phone", { phone: "" })).rejects.toThrow("Enter a phone");
  });
});

describe("digits of a masked value", () => {
  it("keeps the digits of the fixed parts, so an untouched template is not empty", () => {
    expect("+7 (7__) ___-__-__".replace(/\D/g, "")).toBe("77");
    expect("+7 (701) 234-56-78".replace(/\D/g, "")).toBe("77012345678");
  });
});
