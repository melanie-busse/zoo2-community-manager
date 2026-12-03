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
vi.mock("@/service/frontend/Terrain", () => ({
  updateTerrainOnClient: (...args: any[]) => mockUpdate(...args),
  createTerrainOnClient: (...args: any[]) => mockCreate(...args),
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
import TerrainForm from "./TerrainForm";

const renderForm = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

const getSubmitButton = () =>
  screen.getByRole("button", { name: /^common\.(save|saving)$/ });

const mockLanguages = [
  { code: "de", name: "Deutsch" },
  { code: "en", name: "English" },
];

const mockTerrain = {
  id: 4,
  identifier: "grass",
  terrainTexts: [
    { languageCode: "de", name: "Gras" },
    { languageCode: "en", name: "Grass" },
  ],
};

describe("TerrainForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("zeigt vorhandene Übersetzungen als Zeilen an", () => {
    renderForm(<TerrainForm terrain={mockTerrain} languages={mockLanguages} />);
    expect(screen.getByDisplayValue("Gras")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Grass")).toBeInTheDocument();
    expect(screen.getByText("add-text")).toBeDisabled();
  });

  test("startet beim Anlegen ohne Übersetzungszeilen und fügt die erste Sprache hinzu", () => {
    renderForm(<TerrainForm languages={mockLanguages} />);
    expect(screen.queryByTestId("text-row-de")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("add-text"));
    expect(screen.getByTestId("text-row-de")).toBeInTheDocument();
  });

  test("sendet beim Speichern nur die verbleibenden Übersetzungen", async () => {
    mockUpdate.mockResolvedValue({ id: 4 });
    renderForm(<TerrainForm terrain={mockTerrain} languages={mockLanguages} />);
    fireEvent.click(screen.getByText("remove-en"));
    fireEvent.submit(getSubmitButton().closest("form")!);
    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(4, {
        identifier: "grass",
        terrainTexts: [{ languageCode: "de", name: "Gras" }],
      });
    });
    expect(toast.success).toHaveBeenCalledWith("terrain.form.messages.editSuccess");
    expect(mockPush).toHaveBeenCalledWith("/zoo/terrains");
  });

  test("Abbrechen navigiert ohne Speichern zurück zu /zoo/terrains", () => {
    renderForm(<TerrainForm terrain={mockTerrain} languages={mockLanguages} />);
    fireEvent.click(screen.getByRole("button", { name: "common.messages.cancel" }));
    expect(mockPush).toHaveBeenCalledWith("/zoo/terrains");
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  test("zeigt Warn-Toast ohne Identifier und speichert nicht", async () => {
    renderForm(<TerrainForm languages={mockLanguages} />);
    fireEvent.submit(getSubmitButton().closest("form")!);
    await waitFor(() => {
      expect(toast.warn).toHaveBeenCalledWith("terrain.form.messages.requiredIdentifier");
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  test("Speichern-Button zeigt nur common.save", () => {
    renderForm(<TerrainForm languages={mockLanguages} />);
    expect(screen.getByRole("button", { name: "common.save" })).toBeInTheDocument();
  });
});
