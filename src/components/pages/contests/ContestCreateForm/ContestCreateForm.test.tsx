import React from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { toast } from "react-toastify";
import { ThemeProvider } from "styled-components";

import { theme } from "@/styles/theme";
import common from "../../../../../messages/de/common.json";
import contest from "../../../../../messages/de/contest.json";
import ContestCreateForm from "./ContestCreateForm";

vi.mock("@/i18n/routing", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("react-toastify", () => ({ toast: { error: vi.fn() } }));

const statues = [1, 2, 3, 4, 5, 6].map((id) => ({
  id,
  identifier: `animal${id}`,
  animaltext: [{ animalName: `Tier ${id}` }],
}));

const submitWith = (count: number) => {
  const onSubmit = vi.fn();
  const initialData = {
    id: 1,
    startDate: "2026-12-30",
    endDate: "2027-01-06",
    active: true,
    conteststatue: statues.slice(0, count).map((animal) => ({ animal })),
  };
  const { container } = render(
    <NextIntlClientProvider locale="de" messages={{ common, contest }}>
      <ThemeProvider theme={theme}>
        <ContestCreateForm
          statues={statues as any}
          initialData={initialData as any}
          onSubmit={onSubmit}
        />
      </ThemeProvider>
    </NextIntlClientProvider>,
  );
  fireEvent.submit(container.querySelector("form")!);
  return onSubmit;
};

describe("ContestCreateForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test.each([2, 3, 5])("saves a contest with %i statues", async (count) => {
    const onSubmit = submitWith(count);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0].statuenIds).toEqual([1, 2, 3, 4, 5].slice(0, count));
    expect(screen.getByText(new RegExp(`\\(${count} / 5\\)`))).toBeInTheDocument();
  });

  test.each([1, 6])("rejects a contest with %i statues", (count) => {
    const onSubmit = submitWith(count);

    expect(onSubmit).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("Bitte 2 bis 5 Statuen auswählen");
  });
});
