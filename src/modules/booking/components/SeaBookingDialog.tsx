import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResourceDialog } from "@/modules/common/shared-crud/ResourceDialog";
import { type SeaBookingDialogInputField } from "@/modules/booking/constants/seaBookingDialog.fields";
import type {
  SeaBooking,
  SeaBookingFormState,
  SeaBookingPayload,
} from "@/modules/booking/types";
import type { Employee } from "@/modules/masters/employee/types";
import type { Customer } from "@/modules/masters/customer/types";
import type { Port } from "@/modules/masters/port/types";
import type { Terms } from "@/modules/masters/terms/types";
import type { LineOfBix } from "@/modules/masters/line-of-bix/types";
import type { Vessel } from "@/modules/masters/vessel/types";
import type { TariffDescription } from "@/modules/masters/tariff-description/types";
import type { VendorAgent } from "@/modules/masters/vendor-agent/types";
import { BookingDetailsSection } from "@/modules/booking/components/dialog/BookingDetailsSection";
import { Field } from "@/modules/booking/components/dialog/Field";
import { ShipmentSection } from "@/modules/booking/components/dialog/ShipmentSection";
import { useSeaBookingForm } from "@/modules/booking/hooks/useSeaBookingForm";
import { useSendBookingMail } from "@/modules/booking/hooks/useBookings";
import { getApiErrorMessage } from "@/shared/api/http";
import { toast } from "@/shared/lib/toast";

interface SeaBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  value?: SeaBooking | null;
  onSuccess?: () => void;
  employees: Employee[];
  customers: Customer[];
  ports: Port[];
  terms: Terms[];
  lineOfBix: LineOfBix[];
  vessels: Vessel[];
  tariffDescriptions: TariffDescription[];
  vendorAgents: VendorAgent[];
}

