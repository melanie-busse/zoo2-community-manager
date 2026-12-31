import { ContestResultInput, ContestSelection } from "@/types/contest";

export async function createContestOnClient(formData: any): Promise<any> {
  const response = await fetch("/api/contests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });

  const result = await response.json();

  if (!response.ok) {
    const error: any = new Error(result.message);
    error.status = response.status;
    error.data = result;
    throw error;
  }

  return result;
}

export async function updateContestOnClient(id: number, formData: any): Promise<any> {
  const response = await fetch(`/api/contests/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });

  const result = await response.json();

  if (!response.ok) {
    const error: any = new Error(result.message);
    error.status = response.status;
    error.data = result;
    throw error;
  }

  return result;
}

export async function getContestEntriesForUser(
  contestId: number,
  userId: number,
): Promise<Array<{ id: number; animalId: number; level: number; count: number }>> {
  const response = await fetch(`/api/contests/${contestId}/entries?userId=${userId}`);
  // An empty list would look like "no entries yet" and saving it would remove the existing ones
  if (!response.ok) throw new Error("Could not load contest entries");
  return response.json();
}

export async function submitContestEntries(
  contestId: number,
  userId: number,
  entries: Array<{ animalId: number; level: number; count: number }>,
): Promise<void> {
  const response = await fetch(`/api/contests/${contestId}/entries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, entries }),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    const error: any = new Error(result.message);
    error.data = result;
    throw error;
  }
}

export async function deleteContestOnClient(id: number): Promise<void> {
  const response = await fetch(`/api/contests/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    const error: any = new Error(result.message);
    error.data = result;
    throw error;
  }
}

/** Saves a contest result and returns how many members received the pieces. */
export async function saveContestResultOnClient(
  contestId: number,
  input: ContestResultInput,
  locale: string,
): Promise<number> {
  const response = await fetch(`/api/contests/${contestId}/result?locale=${locale}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error: any = new Error(result.message);
    error.data = result;
    throw error;
  }

  return result.members;
}

/** Saves the chosen statue or special coat, or clears the choice with null. */
export async function saveContestSelectionOnClient(
  contestId: number,
  selection: ContestSelection | null,
  locale: string,
): Promise<void> {
  const response = await fetch(`/api/contests/${contestId}/selection?locale=${locale}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ selection }),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    const error: any = new Error(result.message);
    error.data = result;
    throw error;
  }
}
