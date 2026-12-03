"use client";

import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import Table from "@/components/page-structure/Table/Table";
import * as Styles from "@/components/page-structure/Table/Table.styles";
import CurrencyBadge from "@/components/ui/badges/CurrencyBadge";
import ActionGroupBadge from "@/components/ui/badges/ActionGroupBadge";
import { useRouter } from "@/i18n/routing";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";
import { confirmDeleteDialog } from "@/utils/alerts";
import { deleteBiomeGameOnClient } from "@/service/frontend/BiomeGame";
import SortableTableHeader from "@/components/page-structure/Table/SortableTableHeader";
import BiomeBadge from "@/components/ui/badges/BiomeBadge";
import { getBiomeImage } from "@/utils/BiomeUtil";
import { useGameStore } from "@/store/useGameStore";
import type { BiomeGame } from "./BiomeGameOverviewContent";

function toCurrencyType(pricetype: number): "Diamond" | "Zoodollar" {
  return pricetype === 2 ? "Diamond" : "Zoodollar";
}

interface BiomeGameDesktopTableProps {
  games: BiomeGame[];
}

export default function BiomeGameDesktopTable({ games }: BiomeGameDesktopTableProps) {
  const t = useTranslations("game");
  const sortBy = useGameStore((state) => state.sortBy);
  const sortDirection = useGameStore((state) => state.sortDirection);
  const toggleSort = useGameStore((state) => state.toggleSort);
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = hasMinimumRole(session, "Director") || isMayor(session);

  const handleDelete = async (id: number) => {
    const confirmed = await confirmDeleteDialog({
      title: t("form.messages.deleteErrorTitle"),
      text: t("form.messages.confirmDelete"),
      confirmButtonText: tCommon("messages.yes_delete"),
      cancelButtonText: tCommon("messages.cancel"),
    });
    if (!confirmed) return;
    try {
      await deleteBiomeGameOnClient(id);
      toast.success(t("form.messages.deleteSuccess"));
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <Table>
      <thead>
        <tr>
          <th></th>
          <SortableTableHeader
            label={t("name")}
            onSort={() => toggleSort("name")}
            columnKey="name"
            currentSortBy={sortBy}
            sortDirection={sortDirection}
          />
          <SortableTableHeader
            label={t("biome")}
            onSort={() => toggleSort("biomeName")}
            columnKey="biomeName"
            currentSortBy={sortBy}
            sortDirection={sortDirection}
          />
          <Styles.TableHeaderRight>{t("price")}</Styles.TableHeaderRight>
          <Styles.TableHeaderRight>{t("repair")}</Styles.TableHeaderRight>
          {isAdmin && <Styles.TableHeaderRight>{tCommon("actions")}</Styles.TableHeaderRight>}
        </tr>
      </thead>
      <tbody>
        {games.map((game) => {
          const name = game.texts[0]?.name ?? game.identifier;
          const imgSrc = `/images/biomes/${game.biomeIdentifier}/game/${game.identifier}/image.jpg`;

          return (
            <tr key={game.id}>
              <td>
                <Styles.TableThumbnail>
                  <Image
                    src={imgSrc}
                    alt={name}
                    width={64}
                    height={64}
                    style={{ objectFit: "contain", borderRadius: 4 }}
                  />
                </Styles.TableThumbnail>
              </td>
              <td>
                <strong>{name}</strong>
              </td>
              <td>
                <BiomeBadge
                  image={getBiomeImage({ identifier: game.biomeIdentifier })}
                  tooltipLabel={game.biomeName ?? game.biomeIdentifier}
                />
              </td>
              <Styles.TableCellRight>
                <CurrencyBadge value={game.price} type={toCurrencyType(game.pricetype)} />
              </Styles.TableCellRight>
              <Styles.TableCellRight>
                <CurrencyBadge value={game.repair} type={toCurrencyType(game.repairpricetype)} />
              </Styles.TableCellRight>
              {isAdmin && (
                <Styles.TableCellRight>
                  <ActionGroupBadge
                    id={game.id}
                    onEdit={() => router.push(`/zoo/games/${game.id}/edit`)}
                    onDelete={() => handleDelete(game.id)}
                  />
                </Styles.TableCellRight>
              )}
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
