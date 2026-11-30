import PageWrapper from "@/components/page-structure/page/PageWrapper";
import ContentWrapper from "@/components/page-structure/page/ContentWrapper";
import PageHeader from "@/components/page-structure/page/PageHeader";
import { getAllNpcs } from "@/service/NpcService";
import { getTranslations } from "next-intl/server";
import NpcOverviewContent from "@/components/pages/zoo/npcs/NpcOverviewContent";

export default async function NpcOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [npcs, t] = await Promise.all([
    getAllNpcs(locale),
    getTranslations({ locale, namespace: "npc" }),
  ]);

  return (
    <PageWrapper>
      <ContentWrapper>
        <PageHeader text={t("overview_title")} />
        <NpcOverviewContent npcs={JSON.parse(JSON.stringify(npcs))} />
      </ContentWrapper>
    </PageWrapper>
  );
}
