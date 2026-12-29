"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/i18n/routing";
import * as Styles from "./Footer.styles";

export default function Footer() {
  const t = useTranslations("page");

  return (
    <Styles.StyledFooter>
      <Styles.FooterContent>
        <p>
          © 2026 - Melanie Busse | <Link href="/impressum">{t("footer.imprint")}</Link> |{" "}
          <Link href="/datenschutz">{t("footer.privacy")}</Link>
        </p>
      </Styles.FooterContent>
    </Styles.StyledFooter>
  );
}
