import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { hasMinimumRole } from "@/utils/roleUtils";
import PageWrapper from "@/components/page-structure/page/PageWrapper";
import ContentWrapper from "@/components/page-structure/page/ContentWrapper";
import PageHeader from "@/components/page-structure/page/PageHeader";
import { getAllLanguages } from "@/service/LanguageService";
import { getNpcById } from "@/service/NpcService";
import NpcForm from "@/components/pages/zoo/npcs/NpcForm";

export default async function EditNpcPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const npcId = parseInt(id, 10);
  if (isNaN(npcId)) notFound();

  const session = await getServerSession(authOptions);
  if (!hasMinimumRole(session, "Director")) {
    redirect(`/${locale}/zoo/npcs`);
  }

  const [npc, languages, t] = await Promise.all([
    getNpcById(npcId),
    getAllLanguages(),
    getTranslations({ locale, namespace: "npc" }),
  ]);

  if (!npc) notFound();

  return (
    <PageWrapper>
      <ContentWrapper>
        <PageHeader text={t("form.edit_npc")} />
        <NpcForm npc={JSON.parse(JSON.stringify(npc))} languages={languages} />
      </ContentWrapper>
    </PageWrapper>
  );
}
