import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, test, expect, vi, beforeEach } from "vitest";
import ContestDesktopTable from "./ContestDesktopTable";

const push = vi.hoisted(() => vi.fn());

vi.mock("next-intl", () => ({
  useLocale: () => "de",
  useTranslations: () => (key: string) => key.split(".").pop(),
}));

vi.mock("@/i18n/routing", () => ({
  useRouter: () => ({ push }),
}));

vi.mock("next-auth/react", () => ({
  useSession: vi.fn(),
}));

vi.mock("./ContestOverview.styles", () => ({
  ContestList: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Card: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <div data-testid="card" onClick={onClick}>{children}</div>
  ),
  CardHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  CardActions: ({ children, onClick }: { children: React.ReactNode; onClick?: React.MouseEventHandler }) => (
    <div onClick={onClick}>{children}</div>
  ),
  DateInfo: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AnimalGrid: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AnimalItem: ({ children, $isChosen }: { children: React.ReactNode; $isChosen?: boolean }) => (
    <div data-testid={$isChosen ? "chosen" : undefined}>{children}</div>
  ),
  ResultInfo: ({ children }: { children: React.ReactNode }) => <div data-testid="result">{children}</div>,
  TinyName: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock("@/components/ui/badges/ThumbnailBadge", () => ({
  default: ({ name }: { name: string }) => <div data-testid="thumbnail">{name}</div>,
}));

vi.mock("@/components/ui/badges/ActionGroupBadge", () => ({
  default: ({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) => (
    <div data-testid="action-group">
      <button onClick={onEdit}>Edit</button>
      <button onClick={onDelete}>Delete</button>
    </div>
  ),
}));

vi.mock("@/components/ui/badges/StatusBadge", () => ({
  StatusBadge: ({ isActive }: { isActive: boolean }) => (
    <span data-testid="status-badge">{isActive ? "aktiv" : "inaktiv"}</span>
  ),
}));

vi.mock("@/utils/ContestUtil", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/utils/ContestUtil")>()),
  getStatueName: (animal: any, fallback: string) => animal.animaltext?.[0]?.animalName ?? fallback,
}));

vi.mock("@/utils/AnimalUtil", () => ({
  getAnimalImage: (animal: any) => ({ path: `/images/animals/${animal.identifier}/image.jpg`, name: animal.name, alt: animal.name }),
}));

vi.mock("@/utils/SpecialCoatUtil", () => ({
  getSpecialCoatImage: (coat: any) => ({ path: `/images/specialcoats/${coat.image}`, name: coat.id, alt: coat.id }),
}));

import { useSession } from "next-auth/react";

const mockContests = [
  {
    id: 1,
    startDate: "2026-01-01T00:00:00.000Z",
    endDate: "2026-12-31T00:00:00.000Z",
    conteststatue: [
      {
        id: 10,
        animal: {
          id: 100,
          name: "Löwe",
          image: "loewe.png",
          animaltext: [{ animalName: "Löwe" }],
          biome: { id: 1, identifier: "savanna", name: "Savanna" },
        },
      },
    ],
    contestspecialcoat: [
      {
        id: 20,
        specialCoatId: 5,
        specialcoat: {
          id: 5,
          image: "albino.png",
          specialcoatstext: [{ name: "Albino" }],
          animal: {
            id: 100,
            animaltext: [{ animalName: "Löwe" }],
            biome: { id: 1, identifier: "savanna" },
          },
        },
      },
    ],
  },
];

describe("ContestDesktopTable", () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useSession).mockReturnValue({
      data: { user: { role: "Member" } },
      status: "authenticated",
    } as any);
  });

  test("rendert den Statuen-Namen", () => {
    render(<ContestDesktopTable contests={mockContests} onEdit={onEdit} onDelete={onDelete} canViewDetail />);
    expect(screen.getByText("Löwe")).toBeInTheDocument();
  });

  test("rendert den Special-Coat-Namen", () => {
    render(<ContestDesktopTable contests={mockContests} onEdit={onEdit} onDelete={onDelete} canViewDetail />);
    expect(screen.getAllByText("Albino").length).toBeGreaterThan(0);
  });

  test("zeigt StatusBadge für jeden Contest", () => {
    render(<ContestDesktopTable contests={mockContests} onEdit={onEdit} onDelete={onDelete} canViewDetail />);
    expect(screen.getByTestId("status-badge")).toBeInTheDocument();
  });

  test("zeigt keine Admin-Aktionen für Member", () => {
    render(<ContestDesktopTable contests={mockContests} onEdit={onEdit} onDelete={onDelete} canViewDetail />);
    expect(screen.queryByTestId("action-group")).not.toBeInTheDocument();
  });

  test("zeigt Admin-Aktionen für Director", () => {
    vi.mocked(useSession).mockReturnValue({
      data: { user: { role: "Director" } },
      status: "authenticated",
    } as any);

    render(<ContestDesktopTable contests={mockContests} onEdit={onEdit} onDelete={onDelete} canViewDetail />);
    expect(screen.getByTestId("action-group")).toBeInTheDocument();
  });

  test("rendert leere Tabelle wenn keine Contests übergeben werden", () => {
    render(<ContestDesktopTable contests={[]} onEdit={onEdit} onDelete={onDelete} canViewDetail />);
    expect(screen.queryByTestId("status-badge")).not.toBeInTheDocument();
  });

  test("öffnet beim Klick auf die Karte die Detailseite", () => {
    render(<ContestDesktopTable contests={mockContests} onEdit={onEdit} onDelete={onDelete} canViewDetail />);
    fireEvent.click(screen.getByTestId("card"));
    expect(push).toHaveBeenCalledWith("/contests/1");
  });

  test("öffnet ohne Berechtigung keine Detailseite", () => {
    render(<ContestDesktopTable contests={mockContests} onEdit={onEdit} onDelete={onDelete} canViewDetail={false} />);
    fireEvent.click(screen.getByTestId("card"));
    expect(push).not.toHaveBeenCalled();
  });

  test("Bearbeiten und Löschen öffnen nicht die Detailseite", () => {
    vi.mocked(useSession).mockReturnValue({
      data: { user: { role: "Director" } },
      status: "authenticated",
    } as any);

    render(<ContestDesktopTable contests={mockContests} onEdit={onEdit} onDelete={onDelete} canViewDetail />);
    fireEvent.click(screen.getByText("Edit"));
    fireEvent.click(screen.getByText("Delete"));
    expect(onEdit).toHaveBeenCalledWith("1");
    expect(onDelete).toHaveBeenCalledWith("1");
    expect(push).not.toHaveBeenCalled();
  });

  test("zeigt Ergebnis und Platz und hebt das ausgewählte Tier hervor", () => {
    const contest = {
      ...mockContests[0],
      selectedType: "SPECIAL_COAT",
      selectedItemId: 5,
      contestspecialcoat: [
        { ...mockContests[0].contestspecialcoat[0], resultPieces: 20, place: 3 },
      ],
    } as any;
    render(
      <ContestDesktopTable contests={[contest]} onEdit={onEdit} onDelete={onDelete} canViewDetail />,
    );
    expect(screen.getByTestId("result")).toHaveTextContent("result 20 pieces");
    expect(screen.getByTestId("result")).toHaveTextContent("place 3");
    expect(screen.getByTestId("chosen")).toHaveTextContent("Albino");
  });

  test("zeigt ohne Ergebnis nichts an", () => {
    render(
      <ContestDesktopTable contests={mockContests} onEdit={onEdit} onDelete={onDelete} canViewDetail />,
    );
    expect(screen.queryByTestId("result")).not.toBeInTheDocument();
    expect(screen.queryByTestId("chosen")).not.toBeInTheDocument();
  });
});
