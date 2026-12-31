"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import * as Styles from "./ContestDetailView.styles";
import ContestResultFields, { ContestResult } from "./ContestResultFields";

import PageHeader from "@/components/page-structure/page/PageHeader";
import FormattedDate from "@/components/ui/Formatted/FormattedDate";
import FormattedNumber from "@/components/ui/Formatted/FormattedNumber";
import ActionGroupBadge from "@/components/ui/badges/ActionGroupBadge";
import ThumbnailBadge from "@/components/ui/badges/ThumbnailBadge";
import {
  ContestItemType,
  ContestResultInput,
  ContestSelection,
  MissingPiecesEntry,
} from "@/types/contest";
import { AnimalStats } from "@/utils/ContestUtil";
import type { getContestById } from "@/service/ContestService";
import ContentWrapper from "@/components/page-structure/page/ContentWrapper";
import SubmitButton from "@/components/ui/form/SubmitButton";
import RangBadge from "@/components/ui/badges/RangBadge";

type ContestDetail = NonNullable<Awaited<ReturnType<typeof getContestById>>>;
type ContestAnimal = ContestDetail["conteststatue"][number]["animal"];

interface Analysis {
  animal: ContestAnimal;
  stats: AnimalStats;
  missingPieces: MissingPiecesEntry[];
  /** animalId of a statue, specialCoatId of a special coat */
  itemId: number;
  savedResult: { pieces: number | null; place: number | null };
}

const getItemKey = (type: ContestItemType, itemId: number | null) => `${type}-${itemId}`;

interface ContestDetailViewProps {
  contest: ContestDetail;
  animals?: Analysis[];
  specialCoat?: Analysis[];
  onEdit: () => void;
  onDelete: () => void;
  /** Returns false if the selection could not be saved */
  onSelect: (selection: ContestSelection | null) => Promise<boolean>;
  onSaveResult: (input: ContestResultInput) => Promise<void>;
  canEdit: boolean;
}

