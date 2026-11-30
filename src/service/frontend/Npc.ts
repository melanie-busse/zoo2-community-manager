async function handleResponse(res: Response) {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw Object.assign(new Error(data.error ?? "Request failed"), { data });
  }
  return res.json();
}

export async function createNpcOnClient(data: object) {
  return handleResponse(
    await fetch("/api/npcs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
}

export async function updateNpcOnClient(id: number, data: object) {
  return handleResponse(
    await fetch(`/api/npcs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
}

export async function deleteNpcOnClient(id: number) {
  return handleResponse(await fetch(`/api/npcs/${id}`, { method: "DELETE" }));
}
