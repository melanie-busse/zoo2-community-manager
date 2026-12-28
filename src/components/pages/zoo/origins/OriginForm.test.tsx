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
vi.mock("@/service/frontend/Origin", () => ({
  updateOriginOnClient: (...args: any[]) => mockUpdate(...args),
  createOriginOnClient: (...args: any[]) => mockCreate(...args),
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
            value={row.originName}
            onChange={(e) => onChange(row.id, "originName", e.target.value)}
          />
          <textarea
            aria-label={`desc-${row.id}`}
            value={row.originDescription}
            onChange={(e) => onChange(row.id, "originDescription", e.target.value)}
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
import OriginForm from "./OriginForm";

const renderForm = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

const getSubmitButton = () =>
  screen.getByRole("button", { name: /^common\.(save|saving)$/ });

const mockLanguages = [
  { code: "de", name: "Deutsch" },
  { code: "en", name: "English" },
];

const mockOrigin = {
  id: 2,
  identifier: "shop",
  origintext: [
    { languageCode: "de", originName: "Laden", originDescription: "Im Laden kaufen" },
    { languageCode: "en", originName: "Shop", originDescription: null },
  ],
};

describe("OriginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("zeigt Name und Beschreibung vorhandener Übersetzungen an", () => {
    renderForm(<OriginForm origin={mockOrigin} languages={mockLanguages} />);
    expect(screen.getByDisplayValue("Laden")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Im Laden kaufen")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Shop")).toBeInTheDocument();
  });

  test("blendet leere Übersetzungen aus dem alten Formular aus", () => {
    const withEmpty = {
      ...mockOrigin,
      origintext: [
        { languageCode: "de", originName: "Laden", originDescription: "" },
        { languageCode: "en", originName: "", originDescription: "" },
      ],
    };
    renderForm(<OriginForm origin={withEmpty} languages={mockLanguages} />);
    expect(screen.getByTestId("text-row-de")).toBeInTheDocument();
    expect(screen.queryByTestId("text-row-en")).not.toBeInTheDocument();
  });

  test("sendet beim Speichern nur die verbleibenden Übersetzungen inkl. Beschreibung", async () => {
    mockUpdate.mockResolvedValue({ id: 2 });
    renderForm(<OriginForm origin={mockOrigin} languages={mockLanguages} />);
    fireEvent.click(screen.getByText("remove-en"));
    fireEvent.change(screen.getByLabelText("desc-de"), { target: { value: "Neu" } });
    fireEvent.submit(getSubmitButton().closest("form")!);
    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(2, {
        identifier: "shop",
        texts: [{ languageCode: "de", originName: "Laden", originDescription: "Neu" }],
      });
    });
    expect(mockPush).toHaveBeenCalledWith("/zoo/origins");
  });

  test("fügt beim Anlegen die erste Sprache hinzu", () => {
    renderForm(<OriginForm languages={mockLanguages} />);
    expect(screen.queryByTestId("text-row-de")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("add-text"));
    expect(screen.getByTestId("text-row-de")).toBeInTheDocument();
  });

  test("Abbrechen navigiert ohne Speichern zurück zu /zoo/origins", () => {
    renderForm(<OriginForm origin={mockOrigin} languages={mockLanguages} />);
    fireEvent.click(screen.getByRole("button", { name: "common.messages.cancel" }));
    expect(mockPush).toHaveBeenCalledWith("/zoo/origins");
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  test("Speichern-Button zeigt nur common.save", () => {
    renderForm(<OriginForm languages={mockLanguages} />);
    expect(screen.getByRole("button", { name: "common.save" })).toBeInTheDocument();
  });
});
