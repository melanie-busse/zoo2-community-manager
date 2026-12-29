import React, { useEffect, useState } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "styled-components";

import { theme } from "@/styles/theme";
import { SUPPORTED_LANGUAGES } from "@/constants/languages";
import AnimalTranslationSection from "@/components/ui/form/sections/AnimalTranslationSection";
import SpecialCoatTranslationSection from "@/components/ui/form/sections/SpecialCoatTranslationSection";
import CollectionForm from "./animals/collections/CollectionForm";
import BiomeForm from "./zoo/biomes/BiomeForm";
import BiomeDecorationForm from "./zoo/decorations/BiomeDecorationForm";
import BiomeGameForm from "./zoo/games/BiomeGameForm";
import NpcForm from "./zoo/npcs/NpcForm";
import OriginForm from "./zoo/origins/OriginForm";
import RegionForm from "./zoo/regions/RegionForm";
import ShopForm from "./zoo/shops/ShopForm";
import TerrainForm from "./zoo/terrains/TerrainForm";
import animal from "../../../messages/de/animal.json";
import biome from "../../../messages/de/biome.json";
import collections from "../../../messages/de/collections.json";
import common from "../../../messages/de/common.json";
import decoration from "../../../messages/de/decoration.json";
import game from "../../../messages/de/game.json";
import npc from "../../../messages/de/npc.json";
import origin from "../../../messages/de/origin.json";
import region from "../../../messages/de/region.json";
import shop from "../../../messages/de/shop.json";
import specialCoat from "../../../messages/de/specialCoat.json";
import terrain from "../../../messages/de/terrain.json";
import user from "../../../messages/de/user.json";

vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), warn: vi.fn() },
}));
vi.mock("@/i18n/routing", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/components/page-structure/Elements/InfoAccordion", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const messages = {
  animal,
  biome,
  collections,
  common,
  decoration,
  game,
  npc,
  origin,
  region,
  shop,
  specialCoat,
  terrain,
  user,
};

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

const renderForm = (form: React.ReactElement) =>
  render(
    <NextIntlClientProvider locale="de" messages={messages}>
      <ThemeProvider theme={theme}>{form}</ThemeProvider>
    </NextIntlClientProvider>,
  );

const translate = () =>
  fireEvent.click(screen.getByRole("button", { name: common.deepl.button }));

const requestsTo = (part: string) =>
  mockFetch.mock.calls.filter(([url]) => String(url).includes(part));

const languages = SUPPORTED_LANGUAGES;
const nameOnly = [{ languageCode: "en", name: "Lion" }];
const base = { id: 1, identifier: "x" };

beforeEach(() => {
  vi.clearAllMocks();
  // DeepL answers with "<lang>:<text>", saving answers with an id
  mockFetch.mockImplementation(async (url: string, init: RequestInit) => {
    if (url !== "/api/translations/deepl") return { ok: true, json: async () => ({ id: 1 }) };
    const { texts } = JSON.parse(init.body as string);
    return {
      ok: true,
      json: async () => ({
        translations: ["de", "da", "fr", "nl", "es"].map((languageCode) => ({
          languageCode,
          texts: texts.map((text: string) => `${languageCode}:${text}`),
        })),
      }),
    };
  });
});

