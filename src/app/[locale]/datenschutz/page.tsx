import { getTranslations } from "next-intl/server";

import PageWrapper from "@/components/page-structure/page/PageWrapper";
import ContentWrapper from "@/components/page-structure/page/ContentWrapper";
import PageHeader from "@/components/page-structure/page/PageHeader";
import LegalContent from "@/components/pages/legal/LegalContent";
import { getLegalContact } from "@/config/legal";

// The contact details are read from the server environment at runtime, not during the build
export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const t = await getTranslations("legal");

  return (
    <PageWrapper>
      <ContentWrapper>
        <PageHeader text={t("privacy.title")} />
        <LegalContent page="privacy" contact={getLegalContact()} />
      </ContentWrapper>
    </PageWrapper>
  );
}
