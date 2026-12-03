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

const mockUpdateBiomeGameOnClient = vi.fn();
const mockCreateBiomeGameOnClient = vi.fn();
vi.mock("@/service/frontend/BiomeGame", () => ({
  updateBiomeGameOnClient: (...args: any[]) => mockUpdateBiomeGameOnClient(...args),
  createBiomeGameOnClient: (...args: any[]) => mockCreateBiomeGameOnClient(...args),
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
import BiomeGameForm from "./BiomeGameForm";

const renderForm = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

const getSubmitButton = () =>
  screen.getByRole("button", { name: /^common\.(save|saving)$/ });

const mockLanguages = [
  { code: "de", name: "Deutsch" },
  { code: "en", name: "English" },
];

const mockGame = {
  id: 3,
  identifier: "play_pond",
  biomeIdentifier: "grassland",
  price: 200,
  pricetype: 1,
  repair: 50,
  repairpricetype: 2,
  texts: [
    { languageCode: "de", name: "Teich" },
    { languageCode: "en", name: "Pond" },
  ],
};

describe("BiomeGameForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("rendert den Identifier als disabled Input", () => {
    renderForm(<BiomeGameForm game={mockGame} languages={mockLanguages} biomes={[]} />);
    const identifierInput = screen.getByDisplayValue("play_pond");
    expect(identifierInput).toBeDisabled();
  });

  test("zeigt vorhandene Texte in den Übersetzungsfeldern an", () => {
    renderForm(<BiomeGameForm game={mockGame} languages={mockLanguages} biomes={[]} />);
    expect(screen.getByDisplayValue("Teich")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Pond")).toBeInTheDocument();
  });

  test("zeigt nur Zeilen für vorhandene Übersetzungen", () => {
    const gameWithoutEn = { ...mockGame, texts: [{ languageCode: "de", name: "Teich" }] };
    renderForm(<BiomeGameForm game={gameWithoutEn} languages={mockLanguages} biomes={[]} />);
    expect(screen.getByTestId("text-row-de")).toBeInTheDocument();
    expect(screen.queryByTestId("text-row-en")).not.toBeInTheDocument();
  });

  test("fügt beim Hinzufügen die nächste freie Sprache hinzu", () => {
    const gameWithoutEn = { ...mockGame, texts: [{ languageCode: "de", name: "Teich" }] };
    renderForm(<BiomeGameForm game={gameWithoutEn} languages={mockLanguages} biomes={[]} />);
    fireEvent.click(screen.getByText("add-text"));
    expect(screen.getByTestId("text-row-en")).toBeInTheDocument();
    expect(screen.getByText("add-text")).toBeDisabled();
  });

  test("entfernt eine Übersetzung und sendet sie nicht mit", async () => {
    mockUpdateBiomeGameOnClient.mockResolvedValue({ id: 3 });
    renderForm(<BiomeGameForm game={mockGame} languages={mockLanguages} biomes={[]} />);
    fireEvent.click(screen.getByText("remove-en"));
    fireEvent.submit(getSubmitButton().closest("form")!);
    await waitFor(() => {
      expect(mockUpdateBiomeGameOnClient).toHaveBeenCalledWith(
        3,
        expect.objectContaining({ texts: [{ languageCode: "de", name: "Teich" }] }),
      );
    });
  });

  test("ruft updateBiomeGameOnClient beim Submit mit korrekten Daten auf", async () => {
    mockUpdateBiomeGameOnClient.mockResolvedValue({ id: 3 });
    renderForm(<BiomeGameForm game={mockGame} languages={mockLanguages} biomes={[]} />);

    fireEvent.submit(getSubmitButton().closest("form")!);

    await waitFor(() => {
      expect(mockUpdateBiomeGameOnClient).toHaveBeenCalledWith(3, {
        identifier: "play_pond",
        biomeIdentifier: "grassland",
        price: 200,
        pricetype: 1,
        repair: 50,
        repairpricetype: 2,
        texts: [
          { languageCode: "de", name: "Teich" },
          { languageCode: "en", name: "Pond" },
        ],
      });
    });
  });

  test("zeigt Success-Toast und navigiert nach /zoo/games bei Erfolg", async () => {
    mockUpdateBiomeGameOnClient.mockResolvedValue({ id: 3 });
    renderForm(<BiomeGameForm game={mockGame} languages={mockLanguages} biomes={[]} />);

    fireEvent.submit(getSubmitButton().closest("form")!);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("game.form.messages.editSuccess");
      expect(mockPush).toHaveBeenCalledWith("/zoo/games");
    });
  });

  test("Abbrechen navigiert ohne Speichern zurück zu /zoo/games", () => {
    renderForm(<BiomeGameForm game={mockGame} languages={mockLanguages} biomes={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "common.messages.cancel" }));
    expect(mockPush).toHaveBeenCalledWith("/zoo/games");
    expect(mockUpdateBiomeGameOnClient).not.toHaveBeenCalled();
  });

  test("zeigt Error-Toast bei fehlgeschlagenem API-Call", async () => {
    mockUpdateBiomeGameOnClient.mockRejectedValue(new Error("Server error"));
    renderForm(<BiomeGameForm game={mockGame} languages={mockLanguages} biomes={[]} />);

    fireEvent.submit(getSubmitButton().closest("form")!);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Server error");
    });
  });

  test("deaktiviert den Submit-Button während des Speicherns", async () => {
    let resolve: (v: any) => void;
    mockUpdateBiomeGameOnClient.mockReturnValue(new Promise((r) => { resolve = r; }));
    renderForm(<BiomeGameForm game={mockGame} languages={mockLanguages} biomes={[]} />);

    const button = getSubmitButton();
    fireEvent.submit(button.closest("form")!);

    await waitFor(() => expect(button).toBeDisabled());
    resolve!({ id: 3 });
  });
});

