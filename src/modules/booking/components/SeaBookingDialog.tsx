import { useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResourceDialog } from "@/modules/common/shared-crud/ResourceDialog";
import { type SeaBookingDialogInputField } from "@/modules/booking/constants/seaBookingDialog.fields";
import type {
  SeaBooking,
  SeaBookingFormState,
  SeaBookingListQuery,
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
import { BookingPrintDocument } from "@/modules/booking/components/BookingPrintDocument";
import { useSeaBookingForm } from "@/modules/booking/hooks/useSeaBookingForm";
import { useBooking, useBookings, useSendBookingMail } from "@/modules/booking/hooks/useBookings";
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
  portsLoading: boolean;
  portsError: boolean;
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
    portsLoading,
    portsError,
    lineOfBix,
    vessels,
    vendorAgents,
  } = props;

  const { state, actions } = useSeaBookingForm({ mode, value, onSuccess });
  const sendMailMutation = useSendBookingMail();
  const [activeTab, setActiveTab] = useState<"booking" | "search">("booking");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [criteria, setCriteria] = useState<NonNullable<SeaBookingListQuery["criteria"]>>("all");
  const [condition, setCondition] = useState<NonNullable<SeaBookingListQuery["condition"]>>("contains");
  const [filterValue, setFilterValue] = useState("");
  const [appliedFilter, setAppliedFilter] = useState<SeaBookingListQuery>({ fromDate: "", toDate: "", criteria: "all", condition: "contains", value: "" });
  const [selectedMailBookingId, setSelectedMailBookingId] = useState<string | null>(null);
  const [searchPage, setSearchPage] = useState(1);
  const [isBottomSectionEditable, setIsBottomSectionEditable] = useState(false);
  const doSearch = useBookings({
    page: searchPage,
    limit: 50,
    sortBy: "createdAt",
    sortDir: "desc",
    ...appliedFilter,
  });
  const searchRows = doSearch.data?.items ?? [];
  const selectedBookingQuery = useBooking(selectedMailBookingId);
  const selectedBooking = selectedBookingQuery.data ?? searchRows.find((booking) => booking.id === selectedMailBookingId);
  const canPrintSelectedBooking = Boolean(
    selectedMailBookingId &&
      selectedBookingQuery.data &&
      !selectedBookingQuery.isFetching &&
      !selectedBookingQuery.isError,
  );

  function exportSearchRows() {
    const rows = searchRows.map((booking) => [booking.jobNo, booking.jobDate?.slice(0, 10), booking.shipmentDetails?.map((row) => row.doNo).filter(Boolean).join(", "), booking.bookingPartyName, booking.portOfLoadingName, booking.portOfDestinationName]);
    const csv = [["Booking No.", "Booking Date", "DO No.", "Booking Party", "Port of Loading", "Port of Destination"], ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "booking-search.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function findMasterPortId(name: string) {
    const normalizedName = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    const exactMatch = ports.find(
      (port) =>
        port.portName.toLowerCase().replace(/[^a-z0-9]/g, "") ===
        normalizedName,
    );
    if (exactMatch) return exactMatch.id;

    // Some port masters store "Abu Dhabi" while the reference form labels it
    // "Abu Dhabi Port". Match that suffix only when it identifies one record.
    const baseName = normalizedName.replace(/port$/, "");
    const aliases = ports.filter(
      (port) =>
        port.portName
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
          .replace(/port$/, "") === baseName,
    );
    return aliases.length === 1 ? aliases[0].id : "";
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
      onOpenChange={(nextOpen) => {
        if (nextOpen) setIsBottomSectionEditable(false);
        onOpenChange(nextOpen);
      }}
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
      renderBody={(submit) => (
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
            <Button
              type="button"
              onClick={() => { void submit(); }}
              disabled={state.isSubmitting || state.bookingRows.length === 0}
              className="bg-green-600 text-white hover:bg-green-700"
            >
              Save
            </Button>
          </div>
          {mode === "create" && activeTab === "booking" && (
            <div>
              <Button
                type="button"
                disabled={state.isGeneratingBookingNo || portsLoading}
                onClick={() => {
                  if (portsError) {
                    toast.error("Could not load Port Master. Refresh and try again.");
                    return;
                  }
                  const portOfLoading = findMasterPortId("SALALAH");
                  const portOfDestination = findMasterPortId("ABU DHABI PORT");
                  if (!portOfLoading || !portOfDestination) {
                    toast.error(
                      "Add SALALAH and ABU DHABI PORT to Port Master before creating a booking.",
                    );
                    return;
                  }
                  void actions.startNewBooking({ portOfLoading, portOfDestination });
                  setActiveTab("booking");
                }}
                className="rounded-sm bg-[#337ab7] px-6 text-white hover:bg-[#286090]"
              >
                {portsLoading
                  ? "LOADING PORT MASTER..."
                  : state.isGeneratingBookingNo
                    ? "GENERATING BOOKING NO..."
                    : "ADD NEW BOOKING"}
              </Button>
            </div>
          )}
          {activeTab === "search" ? (
            <div className="space-y-4 rounded-lg border border-border bg-background p-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
                <Field label="From Date"><Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /></Field>
                <Field label="To Date"><Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} /></Field>
                <Field label="Searching Criteria"><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={criteria} onChange={(e) => setCriteria(e.target.value as NonNullable<SeaBookingListQuery["criteria"]>)}><option value="all">All fields</option><option value="bookingNo">Booking No.</option><option value="doNo">DO No.</option><option value="bookingParty">Booking Party</option><option value="portOfLoading">Port of Loading</option><option value="portOfDestination">Port of Destination</option></select></Field>
                <Field label="Condition"><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={condition} onChange={(e) => setCondition(e.target.value as NonNullable<SeaBookingListQuery["condition"]>)}><option value="contains">Contains</option><option value="equals">Equals</option></select></Field>
                <Field label="Value"><Input value={filterValue} placeholder="Filter value" onChange={(e) => setFilterValue(e.target.value)} /></Field>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" onClick={() => { setSelectedMailBookingId(null); setSearchPage(1); setAppliedFilter({ fromDate: fromDate || undefined, toDate: toDate || undefined, criteria, condition, value: filterValue }); }}>Apply Filter</Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!canPrintSelectedBooking}
                  onClick={() => window.print()}
                >
                  Print Selected PDF
                </Button>
                <Button type="button" variant="secondary" onClick={exportSearchRows}>Excel (CSV)</Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!(selectedMailBookingId || value?.id) || sendMailMutation.isPending}
                  onClick={async () => {
                    const bookingId = selectedMailBookingId || value?.id;
                    if (!bookingId) return;
                    try {
                      const result = await sendMailMutation.mutateAsync(bookingId);
                      toast.success(`Email sent to ${result.recipientCount} saved address${result.recipientCount === 1 ? "" : "es"}`);
                    } catch (error) {
                      toast.error(getApiErrorMessage(error));
                    }
                  }}
                >
                  {sendMailMutation.isPending ? "Sending..." : "Mail"}
                </Button>
                {!selectedMailBookingId && <span className="self-center text-xs text-muted-foreground">Select a booking row first.</span>}
                {selectedMailBookingId && selectedBookingQuery.isFetching && <span className="self-center text-xs text-muted-foreground">Loading booking details for PDF…</span>}
                {selectedMailBookingId && selectedBookingQuery.isError && <span className="self-center text-xs text-destructive">Could not load the selected booking for printing.</span>}
              </div>
              <p className="text-xs text-muted-foreground">Showing {searchRows.length} bookings on page {doSearch.data?.meta.page ?? searchPage} of {doSearch.data?.meta.totalPages ?? 1} ({doSearch.data?.meta.total ?? 0} matching).</p>
              <div className="max-h-[48vh] min-h-[180px] overflow-auto rounded-md border border-border print:max-h-none print:overflow-visible">
                {doSearch.isLoading ? <p className="p-4 text-sm text-muted-foreground">Searching bookings…</p> : doSearch.isError ? <p className="p-4 text-sm text-destructive">Could not load bookings.</p> : (
                  <table className="w-full min-w-[740px] border-collapse text-left text-sm [&_th]:border-b [&_th]:border-r [&_th]:border-border [&_td]:border-b [&_td]:border-r [&_td]:border-border [&_tr>th:last-child]:border-r-0 [&_tr>td:last-child]:border-r-0">
                    <thead className="sticky top-0 bg-muted">
                      <tr>{["Select", "Booking No.", "Booking Date", "DO No.", "Booking Party", "Port of Loading", "Port of Destination"].map((label) => <th key={label} className="px-3 py-2">{label}</th>)}</tr>
                    </thead>
                    <tbody>
                      {searchRows.map((booking) => {
                        const isSelected = selectedMailBookingId === booking.id;
                        const selectBooking = () => setSelectedMailBookingId(booking.id);
                        return (
                          <tr
                            key={booking.id}
                            tabIndex={0}
                            onClick={selectBooking}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                selectBooking();
                              }
                            }}
                            aria-selected={isSelected}
                            className={`cursor-pointer border-t border-border ${isSelected ? "bg-accent" : "hover:bg-muted/50"}`}
                          >
                            <td className="px-3 py-2">
                              <button
                                type="button"
                                aria-label={`Select booking ${booking.jobNo}`}
                                aria-pressed={isSelected}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  selectBooking();
                                }}
                                className={`rounded border px-2 py-1 text-xs font-medium ${isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-muted"}`}
                              >
                                {isSelected ? "Selected" : "Select"}
                              </button>
                            </td>
                            <td className="px-3 py-2">{booking.jobNo}</td>
                            <td className="px-3 py-2">{booking.jobDate?.split("T")[0]}</td>
                            <td className="px-3 py-2">{booking.shipmentDetails?.map((row) => row.doNo).filter(Boolean).join(", ") || "—"}</td>
                            <td className="px-3 py-2">{booking.bookingPartyName || "—"}</td>
                            <td className="px-3 py-2">{booking.portOfLoadingName || "—"}</td>
                            <td className="px-3 py-2">{booking.portOfDestinationName || "—"}</td>
                          </tr>
                        );
                      })}
                      {!searchRows.length && <tr><td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">No bookings found.</td></tr>}
                    </tbody>
                  </table>
                )}
              </div>
              {doSearch.data && doSearch.data.meta.totalPages > 1 && <div className="flex items-center justify-end gap-3 text-sm">
                <Button type="button" variant="secondary" disabled={!doSearch.data.meta.hasPrevPage || doSearch.isFetching} onClick={() => setSearchPage((page) => Math.max(1, page - 1))}>Previous</Button>
                <span>Page {doSearch.data.meta.page} of {doSearch.data.meta.totalPages}</span>
                <Button type="button" variant="secondary" disabled={!doSearch.data.meta.hasNextPage || doSearch.isFetching} onClick={() => setSearchPage((page) => page + 1)}>Next</Button>
              </div>}
              {selectedBooking && <section className="space-y-3 rounded-md border border-border p-3" aria-label="Selected booking information">
                <h3 className="font-semibold">Booking {selectedBooking.jobNo} details</h3>
                {selectedBookingQuery.isFetching && <p className="text-xs text-muted-foreground">Loading complete saved details…</p>}
                {selectedBookingQuery.isError && <p className="text-xs text-destructive">Could not load the complete booking record. Showing the available summary.</p>}
                <details className="rounded border border-border p-3">
                  <summary className="cursor-pointer font-medium">Complete saved booking and shipment information</summary>
                  <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded bg-muted p-3 text-xs">{JSON.stringify(selectedBooking, null, 2)}</pre>
                </details>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-4">
                  {[["Booking Date", selectedBooking.jobDate?.slice(0, 10)], ["Booking Party", selectedBooking.bookingPartyName], ["Shipper", selectedBooking.shipper], ["Consignee", selectedBooking.consignee], ["Attention", selectedBooking.attention], ["Port of Loading", selectedBooking.portOfLoadingName], ["Port of Destination", selectedBooking.portOfDestinationName], ["Status", selectedBooking.status], ["MBL", selectedBooking.mbl], ["Order Reference", selectedBooking.orderReference], ["Paymode", selectedBooking.paymode], ["DO Validity", selectedBooking.doValidity?.slice(0, 10)]].map(([label, detail]) => <div key={label}><span className="text-muted-foreground">{label}: </span>{detail || "—"}</div>)}
                </div>
                <h4 className="font-medium">Shipment details ({selectedBooking.shipmentDetails?.length ?? 0})</h4>
                {(selectedBooking.shipmentDetails?.length ?? 0) > 0 ? <div className="overflow-x-auto rounded border border-border"><table className="w-full min-w-[900px] text-left text-xs"><thead className="bg-muted"><tr>{["DO No.", "Reference", "Quantity", "Size / Type", "Commodity", "Vessel / Voyage", "ETD", "ETA", "Carrier", "Remarks"].map((label) => <th key={label} className="border-b border-r border-border px-2 py-2">{label}</th>)}</tr></thead><tbody>{selectedBooking.shipmentDetails?.map((row, index) => <tr key={`${row.doNo}-${index}`} className="border-b border-border">{[row.doNo, row.generatedReference, row.qty, `${row.size} / ${row.type}`, row.commodityDescription || row.commodity, [row.vesselName || row.vessel, row.voyage].filter(Boolean).join(" / "), row.etd?.slice(0, 10), row.eta?.slice(0, 10), row.carrierName || row.carrier, row.remarks].map((cell, cellIndex) => <td key={cellIndex} className="border-r border-border px-2 py-2">{cell || "—"}</td>)}</tr>)}</tbody></table></div> : <p className="text-sm text-muted-foreground">No shipment rows recorded.</p>}
              </section>}
              {canPrintSelectedBooking && selectedBookingQuery.data &&
                createPortal(
                  <BookingPrintDocument booking={selectedBookingQuery.data} />,
                  document.body,
                )}
            </div>
          ) : <BookingDetailsSection
            form={state.form}
            bookingNo={state.bookingNo ?? value?.jobNo}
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
