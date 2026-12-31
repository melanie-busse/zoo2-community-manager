import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import { describe, test, expect, vi, beforeEach } from "vitest";
import ContestDetailView from "./ContestDetailView";

vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string) => `${ns}.${key}`,
  useLocale: () => "de",
}));

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("./ContestDetailView.styles", () => ({
  RelativeWrapper: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AdminActions: ({ children }: { children: React.ReactNode }) => <div data-testid="admin-actions">{children}</div>,
  MetaInfo: ({ children }: { children: React.ReactNode }) => <div data-testid="meta-info">{children}</div>,
  ActionRow: ({ children }: { children: React.ReactNode }) => <div data-testid="action-row">{children}</div>,
  AnimalGrid: ({ children }: { children: React.ReactNode }) => <div data-testid="animal-grid">{children}</div>,
  AnimalRow: ({ children }: { children: React.ReactNode }) => <div data-testid="animal-row">{children}</div>,
  CardPair: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectCheckbox: (props: React.ComponentProps<"input">) => <input {...props} />,
  ResultFields: ({ children, ...props }: React.ComponentProps<"form">) => <form {...props}>{children}</form>,
  SaveButton: (props: React.ComponentProps<"button">) => <button {...props} />,
  ResultField: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  ResultInput: (props: React.ComponentProps<"input">) => <input {...props} />,
  Subtitle: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AnimalCard: ({ children }: { children: React.ReactNode }) => <div data-testid="animal-card">{children}</div>,
  AnimalHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TitleGroup: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  GrandTotal: ({ children }: { children: React.ReactNode }) => <div data-testid="grand-total">{children}</div>,
  List: ({ children }: { children: React.ReactNode }) => <ul>{children}</ul>,
  ListHeader: ({ children }: { children: React.ReactNode }) => <li>{children}</li>,
  Row: ({ children }: { children: React.ReactNode }) => <li>{children}</li>,
  Name: ({ children }: { children: React.ReactNode }) => <span data-testid="member-name">{children}</span>,
  Points: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
  MissingHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Empty: ({ children }: { children: React.ReactNode }) => <p data-testid="no-posts">{children}</p>,
}));

vi.mock("@/components/page-structure/page/PageHeader", () => ({
  default: ({ text }: { text: string }) => <h1>{text}</h1>,
}));

vi.mock("@/components/page-structure/page/ContentWrapper", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/ui/Formatted/FormattedDate", () => ({
  default: ({ date }: { date: any }) => <span>{String(date).slice(0, 10)}</span>,
}));