export default function ContestDetailView({
  contest,
  animals,
  specialCoat,
  onEdit,
  onDelete,
  onSelect,
  onSaveResult,
  canEdit,
}: ContestDetailViewProps) {
  const t = useTranslations("contest");
  const isExpired = new Date() > new Date(contest.endDate);
  // Statue and special coat can belong to the same animal, so the type is part of the key
  const analysis = [
    ...(animals ?? []).map((entry) => ({ ...entry, type: "STATUE" as ContestItemType })),
    ...(specialCoat ?? []).map((entry) => ({ ...entry, type: "SPECIAL_COAT" as ContestItemType })),
  ].map((entry) => ({ ...entry, key: getItemKey(entry.type, entry.itemId) }));

  const [selectedKey, setSelectedKey] = useState<string | null>(
    contest.selectedType ? getItemKey(contest.selectedType, contest.selectedItemId) : null,
  );
  // Kept per animal, so that switching the selection does not lose any input
  const [contestResults, setContestResults] = useState<Record<string, ContestResult>>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSelect = async (selection: ContestSelection | null) => {
    const previousKey = selectedKey;
    setSelectedKey(selection && getItemKey(selection.type, selection.itemId));
    setIsSaving(true);
    try {
      if (!(await onSelect(selection))) setSelectedKey(previousKey);
    } finally {
      setIsSaving(false);
    }
  };

  const selected = analysis.find(({ key }) => key === selectedKey);
  // The chosen animal is final once its result has been saved
  const isLocked = selected != null && selected.savedResult.pieces !== null;
  const selectedResult: ContestResult | undefined =
    selected &&
    (contestResults[selected.key] ?? {
      pieces: String(selected.savedResult.pieces ?? ""),
      place: String(selected.savedResult.place ?? ""),
    });

  const handleSaveResult = async () => {
    if (!selected || !selectedResult) return;

    setIsSaving(true);
    try {
      await onSaveResult({
        type: selected.type,
        itemId: selected.itemId,
        pieces: Number(selectedResult.pieces),
        place: Number(selectedResult.place),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Styles.RelativeWrapper>
      <ContentWrapper>
        {canEdit && (
          <Styles.AdminActions>
            <ActionGroupBadge id={contest.id} onEdit={onEdit} onDelete={onDelete} />
          </Styles.AdminActions>
        )}

        <PageHeader text={t("contestOverview.details.headline")} />

        <Styles.MetaInfo>
          <FormattedDate date={contest.startDate} /> – <FormattedDate date={contest.endDate} />
        </Styles.MetaInfo>

        <Styles.ActionRow>
          {canEdit && selected && selectedResult && (
            <ContestResultFields
              value={selectedResult}
              onChange={(value) =>
                setContestResults((prev) => ({ ...prev, [selected.key]: value }))
              }
              onSave={handleSaveResult}
              isSaving={isSaving}
            />
          )}
          {!selected && !isExpired && (
            <Link href={`/contests/${contest.id}/entries`}>
              <SubmitButton label={t("contestOverview.details.postAnimals")} isSubmitting={false} />
            </Link>
          )}
        </Styles.ActionRow>

        <Styles.AnimalGrid>
          {analysis.map(({ key, type, itemId, animal, stats, missingPieces }) => {
            const isSelected = key === selectedKey;
            const animalName = animal.animaltext?.[0]?.animalName ?? "";
            const biomeIdentifier = animal.biome?.identifier ?? "standard";
            const biomeName = biomeIdentifier;
            const imagePath = animal.identifier
              ? `/images/animals/${biomeIdentifier}/${animal.identifier}/image.jpg`
              : "/images/placeholder.jpg";

            return (
              <Styles.AnimalRow key={key}>
                {canEdit && (
                  <Styles.SelectCheckbox
                    type="checkbox"
                    checked={isSelected}
                    disabled={isSaving || isLocked}
                    title={isLocked ? t("contestOverview.details.selectionLocked") : undefined}
                    onChange={() => handleSelect(isSelected ? null : { type, itemId })}
                    aria-label={t("contestOverview.details.selectAnimal", { name: animalName })}
                  />
                )}
                <Styles.CardPair>
                  <Styles.AnimalCard $selected={isSelected}>
                    <Styles.AnimalHeader>
                      <ThumbnailBadge
                        image={{ path: imagePath, name: animalName, alt: animalName }}
                        name={animalName}
                        biome={{ name: biomeName }}
                        size={50}
                      />
                      <Styles.TitleGroup>
                        <h3>{animalName}</h3>
                        <Styles.GrandTotal>
                          <FormattedNumber value={stats.totalWeighted} />{" "}
                          {t("contestOverview.details.points")}
                        </Styles.GrandTotal>
                      </Styles.TitleGroup>
                    </Styles.AnimalHeader>

                    <Styles.List>
                      <Styles.ListHeader>
                        <span>{t("contestOverview.details.rank")}</span>
                        <span>{t("contestOverview.details.member")}</span>
                        <span>{t("contestOverview.details.points")}</span>
                      </Styles.ListHeader>

                      {stats.rankedUser.map((m, i) => (
                        <Styles.Row key={i}>
                          <RangBadge label={i + 1} />
                          <Styles.Name>{m.name}</Styles.Name>
                          <Styles.Points>
                            <small>
                              <FormattedNumber value={m.rawSum} /> × {m.multiplier}
                            </small>
                            <strong>
                              <FormattedNumber value={m.weighted} />
                            </strong>
                          </Styles.Points>
                        </Styles.Row>
                      ))}

                      {stats.rankedUser.length === 0 && (
                        <Styles.Empty>{t("contestOverview.details.noPosts")}</Styles.Empty>
                      )}
                    </Styles.List>
                  </Styles.AnimalCard>

                  <Styles.AnimalCard $selected={isSelected}>
                    <Styles.AnimalHeader>
                      <ThumbnailBadge
                        image={{ path: imagePath, name: animalName, alt: animalName }}
                        name={animalName}
                        biome={{ name: biomeName }}
                        size={50}
                      />
                      <Styles.TitleGroup>
                        <h3>{t("contestOverview.details.missingPieces")}</h3>
                        <Styles.Subtitle>{animalName}</Styles.Subtitle>
                      </Styles.TitleGroup>
                    </Styles.AnimalHeader>

                    <Styles.List>
                      {missingPieces.length > 0 ? (
                        <>
                          <Styles.MissingHeader>
                            <span>{t("contestOverview.details.member")}</span>
                            <span>{t("contestOverview.details.missing")}</span>
                          </Styles.MissingHeader>

                          {missingPieces.map((entry) => (
                            <Styles.Row key={entry.userId}>
                              <Styles.Name>{entry.name}</Styles.Name>
                              <Styles.Points>
                                <strong>
                                  <FormattedNumber value={entry.missing} />
                                </strong>
                              </Styles.Points>
                            </Styles.Row>
                          ))}
                        </>
                      ) : (
                        <Styles.Empty>{t("contestOverview.details.allComplete")}</Styles.Empty>
                      )}
                    </Styles.List>
                  </Styles.AnimalCard>
                </Styles.CardPair>
              </Styles.AnimalRow>
            );
          })}
        </Styles.AnimalGrid>
      </ContentWrapper>
    </Styles.RelativeWrapper>
  );
}
