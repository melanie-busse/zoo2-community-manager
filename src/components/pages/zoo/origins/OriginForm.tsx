"use client";

import React, { useState } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { toast } from "react-toastify";

import { createOriginOnClient, updateOriginOnClient } from "@/service/frontend/Origin";
import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import InputField from "@/components/ui/form/InputField";
import Label from "@/components/ui/form/Label";
import SubmitButton from "@/components/ui/form/SubmitButton";
import FormGroup from "@/components/ui/form/styling/FormGroup";
import TranslationSection from "@/components/ui/form/sections/TranslationSection";

interface Language {
  code: string;
  name: string;
}

interface OriginDetail {
  id: number;
  identifier: string | null;
  origintext: { languageCode: string; originName: string; originDescription: string | null }[];
}

interface OriginFormProps {
  origin?: OriginDetail;
  languages: Language[];
}

export default function OriginForm({ origin, languages }: OriginFormProps) {
  const t = useTranslations("origin");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [identifier, setIdentifier] = useState(origin?.identifier ?? "");
  const [texts, setTexts] = useState<
    { languageCode: string; originName: string; originDescription: string }[]
  >(() =>
    (origin?.origintext ?? [])
      // The old form stored an empty row for every language; don't show those as translations.
      .filter((tx) => tx.originName || tx.originDescription)
      .map((tx) => ({
        languageCode: tx.languageCode,
        originName: tx.originName ?? "",
        originDescription: tx.originDescription ?? "",
      })),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!identifier.trim()) {
      toast.warn(t("form.messages.requiredIdentifier"));
      return;
    }

    setIsSubmitting(true);
    try {
      const data = { identifier, texts };
      if (origin?.id) {
        await updateOriginOnClient(origin.id, data);
        toast.success(t("form.messages.editSuccess"));
      } else {
        await createOriginOnClient(data);
        toast.success(t("form.messages.createSuccess"));
      }
      router.push("/zoo/origins");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <InfoAccordion title={t("form.basic_info")} icon="/images/icons/info.png" defaultOpen>
        <FormGroup>
          <Label htmlFor="identifier">{t("identifier")}</Label>
          <InputField
            id="identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            disabled={!!origin}
          />
        </FormGroup>
      </InfoAccordion>

      <TranslationSection
        title={t("form.translations")}
        languageLabel={t("form.language")}
        fields={[
          { key: "originName", label: t("name") },
          { key: "originDescription", label: t("form.description"), type: "textarea" },
        ]}
        emptyText={{ originName: "", originDescription: "" }}
        texts={texts}
        setTexts={setTexts}
        dbLanguages={languages}
      />

      <ButtonRow>
        <SubmitButton
          label={isSubmitting ? tCommon("saving") : tCommon("save")}
          isSubmitting={isSubmitting}
        />
        <CancelButton type="button" onClick={() => router.push("/zoo/origins")}>
          {tCommon("messages.cancel")}
        </CancelButton>
      </ButtonRow>
    </Form>
  );
}

const Form = styled.form`
  width: 100%;
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
`;

const CancelButton = styled.button`
  padding: 12px 20px;
  border: 2px solid ${({ theme }) => theme.colors.white[100]};
  border-radius: 10px;
  background: transparent;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.grey[100]};
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary[500]};
    color: ${({ theme }) => theme.colors.primary[500]};
  }
`;
