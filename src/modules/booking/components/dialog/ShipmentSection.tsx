import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { SEA_CURRENCY_OPTIONS, SEA_SIZE_OPTIONS, SEA_TYPE_OPTIONS } from "@/modules/booking/constants/seaBooking.constants";
import type { SeaBookingFormState, SeaBookingRow } from "@/modules/booking/types";
import type { Vessel } from "@/modules/masters/vessel/types";
import type { Port } from "@/modules/masters/port/types";
import type { LineOfBix } from "@/modules/masters/line-of-bix/types";
import type { VendorAgent } from "@/modules/masters/vendor-agent/types";
import { Field } from "@/modules/booking/components/dialog/Field";
import { ShipmentRecordsTable } from "@/modules/booking/components/dialog/ShipmentRecordsTable";
import type { SeaBookingDialogInputField } from "@/modules/booking/constants/seaBookingDialog.fields";

interface Props {
  form: SeaBookingFormState; vessels: Vessel[]; ports: Port[]; lineOfBix: LineOfBix[]; vendorAgents: VendorAgent[]; bookingRows: SeaBookingRow[]; editingId: string | null;
  isGeneratingReference: boolean; isGeneratingDoNo: boolean;
  updateField: <K extends keyof SeaBookingFormState>(key: K, value: SeaBookingFormState[K] | null) => void;
  renderInputField: (field: SeaBookingDialogInputField) => React.ReactNode;
  createNextReference: () => Promise<void>; createNextDoNo: () => Promise<void>; resetForm: () => void;
  onAddOrUpdateRecord: () => void; onEdit: (row: SeaBookingRow) => void; onDelete: (rowId: string) => void;
}

export function ShipmentSection({ form, vessels, ports, lineOfBix, vendorAgents, bookingRows, editingId, isGeneratingReference, isGeneratingDoNo, updateField, renderInputField, createNextReference, createNextDoNo, resetForm, onAddOrUpdateRecord, onEdit, onDelete }: Props) {
  const input = (key: keyof SeaBookingFormState, label: string, type: "text" | "number" | "date" = "text") => renderInputField({ key, label, type });
  const select = <K extends keyof SeaBookingFormState>(key: K, label: string, options: string[]) => <Field key={String(key)} label={label}><Select value={String(form[key] ?? "")} onValueChange={(v) => updateField(key, v as SeaBookingFormState[K])}><SelectTrigger className="w-full"><span>{String(form[key] || `Select ${label.toLowerCase()}`)}</span></SelectTrigger><SelectContent>{options.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></Field>;
  const masterSelect = <K extends keyof SeaBookingFormState>(key: K, label: string, options: Array<{ id: string; label: string }>) => <Field key={String(key)} label={label}><Select value={String(form[key] ?? "")} onValueChange={(v) => updateField(key, v as SeaBookingFormState[K])}><SelectTrigger className="w-full"><span>{options.find((x) => x.id === String(form[key] ?? ""))?.label ?? `Select ${label.toLowerCase()}`}</span></SelectTrigger><SelectContent>{options.map((v) => <SelectItem key={v.id} value={v.id}>{v.label}</SelectItem>)}</SelectContent></Select></Field>;
  return <section className="min-w-0 space-y-3 rounded-lg border border-border bg-background p-3">
    <div className="flex flex-wrap items-center gap-3 bg-cyan-900/30 px-3 py-2"><h3 className="mr-2 text-base font-semibold uppercase">Vessel Details</h3><Button type="button" onClick={createNextReference} disabled={isGeneratingReference}>{isGeneratingReference ? "Generating…" : "Generate Reference"}</Button><Button type="button" variant="secondary" onClick={createNextDoNo} disabled={isGeneratingDoNo}>{isGeneratingDoNo ? "Generating…" : "Generate DO No."}</Button></div>
    <div className="grid min-w-0 grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 [&>*]:min-w-0">
      <Field label="Vessel Name"><Select value={form.vessel} onValueChange={(v) => updateField("vessel", v)}><SelectTrigger className="w-full"><span>{vessels.find((v) => v.id === form.vessel)?.vesselName ?? "Select vessel"}</span></SelectTrigger><SelectContent>{vessels.map((v) => <SelectItem key={v.id} value={v.id}>{v.vesselName}</SelectItem>)}</SelectContent></Select></Field>
      {input("voyage", "Voyage No.")}{masterSelect("gateOfPort", "Gate of Port", ports.map((p) => ({ id: p.id, label: p.portName })))}{input("lineCode", "Line Code")}{input("viaNo", "Via No.")}{input("rotationNo", "Rot No.")}
      {input("eta", "ETA", "date")}{input("etd", "ETD", "date")}{input("ita", "ITA", "date")}{input("cutOff", "Cut Off", "date")}{input("cutOffTime", "Cut Off Time")}{input("docCut", "Doc Cut", "date")}
      {input("docCutTime", "Doc Cut Time")}{input("siCut", "SI Cut", "date")}{input("siCutTime", "SI Cut Time")}{input("loadlistCut", "Loadlist Cut", "date")}{input("loadlistCutTime", "Loadlist Cut Time")}{masterSelect("carrier", "Carrier", vendorAgents.map((a) => ({ id: a.id, label: a.vendorName })))}
      {input("generatedReference", "Ref No.")}{input("doNo", "DO No.")}{input("qty", "Quantity", "number")}{select("size", "Size", [...SEA_SIZE_OPTIONS])}{select("type", "Type", [...SEA_TYPE_OPTIONS])}{select("currency", "Currency", [...SEA_CURRENCY_OPTIONS])}
      {input("freightPerContainer", "Freight / Cont", "number")}{input("thcPerContainer", "THC / Cont", "number")}{input("weightPerContainer", "Weight / Cont", "number")}{input("commodity", "Commodity")}{input("class", "Class")}{input("unNo", "UN No.")}
      {input("depot", "Depot")}{input("saCode", "S.A. Code")}{input("shipId", "Ship ID")}{input("scnCode", "SCN Code")}{input("shipmentStatus", "Status")}{input("noOfBl", "No. of BL", "number")}
      {input("portDoNo", "Port DO No.")}{input("remarks", "Remarks")}{input("shipperName", "Shipper Name")}{input("feederVessel", "Feeder Vessel")}{input("feederVoyage", "Feeder Voyage")}{input("feederEtd", "Feeder ETD", "date")}
      {input("commodityDescription", "Commodity Description")}{input("salesDiscount", "Sales Discount", "number")}{masterSelect("containerLine", "Container Line", lineOfBix.map((l) => ({ id: l.id, label: l.lineOfBix })))}
      {input("containerNo", "Container No")}{input("netWeight", "Net Weight", "number")}{input("grossWeight", "Gross Weight", "number")}{input("volume", "Volume (CBM)", "number")}
    </div>
    <div className="flex items-center gap-2"><Button type="button" variant="secondary" onClick={resetForm}>Clear</Button><Button type="button" onClick={onAddOrUpdateRecord}>{editingId ? "Update Record" : "INSERT"}</Button></div>
    <ShipmentRecordsTable bookingRows={bookingRows} vessels={vessels} ports={ports} lineOfBix={lineOfBix} vendorAgents={vendorAgents} onEdit={onEdit} onDelete={onDelete} />
  </section>;
}
