import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Field } from "@/modules/booking/components/dialog/Field";
import type { SeaBookingFormState } from "@/modules/booking/types";
import type { Employee } from "@/modules/masters/employee/types";
import type { Customer } from "@/modules/masters/customer/types";
import type { Port } from "@/modules/masters/port/types";
import type { VendorAgent } from "@/modules/masters/vendor-agent/types";
import type { LineOfBix } from "@/modules/masters/line-of-bix/types";

interface Props {
  form: SeaBookingFormState;
  bookingNo?: number;
  canEditBookingNo?: boolean;
  onBookingNoChange?: (value: string) => void;
  employees: Employee[];
  customers: Customer[];
  ports: Port[];
  vendorAgents: VendorAgent[];
  lineOfBix: LineOfBix[];
  updateField: <K extends keyof SeaBookingFormState>(key: K, value: SeaBookingFormState[K] | null) => void;
}

export function BookingDetailsSection({ form, bookingNo, canEditBookingNo = false, onBookingNoChange, employees, customers, ports, vendorAgents, lineOfBix, updateField }: Props) {
  const text = (key: keyof SeaBookingFormState, label: string, type: "text" | "number" | "date" = "text", extra = "") => (
    <Field key={String(key)} label={label} className={extra}>
      <Input type={type} min={type === "number" ? 0 : undefined} value={form[key] as string | number} onChange={(e) => updateField(key, (type === "number" ? Number(e.target.value || 0) : e.target.value) as never)} />
    </Field>
  );
  const pick = <K extends keyof SeaBookingFormState>(label: string, key: K, options: Array<{ id: string; label: string }>, placeholder: string, className = "") => (
    <Field key={String(key)} label={label} className={className}>
      <Select value={String(form[key] ?? "")} onValueChange={(value) => updateField(key, value as SeaBookingFormState[K])}>
        <SelectTrigger className="w-full"><span>{options.find((x) => x.id === String(form[key] ?? ""))?.label ?? placeholder}</span></SelectTrigger>
        <SelectContent>{options.map((option) => <SelectItem key={option.id} value={option.id}>{option.label}</SelectItem>)}</SelectContent>
      </Select>
    </Field>
  );
  const portOptions = ports.map((x) => ({ id: x.id, label: x.portName }));
  const agentOptions = vendorAgents.map((x) => ({ id: x.id, label: x.vendorName || "" }));
  const employeeOptions = employees.map((x) => ({ id: x.id, label: x.employeeName }));
  const customerOptions = customers.map((x) => ({ id: x.id, label: x.customerName }));
  const lineOptions = lineOfBix.map((x) => ({ id: x.id, label: x.lineOfBix }));
  const paymodeOptions = [...new Set(["Prepaid", "Collect", form.paymode].filter(Boolean))];
  const detentionTariffOptions = [...new Set(["$", "C", form.detentionTariff].filter(Boolean))];
  const route = (label: string, key: keyof SeaBookingFormState, agentKey: keyof SeaBookingFormState, port: boolean) => (
    <div key={String(key)} className="contents">
      {port ? pick(label, key, portOptions, "Select port", "xl:col-span-4") : text(key, label, "text", "xl:col-span-4")}
      {pick("BR/AGENT", agentKey, agentOptions, "Select agent", "xl:col-span-2")}
    </div>
  );

  return <section className="min-w-0 space-y-3 rounded-lg border border-border bg-background p-3">
    <h3 className="text-sm font-semibold">Booking Details</h3>
    <div className="grid min-w-0 grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-12 [&>*]:min-w-0">
      <Field label="Booking No." className="xl:col-span-2"><Input type="number" min={1} step={1} placeholder="Enter booking number" value={bookingNo == null ? "" : String(bookingNo)} readOnly={!canEditBookingNo} onChange={(e) => onBookingNoChange?.(e.target.value)} /></Field>
      <Field label="Booking Date" className="xl:col-span-2"><Input type="date" value={form.jobDate} onChange={(e) => updateField("jobDate", e.target.value)} /></Field>
      {pick("Rate Agreed By", "rateAgreedBy", employeeOptions, "Select employee", "xl:col-span-2")}
      {pick("Booking Party", "bookingParty", customerOptions, "Select customer", "xl:col-span-2")}
      {pick("Attention", "kindAttention", employeeOptions, "Select employee", "xl:col-span-2")}
      {text("doValidity", "DO Validity", "date", "xl:col-span-2")}
      {text("freeDayExportLineDetention", "Free Day Export (Line Detention)", "number", "xl:col-span-2")}
      {text("freeDayImportLineDetention", "Free Day Import (Line Detention)", "number", "xl:col-span-2")}
      {text("freeDayExportDemDetention", "Free Day Export (DEM Detention)", "number", "xl:col-span-2")}
      {text("freeDayImportDemDetention", "Free Day Import (DEM Detention)", "number", "xl:col-span-2")}
      {text("portnetRefNo", "Portnet Ref No.", "text", "xl:col-span-2")}
      {pick("BL Prefix Line", "blPrefixLine", lineOptions, "Select line", "xl:col-span-2")}
      {route("Inland From", "inlandFrom", "inlandFromAgent", true)}
      {route("Port of Loading", "portOfLoading", "portOfLoadingAgent", true)}
      {route("Transshipment #1", "transshipment1", "transshipment1Agent", true)}
      {route("Transshipment #2", "transshipment2", "transshipment2Agent", true)}
      {route("Transshipment #3", "transshipment3", "transshipment3Agent", true)}
      {route("Port of Destination", "portOfDestination", "portOfDestinationAgent", true)}
      {route("Inland To", "inlandTo", "inlandToAgent", true)}
      {pick("Delivery Agent", "deliveryAgent", agentOptions, "Select agent", "xl:col-span-4")}
      {pick("BR/AGENT", "deliveryAgentBranch", agentOptions, "Select agent", "xl:col-span-2")}
      <Field label="Paymode" className="xl:col-span-2"><select value={form.paymode} onChange={(e) => updateField("paymode", e.target.value)} className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm"><option value="" disabled>Select paymode</option>{paymodeOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></Field>
      <Field label="Detn. Tariff" className="xl:col-span-2"><select value={form.detentionTariff} onChange={(e) => updateField("detentionTariff", e.target.value)} className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm"><option value="" disabled>Select tariff</option>{detentionTariffOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" checked={form.nomination} onChange={(e) => updateField("nomination", e.target.checked)} /> NOMINATION</label>
    </div>
  </section>;
}
