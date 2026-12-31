import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { toast } from "react-toastify";

import { getContestEntriesForUser, submitContestEntries } from "@/service/frontend/Contest";
import ContestEntriesClient from "./ContestEntriesClient";

const t = vi.hoisted(() => (key: string) => key);
vi.mock("next-intl", () => ({ useTranslations: () => t }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("react-toastify", () => ({ toast: { error: vi.fn(), info: vi.fn() } }));
vi.mock("@/service/frontend/Contest", () => ({
  getContestEntriesForUser: vi.fn(),
  submitContestEntries: vi.fn(),
}));
vi.mock("@/components/page-structure/page/PageWrapper", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/pages/contests/ContestEntryForm/ContestEntryForm", () => ({
  default: ({ entries, handlers, isLoaded, onMemberChange, onSubmit }: any) => (
    <form onSubmit={onSubmit} data-testid="form">
      <output>{JSON.stringify(entries)}</output>
      <span>{isLoaded ? "loaded" : "loading"}</span>
      <button type="button" onClick={() => onMemberChange("8")}>
        member
      </button>
      <button type="button" onClick={() => handlers.removeRow(10, 1)}>
        remove
      </button>
    </form>
  ),
}));

const renderClient = () =>
  render(
    <ContestEntriesClient
      contest={{ id: 42 } as any}
      members={[]}
      session={{ user: { id: 7 } } as any}
    />,
  );

describe("ContestEntriesClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getContestEntriesForUser).mockResolvedValue([
      { id: 1, animalId: 10, level: 5, count: 3 },
    ]);
  });

  test("schickt die vollständige Liste, auch wenn der letzte Eintrag entfernt wurde", async () => {
    renderClient();
    await screen.findByText("loaded");
    fireEvent.submit(screen.getByTestId("form"));
    await waitFor(() =>
      expect(submitContestEntries).toHaveBeenCalledWith(42, 7, [
        { animalId: 10, level: 5, count: 3 },
      ]),
    );

    fireEvent.click(screen.getByText("remove"));
    fireEvent.submit(screen.getByTestId("form"));
    await waitFor(() => expect(submitContestEntries).toHaveBeenLastCalledWith(42, 7, []));
  });

  test("speichert nicht, wenn das Laden fehlschlägt", async () => {
    vi.mocked(getContestEntriesForUser).mockRejectedValue(new Error("offline"));
    renderClient();
    await waitFor(() => expect(toast.error).toHaveBeenCalled());

    fireEvent.submit(screen.getByTestId("form"));
    expect(submitContestEntries).not.toHaveBeenCalled();
  });

  test("speichert nach einem Mitgliedswechsel nicht die Einträge des vorigen Mitglieds", async () => {
    renderClient();
    await screen.findByText("loaded");

    vi.mocked(getContestEntriesForUser).mockReturnValue(new Promise(() => {}));
    fireEvent.click(screen.getByText("member"));

    expect(screen.getByText("loading")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("{}");
    fireEvent.submit(screen.getByTestId("form"));
    expect(submitContestEntries).not.toHaveBeenCalled();
  });
});
