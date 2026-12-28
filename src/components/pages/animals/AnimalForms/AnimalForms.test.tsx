import React from "react";
import { render as rtlRender, screen, fireEvent, waitFor } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { theme } from "@/styles/theme";

const render = (ui: React.ReactElement) =>
  rtlRender(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
import { describe, test, expect, vi, beforeEach } from "vitest";

import { useAnimalStore } from "@/store/useAnimalStore";
import { toast } from "react-toastify";
import AnimalForm from "./AnimalForm";

vi.mock("@/store/useAnimalStore", () => ({
  useAnimalStore: vi.fn(),
}));

vi.mock("react-toastify", () => ({
  toast: {
    warn: vi.fn(),
    success: vi.fn(),
  },
}));

vi.mock("next-intl", () => ({
  useTranslations: (namespace: string) => {
    return (key: string) => `${namespace}.${key}`;
  },
}));

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));

vi.mock("next/image", () => ({
  default: ({ src, alt, ...props }: any) => <img src={src} alt={alt} {...props} />,
}));

vi.mock("./AnimalForms.style", () => ({
  FormGrid: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Column: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  FooterSection: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SectionColumn: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  FormGroup: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  FormRow: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  ActionRow: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  InputsContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Label: ({ children, htmlFor }: any) => <label htmlFor={htmlFor}>{children}</label>,
}));

vi.mock("@/components/ui/form/sections/BasicInfoSection", () => ({
  default: ({ formData, setFormData }: any) => (
    <div>
      <label htmlFor="releaseDate">Release Date</label>
      <input
        id="releaseDate"
        type="date"
        value={formData.releaseDate || ""}
        onChange={(e) => setFormData({ ...formData, releaseDate: e.target.value })}
      />
    </div>
  ),
}));

vi.mock("@/components/ui/form/sections/EnclosureTypeSection", () => ({
  default: ({ formData, setFormData }: any) => (
    <div>
      <label htmlFor="biomeId">Gehegetyp</label>
      <select
        id="biomeId"
        value={formData.biomeId || ""}
        onChange={(e) =>
          setFormData({
            ...formData,
            biomeId: e.target.value ? parseInt(e.target.value, 10) : null,
          })
        }
      >
        <option value="">Bitte wählen</option>
        <option value="1">Grasland</option>
      </select>
    </div>
  ),
}));

vi.mock("@/components/ui/form/sections/PriceSection", () => ({ default: () => <div>PriceSection</div> }));
vi.mock("@/components/ui/form/sections/BreedingSection", () => ({ BreedingSection: () => <div>BreedingSection</div> }));
vi.mock("@/components/ui/form/sections/XpActionSection", () => ({ default: () => <div>XpActionSection</div> }));
vi.mock("@/components/ui/form/sections/EnclosureCapacitySection", () => ({ default: () => <div>CapacitySection</div> }));
vi.mock("@/components/ui/form/sections/OriginSection", () => ({ default: () => <div>OriginSection</div> }));
vi.mock("@/components/ui/form/sections/AnimalTranslationSection", () => ({
  default: () => <div>TranslationSection</div>,
}));
vi.mock("@/components/ui/form/sections/FooterSection", () => ({ default: ({ children }: any) => <div>{children}</div> }));
vi.mock("@/components/ui/form/styling/FormGrid", () => ({ default: ({ children }: any) => <div>{children}</div> }));
vi.mock("@/components/ui/form/styling/Column", () => ({ default: ({ children }: any) => <div>{children}</div> }));

vi.mock("@/components/ui/form/SubmitButton", () => ({
  default: ({ label, isSubmitting }: any) => (
    <button type="submit" disabled={isSubmitting}>
      {label}
    </button>
  ),
}));

vi.mock("@/utils/AnimalUtil", () => ({
  mapAnimalToForm: vi.fn((animal) => animal || { biomeId: null, releaseDate: "", animaltext: [{ languageCode: "de", animalName: "Löwe" }] }),
}));

const mockLanguages = [{ code: "de", name: "Deutsch" }];
const mockBiomes = [{ id: 1, biomestext: [{ biomeName: "Grasland" }] }] as any;
const mockOrigins = [{ id: 1, name: "Shop" }];
const mockAnimal = { id: 99, biomeId: 1, releaseDate: "2026-03-07" } as any;

describe("AnimalForm Integration Tests", () => {
  const mockSetEditingAnimal = vi.fn();
  const mockClearEditingAnimal = vi.fn();
  const mockSaveAnimal = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useAnimalStore).mockImplementation((selector) =>
      selector({
        editingAnimal: null,
        setEditingAnimal: mockSetEditingAnimal,
        saveAnimal: mockSaveAnimal,
        clearEditingAnimal: mockClearEditingAnimal,
      } as any),
    );
  });

  test("initialisiert den Store ohne Tier mit clearEditingAnimal", () => {
    render(<AnimalForm languages={mockLanguages} biomes={mockBiomes} originsData={mockOrigins} />);
    expect(mockClearEditingAnimal).toHaveBeenCalledTimes(1);
  });

  test("initialisiert den Store mit vorhandenem Tier im Edit-Modus", () => {
    render(
      <AnimalForm
        animal={mockAnimal}
        languages={mockLanguages}
        biomes={mockBiomes}
        originsData={mockOrigins}
      />,
    );
    expect(mockSetEditingAnimal).toHaveBeenCalledWith(mockAnimal);
  });

  test("zeigt eine Warnung (Toast), wenn versucht wird ohne Gehege/Biome zu speichern", async () => {
    render(<AnimalForm languages={mockLanguages} biomes={mockBiomes} originsData={mockOrigins} />);

    const submitBtn = screen.getByRole("button", { name: "common.save" });
    fireEvent.click(submitBtn);

    expect(toast.warn).toHaveBeenCalledWith("animal.form.requiredBiome");
    expect(mockSaveAnimal).not.toHaveBeenCalled();
  });

  test("ruft saveAnimal auf und leert den Store bei erfolgreichem Submit", async () => {
    mockSaveAnimal.mockResolvedValue(99); // Erfolg simulieren

    render(<AnimalForm languages={mockLanguages} biomes={mockBiomes} originsData={mockOrigins} />);

    const dateInput = screen.getByLabelText("Release Date");
    const biomeSelect = screen.getByLabelText("Gehegetyp");

    fireEvent.change(dateInput, { target: { value: "2026-06-24" } });
    fireEvent.change(biomeSelect, { target: { value: "1" } }); // Biom ID 1 auswählen

    const submitBtn = screen.getByRole("button", { name: "common.save" });
    fireEvent.click(submitBtn);

    expect(mockSaveAnimal).toHaveBeenCalledWith(
      expect.objectContaining({ biomeId: 1, releaseDate: "2026-06-24" }),
    );

    await waitFor(() => {
      expect(mockClearEditingAnimal).toHaveBeenCalled();
    });
  });
});