vi.mock("@/components/ui/badges/ActionGroupBadge", () => ({
  default: ({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) => (
    <div data-testid="action-group">
      <button onClick={onEdit}>Edit</button>
      <button onClick={onDelete}>Delete</button>
    </div>
  ),
}));

vi.mock("@/components/ui/badges/ThumbnailBadge", () => ({
  default: ({ name }: { name: string }) => <div data-testid="thumbnail">{name}</div>,
}));

vi.mock("@/components/ui/badges/RangBadge", () => ({
  default: ({ label }: { label: number }) => <span data-testid="rang-badge">{label}</span>,
}));

vi.mock("@/components/ui/form/SubmitButton", () => ({
  default: ({ label }: { label: string }) => <button type="submit">{label}</button>,
}));

const futureDate = "2099-12-31T00:00:00.000Z";
const pastDate = "2020-01-01T00:00:00.000Z";

const mockContest = {
  id: 1,
  startDate: "2026-01-01T00:00:00.000Z",
  endDate: futureDate,
  conteststatue: [],
  contestspecialcoat: [],
};

const mockAnimal = {
  id: 100,
  name: "Löwe",
  image: "loewe.png",
  animaltext: [{ animalName: "Löwe" }],
  biome: { id: 1, identifier: "savanna", name: "Savanna", biomestext: [] },
};

const mockAnalysis = [
  {
    animal: mockAnimal,
    stats: {
      rankedUser: [
        { name: "Alice", rawSum: 100, multiplier: 40, weighted: 4000 },
        { name: "Bob", rawSum: 50, multiplier: 30, weighted: 1500 },
      ],
      totalWeighted: 5500,
    },
    missingPieces: [{ userId: 3, name: "Carla", missing: 25 }],
    itemId: 100,
    savedResult: { pieces: null, place: null },
  },
];

const postAnimals = "contest.contestOverview.details.postAnimals";
const resultLabel = "contest.contestOverview.details.result";
const placeLabel = "contest.contestOverview.details.place";

describe("ContestDetailView", () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  const onSaveResult = vi.fn();
  const onSelect = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    onSelect.mockResolvedValue(true);
  });

  test("rendert den Seitentitel", () => {
    render(
      <ContestDetailView
        contest={mockContest as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  test("zeigt ActionGroupBadge", () => {
    render(
      <ContestDetailView
        contest={mockContest as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    expect(screen.getByTestId("action-group")).toBeInTheDocument();
  });

  test("ruft onEdit auf wenn Edit-Button geklickt wird", async () => {
    render(
      <ContestDetailView
        contest={mockContest as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    fireEvent.click(screen.getByText("Edit"));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  test("zeigt den Eintragsbutton wenn Contest noch aktiv ist", () => {
    render(
      <ContestDetailView
        contest={mockContest as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    expect(screen.getByText(postAnimals)).toBeInTheDocument();
  });

  test("zeigt keinen Eintragsbutton wenn Contest abgelaufen ist", () => {
    const expiredContest = { ...mockContest, endDate: pastDate };
    render(
      <ContestDetailView
        contest={expiredContest as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    expect(screen.queryByText(postAnimals)).not.toBeInTheDocument();
  });

  test("rendert Rangliste mit Mitgliedsnamen und Punkten", () => {
    render(
      <ContestDetailView
        contest={mockContest as any}
        animals={mockAnalysis as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getAllByTestId("rang-badge")).toHaveLength(2);
  });

  test("zeigt Leer-Meldung wenn keine Einträge vorhanden sind", () => {
    const emptyAnalysis = [
      {
        animal: mockAnimal,
        stats: { rankedUser: [], totalWeighted: 0 },
        missingPieces: [{ userId: 3, name: "Carla", missing: 25 }],
      },
    ];
    render(
      <ContestDetailView
        contest={mockContest as any}
        animals={emptyAnalysis as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    expect(screen.getByTestId("no-posts")).toBeInTheDocument();
  });

  test("zeigt Mitglieder mit fehlenden Teilen", () => {
    render(
      <ContestDetailView
        contest={mockContest as any}
        animals={mockAnalysis as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    // Points on the left, missing pieces on the right, in one row per animal
    expect(screen.getAllByTestId("animal-row")).toHaveLength(1);
    const [pointsCard, section] = screen.getAllByTestId("animal-card");
    expect(pointsCard).not.toHaveTextContent("Carla");
    expect(section).toHaveTextContent("Löwe");
    expect(section).toHaveTextContent("contest.contestOverview.details.missingPieces");
    expect(section).toHaveTextContent("Carla");
    expect(section).toHaveTextContent("25");
    expect(section).not.toHaveTextContent("allComplete");
  });

  test("zeigt einen Hinweis wenn niemandem Teile fehlen", () => {
    render(
      <ContestDetailView
        contest={mockContest as any}
        animals={[{ ...mockAnalysis[0], missingPieces: [] }] as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    expect(screen.getAllByTestId("animal-card")[1]).toHaveTextContent(
      "contest.contestOverview.details.allComplete",
    );
  });

  describe("Auswahl eines Tieres", () => {
    // Statue and special coat of the same animal must be selectable separately
    const openCoat = [{ ...mockAnalysis[0], itemId: 7 }];
    const savedCoat = [{ ...mockAnalysis[0], itemId: 7, savedResult: { pieces: 20, place: 3 } }];
    const renderView = (contest: object = mockContest, canEdit = true, coat: object[] = openCoat) =>
      render(
        <ContestDetailView
          contest={contest as any}
          animals={mockAnalysis as any}
          specialCoat={coat as any}
          onEdit={onEdit}
          onDelete={onDelete}
          onSelect={onSelect}
          onSaveResult={onSaveResult}
          canEdit={canEdit}
        />,
      );

    // The selection is saved right away, the inputs are locked until then
    const select = async (checkbox: HTMLElement) => {
      fireEvent.click(checkbox);
      await waitFor(() => expect(checkbox).toBeEnabled());
    };

    test("zeigt ohne Auswahl den Button und keine Eingabefelder", async () => {
      renderView();
      expect(screen.getByText(postAnimals)).toBeInTheDocument();
      expect(screen.queryByLabelText(resultLabel)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(placeLabel)).not.toBeInTheDocument();
    });

    test("erlaubt nur eine Auswahl und lässt sie wieder abwählen", async () => {
      renderView();
      const [first, second] = screen.getAllByRole("checkbox");

      await select(first);
      expect(first).toBeChecked();
      expect(second).not.toBeChecked();
      expect(screen.queryByText(postAnimals)).not.toBeInTheDocument();
      expect(screen.getByLabelText(resultLabel)).toBeInTheDocument();

      await select(second);
      expect(first).not.toBeChecked();
      expect(second).toBeChecked();

      await select(second);
      expect(second).not.toBeChecked();
      expect(screen.getByText(postAnimals)).toBeInTheDocument();
      expect(screen.queryByLabelText(resultLabel)).not.toBeInTheDocument();
    });

    test("behält die Eingaben pro Tier", async () => {
      renderView();
      const [first, second] = screen.getAllByRole("checkbox");

      await select(first);
      fireEvent.change(screen.getByLabelText(resultLabel), { target: { value: "35" } });
      fireEvent.change(screen.getByLabelText(placeLabel), { target: { value: "2" } });

      await select(second);
      expect(screen.getByLabelText(resultLabel)).toHaveValue(null);
      expect(screen.getByLabelText(placeLabel)).toHaveValue(null);

      await select(first);
      expect(screen.getByLabelText(resultLabel)).toHaveValue(35);
      expect(screen.getByLabelText(placeLabel)).toHaveValue(2);
    });

    test("speichert Ergebnis und Platz und sperrt währenddessen die Eingabe", async () => {
      let finish = () => {};
      onSaveResult.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
      renderView();
      await select(screen.getAllByRole("checkbox")[1]);
      fireEvent.change(screen.getByLabelText(resultLabel), { target: { value: "25" } });
      fireEvent.change(screen.getByLabelText(placeLabel), { target: { value: "3" } });
      fireEvent.click(screen.getByText("common.save"));

      expect(onSaveResult).toHaveBeenCalledWith({
        type: "SPECIAL_COAT",
        itemId: 7,
        pieces: 25,
        place: 3,
      });
      expect(screen.getByText("common.saving")).toBeDisabled();
      expect(screen.getAllByRole("checkbox")[0]).toBeDisabled();

      finish();
      expect(await screen.findByText("common.save")).toBeEnabled();
    });

    test("speichern ist erst mit beiden Werten möglich", async () => {
      renderView();
      await select(screen.getAllByRole("checkbox")[0]);
      expect(screen.getByText("common.save")).toBeDisabled();
      fireEvent.change(screen.getByLabelText(resultLabel), { target: { value: "0" } });
      expect(screen.getByText("common.save")).toBeDisabled();
      fireEvent.change(screen.getByLabelText(placeLabel), { target: { value: "1" } });
      expect(screen.getByText("common.save")).toBeEnabled();
    });

    test("ohne Bearbeitungsrecht gibt es keine Auswahl", async () => {
      renderView(mockContest, false);
      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
      expect(screen.getByText(postAnimals)).toBeInTheDocument();
    });

    test("speichert die Auswahl und das Abwählen", async () => {
      renderView();
      const coat = screen.getAllByRole("checkbox")[1];
      await select(coat);
      expect(onSelect).toHaveBeenLastCalledWith({ type: "SPECIAL_COAT", itemId: 7 });
      await select(coat);
      expect(onSelect).toHaveBeenLastCalledWith(null);
    });

    test("nimmt die Auswahl zurück, wenn sie nicht gespeichert werden konnte", async () => {
      onSelect.mockResolvedValue(false);
      renderView();
      const [first] = screen.getAllByRole("checkbox");
      await select(first);
      expect(first).not.toBeChecked();
      expect(screen.getByText(postAnimals)).toBeInTheDocument();
    });

    test("zeigt Auswahl und Ergebnis aus der Datenbank beim Öffnen", () => {
      renderView(
        { ...mockContest, selectedType: "SPECIAL_COAT", selectedItemId: 7 },
        true,
        savedCoat,
      );
      const [first, second] = screen.getAllByRole("checkbox");
      expect(first).not.toBeChecked();
      expect(second).toBeChecked();
      expect(screen.getByLabelText(resultLabel)).toHaveValue(20);
      expect(screen.getByLabelText(placeLabel)).toHaveValue(3);
    });

    test("Mitglieder können nach der Auswahl nichts mehr eintragen", () => {
      renderView({ ...mockContest, selectedType: "STATUE", selectedItemId: 100 }, false);
      expect(screen.queryByText(postAnimals)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(resultLabel)).not.toBeInTheDocument();
    });

    test("lässt das Tier nach gespeichertem Ergebnis nicht mehr ändern, das Ergebnis schon", () => {
      renderView(
        { ...mockContest, selectedType: "SPECIAL_COAT", selectedItemId: 7 },
        true,
        savedCoat,
      );
      for (const checkbox of screen.getAllByRole("checkbox")) expect(checkbox).toBeDisabled();
      expect(screen.getByLabelText(resultLabel)).toBeEnabled();
      expect(screen.getByText("common.save")).toBeEnabled();
    });

    test("nimmt nur ganze Zahlen an, Teile ab 0 und Platz ab 1", async () => {
      renderView();
      await select(screen.getAllByRole("checkbox")[0]);
      const result = screen.getByLabelText(resultLabel);
      const place = screen.getByLabelText(placeLabel);

      fireEvent.change(result, { target: { value: "0" } });
      expect(result).toHaveValue(0);
      for (const value of ["-5", "1.5", "1e3"]) {
        fireEvent.change(result, { target: { value } });
        expect(result).toHaveValue(0);
      }

      fireEvent.change(place, { target: { value: "1" } });
      for (const value of ["0", "-1"]) {
        fireEvent.change(place, { target: { value } });
        expect(place).toHaveValue(1);
      }
    });

    test("zeigt die Eingabefelder auch nach Ende des Wettbewerbs", async () => {
      renderView({ ...mockContest, endDate: pastDate });
      await select(screen.getAllByRole("checkbox")[0]);
      expect(screen.getByLabelText(resultLabel)).toBeInTheDocument();
    });
  });

  test("rendert Gesamtpunktzahl", () => {
    render(
      <ContestDetailView
        contest={mockContest as any}
        animals={mockAnalysis as any}
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    expect(screen.getByTestId("grand-total")).toHaveTextContent("5");
  });

  test("zeigt Tausenderpunkte in Punkten und Rechenweg", () => {
    const { container } = render(
      <ContestDetailView
        contest={mockContest as any}
        animals={
          [
            {
              animal: mockAnimal,
              stats: {
                rankedUser: [{ name: "Alice", rawSum: 1250, multiplier: 40, weighted: 50000 }],
                totalWeighted: 50000,
              },
              missingPieces: [],
            },
          ] as any
        }
        onEdit={onEdit}
        onDelete={onDelete}
        onSelect={onSelect}
        onSaveResult={onSaveResult}
        canEdit={true}
      />,
    );
    expect(container.querySelector("small")).toHaveTextContent("1.250 × 40");
    expect(container.querySelector("strong")).toHaveTextContent("50.000");
    expect(screen.getByTestId("grand-total")).toHaveTextContent("50.000");
  });
});
