"use client";

import React from "react";
import { useLocale } from "next-intl";
import { useSession } from "next-auth/react";

import * as Styles from "./ContestOverview.styles";
import ContestResultInfo from "./ContestResultInfo";
import { useRouter } from "@/i18n/routing";
import { Contest } from "@/types/contest";
import ThumbnailBadge from "@/components/ui/badges/ThumbnailBadge";
import ActionGroupBadge from "@/components/ui/badges/ActionGroupBadge";
import { StatusBadge } from "@/components/ui/badges/StatusBadge";
import { getContestResult, getStatueName } from "@/utils/ContestUtil";
import { getAnimalImage } from "@/utils/AnimalUtil";
import { getSpecialCoatImage } from "@/utils/SpecialCoatUtil";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";

interface ContestDesktopTableProps {
  contests: Contest[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  canViewDetail: boolean;
}

export default function ContestDesktopTable({
  contests,
  onEdit,
  onDelete,
  canViewDetail,
}: ContestDesktopTableProps) {
  const router = useRouter();
  const locale = useLocale();
  const { data: session } = useSession();
  const isAdmin = hasMinimumRole(session, "Employee") || isMayor(session);

  const options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric" };

  return (
    <Styles.ContestList>
      {contests.map((contest) => {
        const start = new Date(contest.startDate);
        const end = new Date(contest.endDate);
        const now = new Date();
        const startDateStr = start.toLocaleDateString(locale, options);
        const endDateStr = end.toLocaleDateString(locale, options);
        const isActive = now >= start && now <= end;
        const result = getContestResult(contest);

        return (
          <Styles.Card
            key={contest.id}
            $disabled={!canViewDetail}
            onClick={canViewDetail ? () => router.push(`/contests/${contest.id}`) : undefined}
          >
            <Styles.CardHeader>
              <Styles.DateInfo>
                <span>
                  {startDateStr} – {endDateStr}
                </span>
              </Styles.DateInfo>

              <Styles.CardActions onClick={(e) => e.stopPropagation()}>
                <StatusBadge isActive={isActive} />
                {isAdmin && (
                  <ActionGroupBadge
                    id={contest.id}
                    onEdit={() => onEdit(String(contest.id))}
                    onDelete={() => onDelete(String(contest.id))}
                  />
                )}
              </Styles.CardActions>
            </Styles.CardHeader>

            {result && <ContestResultInfo result={result} />}

            <Styles.AnimalGrid>
              {contest.conteststatue?.map((contestStatue) => {
                const name = getStatueName(contestStatue.animal, "unbekannte Statue");
                return (
                  <Styles.AnimalItem
                    key={contestStatue.id}
                    title={name}
                    $isChosen={result?.type === "STATUE" && result.itemId === contestStatue.animalId}
                  >
                    {contestStatue.animal.identifier && (
                      <ThumbnailBadge
                        image={getAnimalImage(contestStatue.animal)}
                        name={contestStatue.animal.identifier}
                        biome={contestStatue.animal.biome}
                        size={55}
                      />
                    )}
                    <Styles.TinyName>{name}</Styles.TinyName>
                  </Styles.AnimalItem>
                );
              })}

              {contest.contestspecialcoat?.map((link) => {
                const coat = link.specialcoat;
                if (!coat) return null;
                const name =
                  coat.specialcoatstext?.[0]?.name ||
                  coat.animal?.animaltext?.[0]?.animalName ||
                  `Coat #${coat.id}`;

                return (
                  <Styles.AnimalItem
                    key={link.id}
                    $isSpecialCoat
                    title={name}
                    $isChosen={result?.type === "SPECIAL_COAT" && result.itemId === link.specialCoatId}
                  >
                    <ThumbnailBadge
                      image={getSpecialCoatImage(coat)}
                      biome={coat.animal?.biome}
                      name={name}
                      size={55}
                    />
                    <Styles.TinyName>{name}</Styles.TinyName>
                  </Styles.AnimalItem>
                );
              })}
            </Styles.AnimalGrid>
          </Styles.Card>
        );
      })}
    </Styles.ContestList>
  );
}
