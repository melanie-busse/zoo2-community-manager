interface MemberName {
  id: number;
  name: string | null;
  upjersname: string | null;
}

/**
 * Creates a function that replaces the names of club members with neutral labels.
 * Numbers follow the user ID, so a member keeps the same number on every page and the
 * numbering does not reveal the alphabetical order of the real names.
 */
export function createMemberAnonymizer(
  members: { id: number }[],
  getLabel: (number: number) => string,
) {
  const numbers = new Map(
    members
      .map(({ id }) => id)
      .sort((a, b) => a - b)
      .map((id, index) => [id, index + 1]),
  );

  return <T extends MemberName>(member: T): T => ({
    ...member,
    name: getLabel(numbers.get(member.id) ?? 0),
    upjersname: null,
  });
}
