"use client";

import React from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import CurrencyBadge from "@/components/ui/badges/CurrencyBadge";

interface CoinsPerClientBadgeProps {
  /** Leave out to show only the unit, e.g. as a field label. */
  value?: number;
}

/** Shows what a shop earns per customer, e.g. "3 [zoo dollar] / Kunde". */
export default function CoinsPerClientBadge({ value }: CoinsPerClientBadgeProps) {
  const t = useTranslations("shop");

  return (
    <Wrapper>
      <CurrencyBadge value={value} type="Zoodollar" />
      <span>/ {t("client")}</span>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
`;
