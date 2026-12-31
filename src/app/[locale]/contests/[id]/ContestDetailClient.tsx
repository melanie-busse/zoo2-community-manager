"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { useSession } from "next-auth/react";
import {
  ContestDonation,
  ContestMissingPieces,
  ContestResultInput,
  ContestSelection,
} from "@/types/contest";
import { useContestStore } from "@/store/useContestStore";
import { saveContestResultOnClient, saveContestSelectionOnClient } from "@/service/frontend/Contest";

import type { getContestById } from "@/service/ContestService";
import PageWrapper from "@/components/page-structure/page/PageWrapper";
import { calculateAnimalStats } from "@/utils/ContestUtil";
import ContestDetailView from "@/components/pages/contests/ContestDetails/ContestDetailView";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";

type ContestDetail = NonNullable<Awaited<ReturnType<typeof getContestById>>>;

interface ContestDetailClientProps {
  contest: ContestDetail;
  results: ContestDonation[];
  missingPieces: ContestMissingPieces;
}

export default function ContestDetailClient({
  contest,
  results,
  missingPieces,
}: ContestDetailClientProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("contest");
  const tCommon = useTranslations("common");
  const { data: session } = useSession();
  const canEdit = hasMinimumRole(session, "Employee") || isMayor(session);
  const deleteContest = useContestStore((state) => state.deleteContest);

  const handleEdit = () => {
    router.push(`/contests/${contest.id}/edit`);
  };

  const handleDelete = async () => {
    const success = await deleteContest(contest.id, t, tCommon);
    if (success) {
      router.push("/contests");
    }
  };

  const showSaveError = (error: any, fallback: string) => {
    if (error?.data?.error === "MayorReadonly") {
      toast.info(error.message);
    } else {
      toast.error(error?.data?.message || fallback);
    }
  };

  const handleSelect = async (selection: ContestSelection | null) => {
    try {
      await saveContestSelectionOnClient(contest.id, selection, locale);
      router.refresh();
      return true;
    } catch (error) {
      showSaveError(error, t("contestOverview.details.selectionError"));
      return false;
    }
  };

  const handleSaveResult = async (input: ContestResultInput) => {
    try {
      const count = await saveContestResultOnClient(contest.id, input, locale);
      toast.success(t("contestOverview.details.resultSaved", { count }));
      // Reload the saved result and the missing pieces from the server
      router.refresh();
    } catch (error) {
      showSaveError(error, t("contestOverview.details.resultError"));
    }
  };

  const animals = contest.conteststatue?.map((link) => ({
    animal: link.animal,
    itemId: link.animalId,
    savedResult: { pieces: link.resultPieces, place: link.place },
    stats: calculateAnimalStats(link.animal.id, results),
    missingPieces: missingPieces.statues[link.animalId] ?? [],
  }));

  const specialCoats = contest.contestspecialcoat?.map((link) => ({
    animal: link.specialcoat.animal,
    itemId: link.specialCoatId,
    savedResult: { pieces: link.resultPieces, place: link.place },
    stats: calculateAnimalStats(link.specialcoat.animal.id, results),
    missingPieces: missingPieces.specialCoats[link.specialCoatId] ?? [],
  }));

  return (
    <PageWrapper>
      <ContestDetailView
        contest={contest}
        animals={animals}
        specialCoat={specialCoats}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onSelect={handleSelect}
        onSaveResult={handleSaveResult}
        canEdit={canEdit}
      />
    </PageWrapper>
  );
}
