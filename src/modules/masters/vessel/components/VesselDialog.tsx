import { ResourceDialog } from "@/modules/common/shared-crud/ResourceDialog";
import type { Vessel } from "@/modules/masters/vessel/types";
import {
  useCreateVessel,
  useUpdateVessel,
} from "@/modules/masters/vessel/hooks";
import { VESSEL_DIALOG_FIELDS } from "@/modules/masters/vessel/constants/vesselDialog.fields";

interface VesselDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  value?: Vessel | null;
  onSuccess?: () => void;
}

export function VesselDialog({
  open,
  onOpenChange,
  mode,
  value,
  onSuccess,
}: VesselDialogProps) {
  return (
    <ResourceDialog<
      Vessel,
      Pick<Vessel, "vesselCode" | "vesselName" | "imoCode">,
      "vesselCode" | "vesselName" | "imoCode"
    >
      open={open}
      onOpenChange={onOpenChange}
      mode={mode}
      value={value}
      onSuccess={onSuccess}
      createTitle="Vessel Detail"
      editTitle="Edit Vessel Detail"
      fields={VESSEL_DIALOG_FIELDS}
      toPayload={(values) => values}
      useCreate={useCreateVessel}
      useUpdate={useUpdateVessel}
    />
  );
}
