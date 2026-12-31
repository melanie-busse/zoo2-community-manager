"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

import PageWrapper from "@/components/page-structure/page/PageWrapper";
import ContestEntryForm from "@/components/pages/contests/ContestEntryForm/ContestEntryForm";
import { submitContestEntries, getContestEntriesForUser } from "@/service/frontend/Contest";
import type { getContestById, getMembers } from "@/service/ContestService";
import type { ColumnDefinition } from "@/components/ui/form/DynamicRowInput";
import type { User } from "@/types/user";
import type { Session } from "next-auth";

type ContestDetail = NonNullable<Awaited<ReturnType<typeof getContestById>>>;
type MemberRow = Awaited<ReturnType<typeof getMembers>>[number];
type EntryRow = Record<string, string | number> & { id: number | string };

interface ContestEntriesClientProps {
  contest: ContestDetail;
  members: MemberRow[];
  session: Session | null;
}

let rowCounter = 0;

export default function ContestEntriesClient({ contest, members, session }: ContestEntriesClientProps) {
  const router = useRouter();
  const t = useTranslations("contest");

  const sessionUserId = session?.user?.id ? String(session.user.id) : "";
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [entries, setEntries] = useState<Record<number, EntryRow[]>>({});
  // Saving replaces all entries of the member, so it has to wait until they are loaded
  const [loadedMemberId, setLoadedMemberId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const effectiveMemberId = selectedMemberId || sessionUserId;
  const isLoaded = effectiveMemberId !== "" && loadedMemberId === effectiveMemberId;

  useEffect(() => {
    if (!effectiveMemberId) return;
    let isOutdated = false;

    async function loadEntries() {
      try {
        const existing = await getContestEntriesForUser(contest.id, parseInt(effectiveMemberId));
        if (isOutdated) return;

        const grouped: Record<number, EntryRow[]> = {};
        for (const e of existing) {
          if (!grouped[e.animalId]) grouped[e.animalId] = [];
          grouped[e.animalId].push({ id: e.id, level: e.level, count: e.count });
        }
        setEntries(grouped);
        setLoadedMemberId(effectiveMemberId);
      } catch {
        if (!isOutdated) toast.error(t("contestOverview.entry.errorLoading"));
      }
    }

    loadEntries();
    return () => {
      isOutdated = true;
    };
  }, [effectiveMemberId, contest.id, t]);

  const columns: ColumnDefinition[] = [
    { key: "level", label: t("contestOverview.entry.level"), type: "number", placeholder: "1" },
    { key: "count", label: t("contestOverview.entry.count"), type: "number", placeholder: "0" },
  ];

  const mappedMembers: User[] = members.map((m) => ({
    id: m.id,
    name: m.name ?? "",
    upjersname: m.upjersname ?? undefined,
  }));

  const handlers = {
    addRow: (animalId: number) => {
      setEntries((prev) => ({
        ...prev,
        [animalId]: [...(prev[animalId] ?? []), { id: ++rowCounter, level: "", count: "" }],
      }));
    },
    removeRow: (animalId: number, rowId: number | string) => {
      setEntries((prev) => ({
        ...prev,
        [animalId]: (prev[animalId] ?? []).filter((r) => r.id !== rowId),
      }));
    },
    handleRowChange: (animalId: number, rowId: number | string, key: string, value: string) => {
      setEntries((prev) => ({
        ...prev,
        [animalId]: (prev[animalId] ?? []).map((r) =>
          r.id === rowId ? { ...r, [key]: value } : r,
        ),
      }));
    },
  };

  const handleCancel = () => {
    router.push(`/contests/${contest.id}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    const flatEntries = Object.entries(entries).flatMap(([animalId, rows]) =>
      rows
        .filter((r) => r.level !== "" && r.count !== "")
        .map((r) => ({
          animalId: parseInt(animalId),
          level: parseInt(String(r.level)),
          count: parseInt(String(r.count)),
        })),
    );

    setIsSubmitting(true);
    try {
      await submitContestEntries(contest.id, parseInt(effectiveMemberId), flatEntries);
      router.push(`/contests/${contest.id}`);
    } catch (err: any) {
      if (err?.data?.error === "MayorReadonly") {
        toast.info(err.message);
      } else {
        toast.error(err.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageWrapper>
      <ContestEntryForm
        contest={contest}
        members={mappedMembers}
        selectedMemberId={effectiveMemberId}
        onMemberChange={setSelectedMemberId}
        entries={isLoaded ? entries : {}}
        isLoaded={isLoaded}
        columns={columns}
        handlers={handlers}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={isSubmitting}
      />
    </PageWrapper>
  );
}