describe("Forms with translations: DeepL fills the fields of the form", () => {
  test.each<[string, React.ReactElement, string, string, object]>([
    [
      "CollectionForm",
      <CollectionForm
        key="form"
        collection={{ ...base, regionId: 1, stars: 1, texts: nameOnly, requirements: [] } as any}
        allAnimals={[]}
        allDecorations={[]}
        allRegions={[]}
        allVariants={[]}
      />,
      "/api/collections",
      "texts",
      { name: "fr:Lion" },
    ],
    [
      "BiomeForm",
      <BiomeForm
        key="form"
        biome={
          {
            ...base,
            biomestext: [{ languageCode: "en", biomeName: "Lion", biomeDescription: "Hidden" }],
          } as any
        }
        languages={languages}
        regions={[]}
        allGames={[]}
        allDecorations={[]}
      />,
      "/api/biomes",
      "biomestext",
      { biomeName: "fr:Lion", biomeDescription: "" },
    ],
    [
      "BiomeDecorationForm",
      <BiomeDecorationForm
        key="form"
        decoration={{ ...base, biomeId: 1, price: 1, pricetype: 1, popularity: 1, texts: nameOnly }}
        languages={languages}
        biomes={[]}
      />,
      "/api/decorations",
      "texts",
      { name: "fr:Lion" },
    ],
    [
      "BiomeGameForm",
      <BiomeGameForm
        key="form"
        game={{
          ...base,
          biomeIdentifier: "grass",
          price: 1,
          pricetype: 1,
          repair: 1,
          repairpricetype: 1,
          texts: nameOnly,
        }}
        languages={languages}
        biomes={[]}
      />,
      "/api/games",
      "texts",
      { name: "fr:Lion" },
    ],
    [
      "NpcForm",
      <NpcForm
        key="form"
        npc={{
          ...base,
          optainedFrom: "Quest",
          popularity: 1,
          texts: [{ languageCode: "en", name: "Lion", description: "A big cat" }],
        }}
        languages={languages}
      />,
      "/api/npcs",
      "texts",
      { name: "fr:Lion", description: "fr:A big cat" },
    ],
    [
      "OriginForm",
      <OriginForm
        key="form"
        origin={{
          ...base,
          origintext: [{ languageCode: "en", originName: "Lion", originDescription: "A big cat" }],
        }}
        languages={languages}
      />,
      "/api/origins",
      "texts",
      { originName: "fr:Lion", originDescription: "fr:A big cat" },
    ],
    [
      "RegionForm",
      <RegionForm
        key="form"
        region={{ ...base, releasedate: "2018-03-27", regionTexts: nameOnly }}
        languages={languages}
        terrains={[]}
        allShops={[]}
      />,
      "/api/regions",
      "regionTexts",
      { name: "fr:Lion", description: "" },
    ],
    [
      "ShopForm",
      <ShopForm
        key="form"
        shop={{ id: 1, name: "Lion", coinsPerClient: 1, regionId: 1, levels: [] }}
        regions={[]}
        texts={nameOnly}
      />,
      "/api/shops",
      "texts",
      { name: "fr:Lion" },
    ],
    [
      "TerrainForm",
      <TerrainForm key="form" terrain={{ ...base, terrainTexts: nameOnly }} languages={languages} />,
      "/api/terrains",
      "terrainTexts",
      { name: "fr:Lion" },
    ],
  ])("%s", async (_name, form, url, key, french) => {
    renderForm(form);
    translate();
    await screen.findByDisplayValue("fr:Lion");
    // Nothing is saved until the form is submitted
    expect(requestsTo(url)).toHaveLength(0);

    fireEvent.submit(document.querySelector("form")!);
    await waitFor(() => expect(requestsTo(url)).toHaveLength(1));

    const saved = JSON.parse(requestsTo(url)[0][1].body)[key];
    expect(saved).toHaveLength(6);
    expect(saved).toContainEqual({ languageCode: "fr", ...french });
  });

  test.each([
    [
      "AnimalTranslationSection",
      AnimalTranslationSection,
      "animaltext",
      { animalName: "Lion", animalDescription: "A big cat" },
      { animalName: "fr:Lion", animalDescription: "fr:A big cat" },
    ],
    [
      "SpecialCoatTranslationSection",
      SpecialCoatTranslationSection,
      "texts",
      { name: "Lion", color: "Golden" },
      { name: "fr:Lion", color: "fr:Golden" },
    ],
  ])("%s", async (_name, Section, key, english, french) => {
    let current: any;
    function Harness() {
      const [formData, setFormData] = useState<any>({
        id: 7,
        [key]: [{ languageCode: "en", ...english }],
      });
      useEffect(() => {
        current = formData;
      }, [formData]);
      return <Section formData={formData} setFormData={setFormData} dbLanguages={languages} />;
    }
    renderForm(<Harness />);
    translate();
    await screen.findByDisplayValue("fr:Lion");

    expect(current.id).toBe(7);
    expect(current[key]).toHaveLength(6);
    expect(current[key]).toContainEqual({ languageCode: "fr", ...french });
  });
});
