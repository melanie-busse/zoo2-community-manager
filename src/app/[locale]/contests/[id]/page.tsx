import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { getTranslations } from "next-intl/server";

import ContestDetailClient from "./ContestDetailClient";
import { getContestById, getMembers, getResultsByContestId } from "@/service/ContestService";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { createMemberAnonymizer } from "@/utils/memberUtils";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";

interface PageProps {
  params: Promise<{ id: string; locale: string }>;
}

export default async function ContestDetailPage({ params }: PageProps) {
  const { id, locale } = await params;

  const session = await getServerSession(authOptions);
  const isMember = hasMinimumRole(session, "Member");
  if (!isMember && !isMayor(session)) {
    redirect(`/${locale}/contests`);
  }

  const [contest, results] = await Promise.all([getContestById(id), getResultsByContestId(id)]);

  if (!contest) {
    notFound();
  }

  // The demo login must not receive real names, so they are replaced on the server
  let visibleResults = results;
  if (!isMember) {
    const [members, t] = await Promise.all([
      getMembers(),
      getTranslations({ locale, namespace: "user" }),
    ]);
    const anonymize = createMemberAnonymizer(members, (number) => t("anonymous_member", { number }));
    visibleResults = results.map((result) => ({ ...result, user: anonymize(result.user) }));
  }

  return <ContestDetailClient contest={contest!} results={visibleResults} />;
}
