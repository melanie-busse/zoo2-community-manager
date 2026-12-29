import "server-only";

export interface LegalContact {
  name: string;
  street: string | null;
  city: string | null;
  email: string | null;
}

/**
 * Contact details for the imprint and the privacy policy.
 * Address and email come from the environment so they are not part of the repository.
 */
export function getLegalContact(): LegalContact {
  return {
    name: "Melanie Busse",
    street: process.env.LEGAL_STREET?.trim() || null,
    city: process.env.LEGAL_CITY?.trim() || null,
    email: process.env.LEGAL_EMAIL?.trim() || null,
  };
}
