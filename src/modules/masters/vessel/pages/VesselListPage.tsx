import { ResourceListPage } from "@/modules/common/shared-crud/ResourceListPage";
import { VesselDialog } from "@/modules/masters/vessel/components/VesselDialog";
import { useDeleteVessel, useVessels } from "@/modules/masters/vessel/hooks";

export function VesselListPage() {
  return (
    <ResourceListPage
      title="Vessel"
      subtitle="Manage vessel master data."
      newButtonText="New Vessel"
      searchPlaceholder="Search vessel code, name or IMO code..."
      minTableWidth="min-w-[800px]"
      emptyText="No vessels found."
      deleteConfirmText="Delete this vessel?"
      hideIdColumn
      defaultSortBy="createdAt"
      columns={[
        {
          header: "Vessel Code",
          getValue: (item) => item.vesselCode,
        },
        {
          header: "Vessel Name",
          getValue: (item) => item.vesselName,
          valueClassName: "font-medium",
        },
        {
          header: "IMO Code",
          getValue: (item) => item.imoCode,
        },
      ]}
      getIdValue={(item) => item.id}
      useList={useVessels}
      useDelete={useDeleteVessel}
      renderDialog={({ open, onOpenChange, mode, value, onSuccess }) => (
        <VesselDialog
          open={open}
          onOpenChange={onOpenChange}
          mode={mode}
          value={value}
          onSuccess={onSuccess}
        />
      )}
    />
  );
}
