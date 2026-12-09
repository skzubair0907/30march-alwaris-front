import type { Vessel } from "@/modules/masters/vessel/types";
import type { ResourceDialogField } from "@/modules/common/shared-crud/ResourceDialog";

export const VESSEL_DIALOG_FIELDS: Array<
  ResourceDialogField<Vessel, "vesselCode" | "vesselName" | "imoCode">
> = [
  {
    key: "vesselCode",
    label: "Vessel Code",
    placeholder: "Enter Vessel Code",
    requiredMessage: "Vessel Code is required",
    getInitialValue: (item) => item.vesselCode,
  },
  {
    key: "vesselName",
    label: "Vessel Name",
    placeholder: "Enter Vessel Name",
    requiredMessage: "Vessel Name is required",
    getInitialValue: (item) => item.vesselName,
  },
  {
    key: "imoCode",
    label: "IMO Code",
    placeholder: "Enter IMO Code",
    requiredMessage: "IMO Code is required",
    getInitialValue: (item) => item.imoCode,
  },
];
