import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import InputMask, { isMaskComplete } from "../../src/index";
import { kzPhone, kzIin } from "../../src/presets";
import { isValidIin } from "../../src/validators";
import { NumberFormat } from "../../src/number";

const schema = z.object({
  phone: z
    .string()
    .refine((value) => isMaskComplete(value, kzPhone), "Enter the full number")
    .transform((value) => "+" + value.replace(/\D/g, "")),
  iin: z.string().refine(isValidIin, "Invalid IIN"),
  amount: z.number("Enter an amount").positive("Enter an amount")
});

function Form({ onSubmit }: { onSubmit: (data: z.output<typeof schema>) => void }) {
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { phone: "", iin: "" }
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="phone"
        control={control}
        render={({ field }) => <InputMask {...kzPhone} {...field} data-testid="phone" />}
      />
      <Controller
        name="iin"
        control={control}
        render={({ field }) => <InputMask {...kzIin} {...field} data-testid="iin" />}
      />
      <Controller
        name="amount"
        control={control}
        render={({ field }) => (
          <NumberFormat
            name={field.name}
            ref={field.ref}
            value={field.value ?? ""}
            onValueChange={(values) => field.onChange(values.floatValue)}
            onBlur={field.onBlur}
            thousandSeparator=","
            data-testid="amount"
          />
        )}
      />
      {Object.values(formState.errors).map((error) => <p role="alert" key={error.message}>{error.message}</p>)}
      <button type="submit">Send</button>
    </form>
  );
}

describe("recipe: react-hook-form + zodResolver", () => {
  it("submits the phone as digits, the IIN and the amount as a number", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Form onSubmit={onSubmit} />);
    await user.click(screen.getByTestId("phone"));
    await user.keyboard("012345678");
    await user.click(screen.getByTestId("iin"));
    await user.keyboard("901010123458");
    await user.click(screen.getByTestId("amount"));
    await user.keyboard("1234.5");
    expect(screen.getByTestId("amount")).toHaveValue("1,234.5");
    await user.click(screen.getByText("Send"));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toEqual({ phone: "+77012345678", iin: "901010123458", amount: 1234.5 });
  });

  it("shows the schema's messages for an incomplete phone, a wrong IIN and an empty amount", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Form onSubmit={onSubmit} />);
    await user.click(screen.getByTestId("phone"));
    await user.keyboard("01");
    await user.click(screen.getByTestId("iin"));
    await user.keyboard("901010123450");
    await user.click(screen.getByText("Send"));
    const alerts = await screen.findAllByRole("alert");
    expect(alerts.map((alert) => alert.textContent).sort()).toEqual([
      "Enter an amount", "Enter the full number", "Invalid IIN"
    ]);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a focused, untouched phone although the field shows the template", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Form onSubmit={onSubmit} />);
    await user.click(screen.getByTestId("phone"));
    expect(screen.getByTestId("phone")).toHaveValue("+7 (7__) ___-__-__");
    await user.click(screen.getByText("Send"));
    expect(await screen.findByText("Enter the full number")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
