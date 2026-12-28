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
vi.mock("@/service/frontend/Npc", () => ({
  updateNpcOnClient: (...args: any[]) => mockUpdate(...args),
  createNpcOnClient: (...args: any[]) => mockCreate(...args),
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
          <textarea
            aria-label={`desc-${row.id}`}
            value={row.description}
            onChange={(e) => onChange(row.id, "description", e.target.value)}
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
import NpcForm from "./NpcForm";

const renderForm = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

const getSubmitButton = () =>
  screen.getByRole("button", { name: /^common\.(save|saving)$/ });

const mockLanguages = [
  { code: "de", name: "Deutsch" },
  { code: "en", name: "English" },
];

const mockNpc = {
  id: 9,
  identifier: "zookeeper",
  optainedFrom: "Shop",
  popularity: 20,
  texts: [
    { languageCode: "de", name: "Tierpfleger", description: "Hilft im Zoo" },
    { languageCode: "en", name: "Zookeeper", description: "" },
  ],
};

describe("NpcForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("zeigt Name und Beschreibung vorhandener Übersetzungen an", () => {
    renderForm(<NpcForm npc={mockNpc} languages={mockLanguages} />);
    expect(screen.getByDisplayValue("Tierpfleger")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Hilft im Zoo")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Zookeeper")).toBeInTheDocument();
  });

  test("blendet leere Übersetzungen aus dem alten Formular aus", () => {
    const withEmpty = {
      ...mockNpc,
      texts: [
        { languageCode: "de", name: "Tierpfleger", description: "" },
        { languageCode: "en", name: "", description: "" },
      ],
    };
    renderForm(<NpcForm npc={withEmpty} languages={mockLanguages} />);
    expect(screen.getByTestId("text-row-de")).toBeInTheDocument();
    expect(screen.queryByTestId("text-row-en")).not.toBeInTheDocument();
  });

  test("sendet beim Speichern nur die verbleibenden Übersetzungen inkl. Beschreibung", async () => {
    mockUpdate.mockResolvedValue({ id: 9 });
    renderForm(<NpcForm npc={mockNpc} languages={mockLanguages} />);
    fireEvent.click(screen.getByText("remove-en"));
    fireEvent.change(screen.getByLabelText("desc-de"), { target: { value: "Neu" } });
    fireEvent.submit(getSubmitButton().closest("form")!);
    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(9, {
        identifier: "zookeeper",
        optainedFrom: "Shop",
        popularity: 20,
        texts: [{ languageCode: "de", name: "Tierpfleger", description: "Neu" }],
      });
    });
    expect(mockPush).toHaveBeenCalledWith("/zoo/npcs");
  });

  test("fügt beim Anlegen die erste Sprache hinzu", () => {
    renderForm(<NpcForm languages={mockLanguages} />);
    expect(screen.queryByTestId("text-row-de")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("add-text"));
    expect(screen.getByTestId("text-row-de")).toBeInTheDocument();
  });

  test("Abbrechen navigiert ohne Speichern zurück zu /zoo/npcs", () => {
    renderForm(<NpcForm npc={mockNpc} languages={mockLanguages} />);
    fireEvent.click(screen.getByRole("button", { name: "common.messages.cancel" }));
    expect(mockPush).toHaveBeenCalledWith("/zoo/npcs");
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  test("Speichern-Button zeigt nur common.save", () => {
    renderForm(<NpcForm languages={mockLanguages} />);
    expect(screen.getByRole("button", { name: "common.save" })).toBeInTheDocument();
  });
});
