import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@/utils/test-utils";
import NpcInventoryContent from "./NpcInventoryContent";

vi.mock("@/service/frontend/NpcInventory", () => ({
  updateNpcInventoryOnClient: vi.fn().mockResolvedValue(undefined),
}));

import { updateNpcInventoryOnClient } from "@/service/frontend/NpcInventory";

const data = [
  {
    npc: { id: 1, identifier: "npc_one", localeName: "Captain Hook" },
    inventory: { owned: true },
  },
  {
    npc: { id: 2, identifier: "npc_two", localeName: "Pirate Pete" },
    inventory: null,
  },
];

describe("NpcInventoryContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("zeigt alle NPC-Namen an", () => {
    render(<NpcInventoryContent data={data} />);
    expect(screen.getByText("Captain Hook")).toBeInTheDocument();
    expect(screen.getByText("Pirate Pete")).toBeInTheDocument();
  });

  test("setzt Checkbox-Status korrekt aus inventory-Daten", () => {
    render(<NpcInventoryContent data={data} />);
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
  });

  test("ruft updateNpcInventoryOnClient auf wenn Checkbox geändert wird", () => {
    render(<NpcInventoryContent data={data} />);
    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[1]);
    expect(updateNpcInventoryOnClient).toHaveBeenCalledWith(2, true);
  });

  test("aktualisiert Checkbox optimistisch ohne auf API zu warten", () => {
    render(<NpcInventoryContent data={data} />);
    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).not.toBeChecked();
  });
});
