"use client";

import React from "react";
import { useTranslations } from "next-intl";

import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import SectionColumn from "@/components/ui/form/styling/SectionColumn";
import RegionBuildingField from "./RegionBuildingField";
import RegionGuestLoungeSection from "./RegionGuestLoungeSection";

const STAFF_ROOM_REGIONS = new Set(["Aviary", "Aquarium", "Terrarium", "NocturnalHouse"]);

interface RegionBuildingsSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
}

/** Groups admin building, visitor center, transport station and guest lounge in one accordion. */
export default function RegionBuildingsSection({ formData, setFormData }: RegionBuildingsSectionProps) {
  const tRegion = useTranslations("region");

  const adminBuildingTitle = STAFF_ROOM_REGIONS.has(formData.identifier)
    ? tRegion("admin_building_room")
    : tRegion("admin_building");

  return (
    <InfoAccordion title={tRegion("buildings")} icon="/images/icons/buildings.png" defaultOpen>
      <SectionColumn>
        <RegionBuildingField
          formKey="adminBuilding"
          title={adminBuildingTitle}
          formData={formData}
          setFormData={setFormData}
        />
        <RegionBuildingField
          formKey="visitorCenter"
          title={tRegion("visitor_center")}
          formData={formData}
          setFormData={setFormData}
        />
        <RegionBuildingField
          formKey="transportStation"
          title={tRegion("transport_station")}
          formData={formData}
          setFormData={setFormData}
        />
        <RegionGuestLoungeSection formData={formData} setFormData={setFormData} />
      </SectionColumn>
    </InfoAccordion>
  );
}
