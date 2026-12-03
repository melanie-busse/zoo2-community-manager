import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, test, expect, vi, beforeEach } from "vitest";

vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string) => `${ns}.${key}`,
}));

vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn(), warn: vi.fn() },
}));

const mockPush = vi.fn();
vi.mock("@/i18n/routing", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockUpdate = vi.fn();
const mockCreate = vi.fn();
vi.mock("@/service/frontend/BiomeDecoration", () => ({
  updateBiomeDecorationOnClient: (...args: any[]) => mockUpdate(...args),
  createBiomeDecorationOnClient: (...args: any[]) => mockCreate(...args),
}));

vi.mock("@/components/page-structure/Elements/InfoAccordion", () => ({
  default: ({ title, children }: any) => (
    <div>
      <span>{title}</span>
      {children}
    </div>
  ),
}));
vi.mock("@/components/ui/form/styling/FormGrid", () => ({ default: ({ children }: any) => <div>{children}</div> }));
vi.mock("@/components/ui/form/styling/Column", () => ({ default: ({ children }: any) => <div>{children}</div> }));
vi.mock("@/components/ui/form/styling/SectionColumn", () => ({ default: ({ children }: any) => <div>{children}</div> }));
vi.mock("@/components/ui/form/styling/FormGroup", () => ({ default: ({ children }: any) => <div>{children}</div> }));
vi.mock("@/components/ui/form/styling/FormRow", () => ({ default: ({ children }: any) => <div>{children}</div> }));
vi.mock("@/components/ui/form/Label", () => ({
  default: ({ children, htmlFor }: any) => <label htmlFor={htmlFor}>{children}</label>,
}));
vi.mock("@/components/ui/form/InputField", () => ({
  default: ({ id, value, onChange, disabled, type }: any) => (
    <input id={id} type={type ?? "text"} value={value} onChange={onChange} disabled={disabled} />
  ),
}));
vi.mock("@/components/ui/form/Selectbox", () => ({
  default: ({ id, value, onChange, options }: any) => (
    <select id={id} value={value} onChange={onChange}>
      {options?.map((o: any) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  ),
}));
vi.mock("@/components/ui/form/DynamicRowInput", () => ({
  default: ({ rows, onAdd, onRemove, onChange, disabledAdd }: any) => (
    <div>
      {rows.map((row: any) => (
        <div key={row.id} data-testid={`text-row-${row.id}`}>
          <input
            aria-label={`name-${row.id}`}
            value={row.name}
            onChange={(e) => onChange(row.id, "name", e.target.value)}
          />
          <button type="button" onClick={() => onRemove(row.id)}>remove-{row.id}</button>
        </div>
      ))}
      <button type="button" onClick={onAdd} disabled={disabledAdd}>add-text</button>
    </div>
  ),
}));
vi.mock("@/components/ui/form/SubmitButton", () => ({
  default: ({ label, isSubmitting }: any) => (
    <button type="submit" disabled={isSubmitting}>{label}</button>
  ),
}));

import { toast } from "react-toastify";
import { ThemeProvider } from "styled-components";
import { theme } from "@/styles/theme";
import BiomeDecorationForm from "./BiomeDecorationForm";

const renderForm = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

const getSubmitButton = () =>
  screen.getByRole("button", { name: /^common\.(save|saving)$/ });

const mockLanguages = [
  { code: "de", name: "Deutsch" },
  { code: "en", name: "English" },
];

const mockBiomes = [{ id: 7, identifier: "savanna", biomestext: [{ biomeName: "Savanne" }] }];

const mockDecoration = {
  id: 5,
  identifier: "rock",
  biomeId: 7,
  price: 300,
  pricetype: 1,
  popularity: 4,
  texts: [
    { languageCode: "de", name: "Stein" },
    { languageCode: "en", name: "Rock" },
  ],
};

describe("BiomeDecorationForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("zeigt vorhandene Übersetzungen als Zeilen an", () => {
    renderForm(<BiomeDecorationForm decoration={mockDecoration} languages={mockLanguages} biomes={mockBiomes} />);
    expect(screen.getByDisplayValue("Stein")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Rock")).toBeInTheDocument();
    expect(screen.getByText("add-text")).toBeDisabled();
  });

  test("fügt beim Hinzufügen die nächste freie Sprache hinzu", () => {
    const deOnly = { ...mockDecoration, texts: [{ languageCode: "de", name: "Stein" }] };
    renderForm(<BiomeDecorationForm decoration={deOnly} languages={mockLanguages} biomes={mockBiomes} />);
    expect(screen.queryByTestId("text-row-en")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("add-text"));
    expect(screen.getByTestId("text-row-en")).toBeInTheDocument();
  });

  test("sendet beim Speichern nur die verbleibenden Übersetzungen", async () => {
    mockUpdate.mockResolvedValue({ id: 5 });
    renderForm(<BiomeDecorationForm decoration={mockDecoration} languages={mockLanguages} biomes={mockBiomes} />);
    fireEvent.click(screen.getByText("remove-en"));
    fireEvent.submit(getSubmitButton().closest("form")!);
    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(5, {
        identifier: "rock",
        biomeId: 7,
        price: 300,
        pricetype: 1,
        popularity: 4,
        texts: [{ languageCode: "de", name: "Stein" }],
      });
    });
    expect(toast.success).toHaveBeenCalledWith("decoration.form.messages.editSuccess");
    expect(mockPush).toHaveBeenCalledWith("/zoo/decorations");
  });

  test("Abbrechen navigiert ohne Speichern zurück zu /zoo/decorations", () => {
    renderForm(<BiomeDecorationForm decoration={mockDecoration} languages={mockLanguages} biomes={mockBiomes} />);
    fireEvent.click(screen.getByRole("button", { name: "common.messages.cancel" }));
    expect(mockPush).toHaveBeenCalledWith("/zoo/decorations");
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  test("zeigt Warn-Toast ohne Biom und speichert nicht", async () => {
    renderForm(<BiomeDecorationForm languages={mockLanguages} biomes={mockBiomes} />);
    fireEvent.change(screen.getByLabelText("decoration.identifier"), { target: { value: "new_deco" } });
    fireEvent.submit(getSubmitButton().closest("form")!);
    await waitFor(() => {
      expect(toast.warn).toHaveBeenCalledWith("decoration.form.messages.requiredBiome");
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  test("Speichern-Button zeigt nur common.save", () => {
    renderForm(<BiomeDecorationForm languages={mockLanguages} biomes={mockBiomes} />);
    expect(screen.getByRole("button", { name: "common.save" })).toBeInTheDocument();
  });
});
