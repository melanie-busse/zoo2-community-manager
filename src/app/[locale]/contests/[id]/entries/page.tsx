import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { getTranslations } from "next-intl/server";

import { getContestById, getMembers } from "@/service/ContestService";
import ContestEntriesClient from "./ContestEntriesClient";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { createMemberAnonymizer } from "@/utils/memberUtils";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";

interface PageProps {
  params: Promise<{ id: string; locale: string }>;
}

export default async function ContestEntriesPage({ params }: PageProps) {
  const { id, locale } = await params;

  const session = await getServerSession(authOptions);
  const isMember = hasMinimumRole(session, "Member");
  if (!isMember && !isMayor(session)) {
    redirect(`/${locale}/contests`);
  }

  const [contest, members] = await Promise.all([getContestById(id), getMembers()]);

  if (!contest) {
    notFound();
  }

  // Once the club has chosen an animal, nobody can submit animals anymore
  if (contest.selectedType) {
    redirect(`/${locale}/contests/${id}`);
  }

  // The demo login must not receive real names, so they are replaced on the server
  let visibleMembers = members;
  if (!isMember) {
    const t = await getTranslations({ locale, namespace: "user" });
    const anonymize = createMemberAnonymizer(members, (number) => t("anonymous_member", { number }));
    visibleMembers = members.map(anonymize).sort((a, b) => a.id - b.id);
  }

  return <ContestEntriesClient contest={contest!} members={visibleMembers} session={session} />;
}
