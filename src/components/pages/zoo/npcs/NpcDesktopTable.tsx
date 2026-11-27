"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { useRouter } from "@/i18n/routing";
import Table from "@/components/page-structure/Table/Table";
import * as Styles from "@/components/page-structure/Table/Table.styles";
import ActionGroupBadge from "@/components/ui/badges/ActionGroupBadge";
import { hasMinimumRole } from "@/utils/roleUtils";
import { confirmDeleteDialog } from "@/utils/alerts";
import { deleteNpcOnClient } from "@/service/frontend/Npc";
import type { NpcItem } from "@/store/useNpcStore";

interface Props {
  npcs: NpcItem[];
}

export default function NpcDesktopTable({ npcs }: Props) {
  const t = useTranslations("npc");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = hasMinimumRole(session, "Director");

  const handleDelete = async (id: number) => {
    const confirmed = await confirmDeleteDialog({
      title: t("form.messages.deleteTitle"),
      text: t("form.messages.confirmDelete"),
      confirmButtonText: tCommon("messages.yes_delete"),
      cancelButtonText: tCommon("messages.cancel"),
    });
    if (!confirmed) return;
    try {
      await deleteNpcOnClient(id);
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
          <th>{t("name")}</th>
          <th>{t("optainedFrom")}</th>
          <th>{t("popularity")}</th>
          {isAdmin && <Styles.TableHeaderRight>{tCommon("actions")}</Styles.TableHeaderRight>}
        </tr>
      </thead>
      <tbody>
        {npcs.map((npc) => {
          const imgSrc = `/images/npc/${npc.identifier}/image.png`;
          return (
            <tr key={npc.id}>
              <td>
                <Styles.TableThumbnail>
                  <img
                    src={imgSrc}
                    alt={npc.localeName}
                    width={40}
                    height={40}
                    style={{ objectFit: "contain", borderRadius: 4 }}
                    onError={(e) => {
                      const el = e.currentTarget as HTMLImageElement;
                      if (el.src.endsWith(".png")) {
                        el.src = el.src.replace(".png", ".jpg");
                      } else if (el.src.endsWith(".jpg")) {
                        el.src = el.src.replace(".jpg", ".webp");
                      } else {
                        el.style.display = "none";
                      }
                    }}
                  />
                </Styles.TableThumbnail>
              </td>
              <td>
                <strong>{npc.localeName}</strong>
              </td>
              <td>{npc.optainedFrom}</td>
              <td>{npc.popularity}</td>
              {isAdmin && (
                <Styles.TableCellRight>
                  <ActionGroupBadge
                    id={npc.id}
                    onEdit={() => router.push(`/zoo/npcs/${npc.id}/edit`)}
                    onDelete={() => handleDelete(npc.id)}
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
