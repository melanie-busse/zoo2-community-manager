import { notFound } from "next/navigation";
import PageWrapper from "@/components/page-structure/page/PageWrapper";
import ContentWrapper from "@/components/page-structure/page/ContentWrapper";
import { getNpcById } from "@/service/NpcService";
import NpcDetailContent from "@/components/pages/zoo/npcs/NpcDetailContent";

export default async function NpcDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const npcId = parseInt(id, 10);
  if (isNaN(npcId)) notFound();

  const npc = await getNpcById(npcId);
  if (!npc) notFound();

  return (
    <PageWrapper>
      <ContentWrapper>
        <NpcDetailContent npc={JSON.parse(JSON.stringify(npc))} locale={locale} />
      </ContentWrapper>
    </PageWrapper>
  );
}