export function SeaBookingDialog(props: SeaBookingDialogProps) {
  const {
    open,
    onOpenChange,
    mode,
    value,
    onSuccess,
    employees,
    customers,
    ports,
    lineOfBix,
    vessels,
    vendorAgents,
  } = props;

  const { state, actions } = useSeaBookingForm({ mode, value, onSuccess });
  const sendMailMutation = useSendBookingMail();
  const [activeTab, setActiveTab] = useState<"booking" | "search">("booking");
  const [searchValue, setSearchValue] = useState("");
  const [isBottomSectionEditable, setIsBottomSectionEditable] = useState(false);

  useEffect(() => {
    if (open) setIsBottomSectionEditable(false);
  }, [open, mode, value?.id]);

  function findMasterPortId(name: string) {
    const normalizedName = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    return ports.find(
      (port) =>
        port.portName.toLowerCase().replace(/[^a-z0-9]/g, "") ===
        normalizedName,
    )?.id ?? "";
  }

  function renderDateField(
    key: keyof SeaBookingFormState,
    label: string,
    className?: string,
  ) {
    return (
      <Field key={String(key)} label={label} className={className}>
        <Input type="date" value={String(state.form[key] ?? "")} onChange={(e) => actions.updateField(key, e.target.value as SeaBookingFormState[typeof key])} />
      </Field>
    );
  }

  function renderInputField(field: SeaBookingDialogInputField) {
    if (field.type === "date")
      return renderDateField(field.key, field.label, field.className);

    const numericValue = Number(state.form[field.key] ?? 0);
    const fieldValue =
      field.type === "number"
        ? field.key === "qty" && numericValue === 0
          ? ""
          : numericValue
        : String(state.form[field.key] ?? "");

    return (
      <Field
        key={String(field.key)}
        label={field.label}
        className={field.className}
      >
        <Input
          type={field.type ?? "text"}
          min={field.min}
          step={field.step}
          placeholder={field.placeholder}
          value={fieldValue}
          onChange={(e) => {
            const nextValue =
              field.type === "number"
                ? Number(e.target.value || 0)
                : e.target.value;
            actions.updateField(
              field.key,
              nextValue as SeaBookingFormState[typeof field.key],
            );
          }}
        />
      </Field>
    );
  }

  return (
    <ResourceDialog<SeaBooking, SeaBookingPayload, never>
      open={open}
      onOpenChange={onOpenChange}
      mode={mode}
      value={value ?? null}
      onSuccess={onSuccess}
      createTitle="Add New Booking Shipment"
      editTitle="Edit Booking Shipment"
      dialogContentClassName="!w-[96vw] !max-w-[96vw] !min-w-0 !max-h-[92vh] overflow-x-hidden overflow-y-auto rounded-lg"
      customSubmit={actions.onSubmit}
      customIsPending={state.isSubmitting}
      customDisableSubmit={state.isSubmitting || state.bookingRows.length === 0}
      submitLabelCreate="Create Booking Shipment"
      submitLabelEdit="Save Changes"
      renderBody={() => (
        <div className="min-w-0 space-y-4 py-2">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex gap-1">
              <Button type="button" onClick={() => setActiveTab("booking")} className="rounded-none bg-orange-600 text-white hover:bg-orange-700">
                Booking
              </Button>
              <Button type="button" onClick={() => setActiveTab("search")} variant="secondary" className="rounded-none">
                Search DO
              </Button>
            </div>
            <Button type="submit" disabled={state.isSubmitting}>
              Save
            </Button>
          </div>
          {mode === "create" && activeTab === "booking" && (
            <div>
              <Button
                type="button"
                disabled={state.isGeneratingBookingNo}
                onClick={() => {
                  void actions.startNewBooking({
                    portOfLoading: findMasterPortId("SALALAH"),
                    portOfDestination: findMasterPortId("ABU DHABI PORT"),
                  });
                  setActiveTab("booking");
                }}
                className="rounded-sm bg-[#337ab7] px-6 text-white hover:bg-[#286090]"
              >
                {state.isGeneratingBookingNo ? "GENERATING BOOKING NO..." : "ADD NEW BOOKING"}
              </Button>
            </div>
          )}
          {activeTab === "search" ? (
            <div className="space-y-4 rounded-lg border border-border bg-background p-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
                <Field label="From Date"><Input type="date" /></Field>
                <Field label="To Date"><Input type="date" /></Field>
                <Field label="Searching Criteria"><Input placeholder="Select criteria" /></Field>
                <Field label="Condition"><Input placeholder="Select condition" /></Field>
                <Field label="Value"><Input value={searchValue} onChange={(e) => setSearchValue(e.target.value)} /></Field>
              </div>
              <div className="flex gap-2">
                <Button type="button" onClick={() => setSearchValue((value) => value.trim())}>Apply Filter</Button>
                <Button type="button" variant="secondary">Edit</Button>
                <Button type="button" variant="secondary">Print</Button>
                <Button type="button" variant="secondary">PDF</Button>
                <Button type="button" variant="secondary">Excel</Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!value?.id || sendMailMutation.isPending}
                  onClick={async () => {
                    if (!value?.id) return;
                    try {
                      const result = await sendMailMutation.mutateAsync(value.id);
                      toast.success(`Email sent to ${result.recipientCount} saved address${result.recipientCount === 1 ? "" : "es"}`);
                    } catch (error) {
                      toast.error(getApiErrorMessage(error));
                    }
                  }}
                >
                  {sendMailMutation.isPending ? "Sending..." : "Mail"}
                </Button>
              </div>
              <div className="min-h-[300px] rounded-md border border-border" />
            </div>
          ) : <BookingDetailsSection
            form={state.form}
            bookingNo={state.bookingNo ?? value?.jobNo}
            canEditBookingNo={mode === "create"}
            onBookingNoChange={actions.updateBookingNo}
            employees={employees}
            customers={customers}
            ports={ports}
            vendorAgents={vendorAgents}
            lineOfBix={lineOfBix}
            updateField={actions.updateField}
          />}

          {activeTab === "booking" && <ShipmentSection
            form={state.form}
            vessels={vessels}
            ports={ports}
            lineOfBix={lineOfBix}
            vendorAgents={vendorAgents}
            bookingRows={state.bookingRows}
            editingId={state.editingId}
            isGeneratingReference={state.isGeneratingReference}
            isGeneratingDoNo={state.isGeneratingDoNo}
            updateField={actions.updateField}
            renderInputField={renderInputField}
            createNextReference={actions.createNextReference}
            createNextDoNo={actions.createNextDoNo}
            resetForm={actions.resetForm}
            onAddOrUpdateRecord={actions.onAddOrUpdateRecord}
            onEdit={actions.onEdit}
            onDelete={actions.onDelete}
          />}

          {activeTab === "booking" && <div className="grid min-w-0 grid-cols-1 gap-4 border-t border-border pt-2 md:grid-cols-3">
            <div className="min-w-0 space-y-2">
              <Button type="button" onClick={() => setIsBottomSectionEditable(true)} disabled={isBottomSectionEditable} className="h-8 w-1/2 rounded-sm bg-green-600 text-white hover:bg-green-700 disabled:opacity-70">EDIT</Button>
              <Field label="Booking Status"><select disabled={!isBottomSectionEditable} value={state.form.status} onChange={(e) => actions.updateField("status", e.target.value as SeaBookingFormState["status"])} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"><option value="Done">Done</option><option value="Pending">Pending</option><option value="Cancel">Cancelled</option></select></Field>
              <Field label="Status Remarks"><textarea disabled={!isBottomSectionEditable} value={state.form.statusRemarks} onChange={(e) => actions.updateField("statusRemarks", e.target.value)} rows={5} className="min-h-24 w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60" /></Field>
            </div>
            <Field label="SRR Mail Body" className="min-w-0 md:col-span-2 md:pt-8"><textarea disabled={!isBottomSectionEditable} value={state.form.srrMailBody} onChange={(e) => actions.updateField("srrMailBody", e.target.value)} rows={8} className="min-h-36 w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60" /></Field>
          </div>}

        </div>
      )}
    />
  );
}
