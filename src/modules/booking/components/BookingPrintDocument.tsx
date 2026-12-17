import type { SeaBooking, SeaBookingRecord } from "@/modules/booking/types";

type PrintField = {
  label: string;
  value: string | number | boolean | null | undefined;
};

function displayValue(value: PrintField["value"]) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

function PrintFields({ fields }: { fields: PrintField[] }) {
  return (
    <dl className="booking-print-fields">
      {fields.map(({ label, value }) => (
        <div className="booking-print-field" key={label}>
          <dt>{label}</dt>
          <dd>{displayValue(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function shipmentFields(record: SeaBookingRecord): PrintField[] {
  return [
    { label: "Delivery order no.", value: record.doNo },
    { label: "Booking reference", value: record.generatedReference },
    { label: "Port gate", value: record.gateOfPortName },
    { label: "Line code", value: record.lineCode },
    { label: "Via no.", value: record.viaNo },
    { label: "Rotation no.", value: record.rotationNo },
    { label: "Quantity", value: record.qty },
    { label: "Container size / type", value: `${record.size || "—"} / ${record.type || "—"}` },
    { label: "Container no.", value: record.containerNo },
    { label: "Commodity", value: record.commodityDescription || record.commodity },
    { label: "Vessel", value: record.vesselName },
    { label: "Voyage", value: record.voyage },
    { label: "Carrier", value: record.carrierName },
    { label: "Feeder vessel / voyage", value: [record.feederVessel, record.feederVoyage].filter(Boolean).join(" / ") },
    { label: "ETD", value: record.etd?.slice(0, 10) },
    { label: "ETA", value: record.eta?.slice(0, 10) },
    { label: "Feeder ETD", value: record.feederEtd?.slice(0, 10) },
    { label: "ITA", value: record.ita },
    { label: "Cut-off", value: [record.cutOff?.slice(0, 10), record.cutOffTime].filter(Boolean).join(" ") },
    { label: "Document cut-off", value: [record.docCut?.slice(0, 10), record.docCutTime].filter(Boolean).join(" ") },
    { label: "SI cut-off", value: [record.siCut?.slice(0, 10), record.siCutTime].filter(Boolean).join(" ") },
    { label: "Load list cut-off", value: [record.loadlistCut?.slice(0, 10), record.loadlistCutTime].filter(Boolean).join(" ") },
    { label: "Freight / container", value: `${record.currency ?? ""} ${record.freightPerContainer ?? 0}`.trim() },
    { label: "THC / container", value: `${record.currency ?? ""} ${record.thcPerContainer ?? 0}`.trim() },
    { label: "Weight / container", value: record.weightPerContainer },
    { label: "Net / gross weight", value: `${record.netWeight ?? 0} / ${record.grossWeight ?? 0}` },
    { label: "Volume (CBM)", value: record.volume },
    { label: "HBL", value: record.hbl },
    { label: "UN no. / class", value: [record.unNo, record.class].filter(Boolean).join(" / ") },
    { label: "Depot", value: record.depot },
    { label: "Shipment status", value: record.shipmentStatus },
    { label: "Remarks", value: record.remarks },
  ];
}

export function BookingPrintDocument({ booking }: { booking: SeaBooking }) {
  const bookingFields: PrintField[] = [
    { label: "Booking no.", value: booking.jobNo },
    { label: "Booking date", value: booking.jobDate?.slice(0, 10) },
    { label: "Booking party", value: booking.bookingPartyName },
    { label: "Rate agreed by", value: booking.rateAgreedByName },
    { label: "Attention", value: booking.attention || booking.kindAttentionName },
    { label: "Shipper", value: booking.shipper },
    { label: "Consignee", value: booking.consignee },
    { label: "Transport mode", value: booking.modeOfTransport },
    { label: "Export / import", value: booking.exportImport },
    { label: "Port of loading", value: booking.portOfLoadingName },
    { label: "Port of destination", value: booking.portOfDestinationName },
    { label: "Inland from", value: booking.inlandFromName },
    { label: "Transshipment 1", value: booking.transshipment1Name },
    { label: "Transshipment 2", value: booking.transshipment2Name },
    { label: "Transshipment 3", value: booking.transshipment3Name },
    { label: "Inland to", value: booking.inlandToName },
    { label: "Delivery agent", value: booking.deliveryAgentName },
    { label: "Line", value: booking.lineOfBixName || booking.line },
    { label: "BL prefix", value: booking.blPrefixLineName },
    { label: "Terms", value: booking.termsName },
    { label: "MBL", value: booking.mbl },
    { label: "Order reference", value: booking.orderReference },
    { label: "Portnet reference", value: booking.portnetRefNo },
    { label: "Billing party", value: booking.billingPartyName },
    { label: "Default currency", value: booking.defaultCurrency },
    { label: "Payment mode", value: booking.paymode },
    { label: "Detention tariff", value: booking.detentionTariff },
    { label: "DO validity", value: booking.doValidity?.slice(0, 10) },
    { label: "Free days: export line", value: booking.freeDayExportLineDetention },
    { label: "Free days: import line", value: booking.freeDayImportLineDetention },
    { label: "Free days: export DEM", value: booking.freeDayExportDemDetention },
    { label: "Free days: import DEM", value: booking.freeDayImportDemDetention },
    { label: "Nomination", value: booking.nomination },
    { label: "Status", value: booking.status },
    { label: "Status remarks", value: booking.statusRemarks },
  ];

  return (
    <main className="booking-print-document" aria-label={`Printable booking ${booking.jobNo}`}>
      <header className="booking-print-header">
        <p className="booking-print-company">Skyline Shipping Lines LLC</p>
        <h1>Booking Shipment</h1>
        <p>Booking No. {booking.jobNo}</p>
      </header>

      <section className="booking-print-section">
        <h2>Booking Details</h2>
        <PrintFields fields={bookingFields} />
      </section>

      <section className="booking-print-section">
        <h2>Shipment Details ({booking.shipmentDetails?.length ?? 0})</h2>
        {(booking.shipmentDetails ?? []).map((record, index) => (
          <article className="booking-print-shipment" key={record.id ?? `${record.doNo}-${index}`}>
            <h3>Shipment {index + 1} — {record.doNo || record.generatedReference || "Details"}</h3>
            <PrintFields fields={shipmentFields(record)} />
          </article>
        ))}
      </section>

      {!!booking.incomeDetails?.length && (
        <section className="booking-print-section">
          <h2>Income Details</h2>
          <table className="booking-print-table">
            <thead><tr><th>Billing party</th><th>Charge</th><th>Qty</th><th>Per</th><th>Rate</th><th>Currency</th><th>Amount</th><th>Remarks</th></tr></thead>
            <tbody>{booking.incomeDetails.map((item, index) => <tr key={index}><td>{item.incomeBillingPartyName || "—"}</td><td>{item.chargeDescriptionName || "—"}</td><td>{item.qty}</td><td>{item.chargedPer}</td><td>{item.rate}</td><td>{item.currency}</td><td>{item.amount}</td><td>{item.remarks || "—"}</td></tr>)}</tbody>
          </table>
        </section>
      )}

      {!!booking.expenseDetails?.length && (
        <section className="booking-print-section">
          <h2>Expense Details</h2>
          <table className="booking-print-table">
            <thead><tr><th>Vendor</th><th>Charge</th><th>Date</th><th>Invoice</th><th>Qty</th><th>Per</th><th>Rate</th><th>Currency</th><th>Amount</th><th>Remarks</th></tr></thead>
            <tbody>{booking.expenseDetails.map((item, index) => <tr key={index}><td>{item.vendorName || "—"}</td><td>{item.chargeDescriptionName || "—"}</td><td>{item.date?.slice(0, 10) || "—"}</td><td>{item.invoiceNo || "—"}</td><td>{item.qty}</td><td>{item.chargedPer}</td><td>{item.rate}</td><td>{item.currency}</td><td>{item.amount}</td><td>{item.remarks || "—"}</td></tr>)}</tbody>
          </table>
        </section>
      )}
    </main>
  );
}
