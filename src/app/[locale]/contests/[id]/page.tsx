import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { getTranslations } from "next-intl/server";

import ContestDetailClient from "./ContestDetailClient";
import { getContestById, getMembers, getResultsByContestId } from "@/service/ContestService";
import { getClubPuzzlePieces } from "@/service/ZooInventoryService";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { calculateMissingPieces } from "@/utils/ContestUtil";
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

  const animalIds = contest.conteststatue.map((link) => link.animalId);
  const specialCoatIds = contest.contestspecialcoat.map((link) => link.specialCoatId);
  const puzzlePieces = await getClubPuzzlePieces(animalIds, specialCoatIds);

  // The demo login must not receive real names, so they are replaced on the server
  let visibleResults = results;
  let clubMembers = puzzlePieces.members;
  if (!isMember) {
    const [members, t] = await Promise.all([
      getMembers(),
      getTranslations({ locale, namespace: "user" }),
    ]);
    const anonymize = createMemberAnonymizer(members, (number) => t("anonymous_member", { number }));
    visibleResults = results.map((result) => ({ ...result, user: anonymize(result.user) }));
    clubMembers = clubMembers.map(anonymize);
  }

  // Calculated after anonymizing, so that the order does not reveal the real names either
  const missingPieces = {
    statues: Object.fromEntries(
      animalIds.map((id) => [
        id,
        calculateMissingPieces(
          clubMembers,
          puzzlePieces.statues.filter((item) => item.animalId === id),
          locale,
        ),
      ]),
    ),
    specialCoats: Object.fromEntries(
      specialCoatIds.map((id) => [
        id,
        calculateMissingPieces(
          clubMembers,
          puzzlePieces.specialCoats.filter((item) => item.specialCoatId === id),
          locale,
        ),
      ]),
    ),
  };

  return (
    <ContestDetailClient
      contest={contest}
      results={visibleResults}
      missingPieces={missingPieces}
    />
  );
}
