import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { EditableRecordsTable } from "@/modules/booking/components/dialog/EditableRecordsTable";
import type { SeaBookingRow } from "@/modules/booking/types";
import type { Vessel } from "@/modules/masters/vessel/types";
import type { Port } from "@/modules/masters/port/types";
import type { LineOfBix } from "@/modules/masters/line-of-bix/types";
import type { VendorAgent } from "@/modules/masters/vendor-agent/types";

const columns: Array<{ label: string; key: keyof SeaBookingRow }> = [
  { label: "Ref No", key: "generatedReference" }, { label: "DO No", key: "doNo" },
  { label: "Quantity", key: "qty" },
  { label: "Size", key: "size" }, { label: "Type", key: "type" }, { label: "Currency", key: "currency" },
  { label: "Freight / Cont", key: "freightPerContainer" }, { label: "THC / Cont", key: "thcPerContainer" },
  { label: "Weight / Cont", key: "weightPerContainer" }, { label: "Commodity", key: "commodity" },
  { label: "Class", key: "class" }, { label: "UN No.", key: "unNo" }, { label: "Depot", key: "depot" },
  { label: "Remarks", key: "remarks" }, { label: "Carrier", key: "carrier" },
  { label: "Vessel Name", key: "vessel" }, { label: "Voyage", key: "voyage" },
  { label: "Gate of Port", key: "gateOfPort" }, { label: "Line Code", key: "lineCode" },
  { label: "Via No", key: "viaNo" }, { label: "Rot No", key: "rotationNo" },
  { label: "ETA", key: "eta" }, { label: "ETD", key: "etd" }, { label: "ITA", key: "ita" },
  { label: "Cut Off", key: "cutOff" }, { label: "Cut Off Time", key: "cutOffTime" },
  { label: "Doc Cut", key: "docCut" }, { label: "Doc Cut Time", key: "docCutTime" },
  { label: "SI Cut", key: "siCut" }, { label: "SI Cut Time", key: "siCutTime" },
  { label: "Loadlist Cut", key: "loadlistCut" }, { label: "Loadlist Cut Time", key: "loadlistCutTime" },
  { label: "S.A. Code", key: "saCode" }, { label: "Ship ID", key: "shipId" }, { label: "SCN Code", key: "scnCode" },
  { label: "Status", key: "shipmentStatus" }, { label: "No. of BL", key: "noOfBl" },
  { label: "Port DO No", key: "portDoNo" }, { label: "Shipper Name", key: "shipperName" },
  { label: "Feeder Vessel", key: "feederVessel" }, { label: "Feeder Voyage", key: "feederVoyage" },
  { label: "Feeder ETD", key: "feederEtd" }, { label: "Commodity Description", key: "commodityDescription" },
  { label: "Sales Discount", key: "salesDiscount" }, { label: "Container Line Code", key: "containerLine" },
  { label: "Container No", key: "containerNo" }, { label: "Net Weight", key: "netWeight" },
  { label: "Gross Weight", key: "grossWeight" }, { label: "Volume", key: "volume" }, { label: "HBL", key: "hbl" },
];

interface Props { bookingRows: SeaBookingRow[]; vessels: Vessel[]; ports: Port[]; lineOfBix: LineOfBix[]; vendorAgents: VendorAgent[]; onEdit: (row: SeaBookingRow) => void; onDelete: (rowId: string) => void }

export function ShipmentRecordsTable({ bookingRows, vessels, ports, lineOfBix, vendorAgents, onEdit, onDelete }: Props) {
  return <EditableRecordsTable title="Shipment Details" headers={[{ label: "Edit", className: "text-center" }, { label: "Delete", className: "text-center" }, ...columns.map(({ label }) => ({ label }))]} rowsCount={bookingRows.length} emptyText="No shipment details added yet." emptyColSpan={columns.length + 2}>
    {bookingRows.map((row) => <TableRow key={row.id}>
      <TableCell><Button size="sm" variant="outline" onClick={() => onEdit(row)}>Edit</Button></TableCell>
      <TableCell><Button size="sm" variant="destructive" onClick={() => onDelete(row.id)}>Delete</Button></TableCell>
      {columns.map(({ key }, index) => {
        const value = key === "vessel" ? vessels.find((v) => v.id === row.vessel)?.vesselName || row.vesselName
          : key === "gateOfPort" ? ports.find((p) => p.id === row.gateOfPort)?.portName || row.gateOfPortName
            : key === "carrier" ? vendorAgents.find((a) => a.id === row.carrier)?.vendorName || row.carrierName
              : key === "containerLine" ? lineOfBix.find((l) => l.id === row.containerLine)?.lineOfBix || row.containerLineName
                : row[key];
        return <TableCell key={`${String(key)}-${index}`} className="max-w-48 whitespace-nowrap">{String(value ?? "") || "-"}</TableCell>;
      })}
    </TableRow>)}
  </EditableRecordsTable>;
}
