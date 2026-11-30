export async function updateNpcInventoryOnClient(npcId: number, owned: boolean): Promise<void> {
  const response = await fetch("/api/zooInventory/npcs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ npcId, owned }),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message ?? "Fehler beim Speichern");
  }
}