describe("BiomeGameForm — Create-Modus (kein game prop)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("rendert leere Felder ohne game prop", () => {
    renderForm(<BiomeGameForm languages={mockLanguages} biomes={[]} />);
    const textInputs = screen.getAllByRole("textbox");
    const emptyInputs = textInputs.filter((el) => (el as HTMLInputElement).value === "");
    expect(emptyInputs.length).toBeGreaterThan(0);
  });

  test("zeigt Warn-Toast wenn Identifier leer ist", async () => {
    renderForm(<BiomeGameForm languages={mockLanguages} biomes={[]} />);
    fireEvent.submit(getSubmitButton().closest("form")!);
    await waitFor(() => {
      expect(toast.warn).toHaveBeenCalledWith("game.form.messages.requiredIdentifier");
    });
    expect(mockCreateBiomeGameOnClient).not.toHaveBeenCalled();
  });

  test("ruft createBiomeGameOnClient beim Submit auf", async () => {
    mockCreateBiomeGameOnClient.mockResolvedValue({ id: 99 });
    renderForm(<BiomeGameForm languages={mockLanguages} biomes={[]} />);

    fireEvent.change(screen.getByLabelText("game.identifier"), { target: { value: "play_new" } });
    fireEvent.submit(getSubmitButton().closest("form")!);

    await waitFor(() => {
      expect(mockCreateBiomeGameOnClient).toHaveBeenCalledWith(
        expect.objectContaining({ identifier: "play_new" }),
      );
    });
  });

  test("zeigt Success-Toast und navigiert nach /zoo/games bei Erfolg", async () => {
    mockCreateBiomeGameOnClient.mockResolvedValue({ id: 99 });
    renderForm(<BiomeGameForm languages={mockLanguages} biomes={[]} />);

    fireEvent.change(screen.getByLabelText("game.identifier"), { target: { value: "play_new" } });
    fireEvent.submit(getSubmitButton().closest("form")!);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("game.form.messages.createSuccess");
      expect(mockPush).toHaveBeenCalledWith("/zoo/games");
    });
  });
});
