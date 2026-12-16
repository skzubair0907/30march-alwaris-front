export type SeaBookingIncomeDetail = {
  id: string;
  incomeBillingPartyId: string;
  incomeBillingPartyName?: string;
  chargeDescriptionId: string;
  chargeDescriptionName?: string;
  chargedPer: SeaChargedPer;
  qty: number;
  rate: number;
  currency: SeaCurrency;
  size: SeaContainerSize;
  type: SeaContainerType;
  amount: number;
  exRate: number;
  remarks: string;
};

export type SeaBookingIncomeDetailPayload = Omit<SeaBookingIncomeDetail, "id">;

export type SeaBookingExpenseDetail = {
  id: string;
  vendorId: string;
  vendorName?: string;
  chargeDescriptionId: string;
  chargeDescriptionName?: string;
  chargedPer: SeaChargedPer;
  qty: number;
  rate: number;
  currency: SeaCurrency;
  size: SeaContainerSize;
  type: SeaContainerType;
  amount: number;
  exRate: number;
  invoiceNo: string;
  date: string;
  remarks: string;
};

export type SeaBookingExpenseDetailPayload = Omit<
  SeaBookingExpenseDetail,
  "id"
>;

export type SeaTransportMode = "Air" | "Sea" | "Road";
export type SeaExportImport = "Export" | "Import" | "Cross Trade";
export type SeaLine = "ACL" | "AGL" | "ASR";
export type SeaBookingStatus = "Pending" | "Done" | "Cancel";
export type SeaCurrency = "USD" | "AED";
export type SeaChargedPer = "DOCS" | "CONT";
export type SeaContainerSize = "20" | "40" | "45";
export type SeaContainerType =
  | "DC"
  | "DV"
  | "FR"
  | "GP"
  | "GV"
  | "HC"
  | "HD"
  | "HQ"
  | "ISO"
  | "OT"
  | "RF"
  | "SD"
  | "SR";

export type SeaBookingRecord = {
  id?: string;
  generatedReference: string;
  doNo: string;
  gateOfPort?: string | null;
  gateOfPortName?: string;
  lineCode: string;
  viaNo: string;
  rotationNo: string;
  ita: string;
  cutOff: string;
  cutOffTime: string;
  docCut: string;
  docCutTime: string;
  siCut: string;
  siCutTime: string;
  loadlistCut: string;
  loadlistCutTime: string;
  carrier?: string | null;
  carrierName?: string;
  freightPerContainer: number;
  thcPerContainer: number;
  weightPerContainer: number;
  class: string;
  unNo: string;
  depot: string;
  saCode: string;
  shipId: string;
  scnCode: string;
  shipmentStatus: string;
  noOfBl: number;
  portDoNo: string;
  shipperName: string;
  feederVessel: string;
  feederVoyage: string;
  feederEtd: string;
  commodityDescription: string;
  salesDiscount: number;
  containerLine?: string | null;
  containerLineName?: string;
  containerNo: string;
  qty: number;
  currency?: SeaCurrency;
  size: SeaContainerSize;
  type: SeaContainerType;
  commodity: string;
  netWeight: number;
  grossWeight: number;
  volume: number;
  vessel?: string | null;
  vesselName?: string;
  voyage: string;
  etd: string;
  eta: string;
  hbl: string;
  remarks: string;
};

export type SeaBooking = {
  id: string;
  jobNo: number;
  emailDelivery?: {
    status: "sent" | "skipped" | "not_configured" | "failed";
    recipientCount?: number;
    reason?: string;
  };
  jobDate: string;
  rateAgreedBy?: string;
  rateAgreedByName?: string;
  bookingParty?: string;
  bookingPartyName?: string;
  kindAttention?: string;
  kindAttentionName?: string;
  attention?: string;
  shipper: string;
  consignee: string;
  modeOfTransport: SeaTransportMode;
  exportImport: SeaExportImport;
  portOfLoading?: string;
  portOfLoadingName?: string;
  portOfDestination?: string;
  portOfDestinationName?: string;
  line?: SeaLine;
  status: SeaBookingStatus;
  terms?: string;
  termsName?: string;
  lineOfBix?: string;
  lineOfBixName?: string;
  mbl: string;
  orderReference: string;
  defaultCurrency: SeaCurrency;
  billingParty?: string;
  billingPartyName?: string;
  incomeDetails?: SeaBookingIncomeDetailPayload[];
  expenseDetails?: SeaBookingExpenseDetailPayload[];
  shipmentDetails?: SeaBookingRecord[];
  createdAt: string;
  updatedAt: string;
  doValidity?: string;
  freeDayExportLineDetention?: number;
  freeDayImportLineDetention?: number;
  freeDayExportDemDetention?: number;
  freeDayImportDemDetention?: number;
  portnetRefNo?: string;
  blPrefixLine?: string;
  blPrefixLineName?: string;
  inlandFrom?: string;
  inlandFromName?: string;
  inlandFromAgent?: string;
  inlandFromAgentName?: string;
  portOfLoadingAgent?: string;
  portOfLoadingAgentName?: string;
  transshipment1?: string;
  transshipment1Name?: string;
  transshipment1Agent?: string;
  transshipment1AgentName?: string;
  transshipment2?: string;
  transshipment2Name?: string;
  transshipment2Agent?: string;
  transshipment2AgentName?: string;
  transshipment3?: string;
  transshipment3Name?: string;
  transshipment3Agent?: string;
  transshipment3AgentName?: string;
  portOfDestinationAgent?: string;
  portOfDestinationAgentName?: string;
  inlandTo?: string;
  inlandToName?: string;
  inlandToAgent?: string;
  inlandToAgentName?: string;
  deliveryAgent?: string;
  deliveryAgentName?: string;
  deliveryAgentBranch?: string;
  deliveryAgentBranchName?: string;
  paymode?: string;
  detentionTariff?: string;
  nomination?: boolean;
  statusRemarks?: string;
  srrMailBody?: string;
};

export type SeaBookingListQuery = {
  search?: string;
  fromDate?: string;
  toDate?: string;
  criteria?: "all" | "bookingNo" | "doNo" | "bookingParty" | "portOfLoading" | "portOfDestination";
  condition?: "contains" | "equals";
  value?: string;
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "jobNo" | "jobDate";
  sortDir?: "asc" | "desc";
};

export type SeaBookingTableQuery = {
  search?: string;
  page: number;
  limit: number;
  sortBy: "createdAt";
  sortDir: "desc";
};

export type SeaBookingListResult = {
  items: SeaBooking[];
  meta: {
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    page: number;
    limit: number;
  };
};

export type SeaBookingPayload = {
  jobDate: string;
  rateAgreedBy?: string | null;
  bookingParty?: string | null;
  kindAttention?: string | null;
  attention?: string;
  shipper: string;
  consignee: string;
  modeOfTransport: SeaTransportMode;
  exportImport: SeaExportImport;
  portOfLoading?: string | null;
  portOfDestination?: string | null;
  line?: SeaLine | null;
  status: SeaBookingStatus;
  terms?: string | null;
  lineOfBix?: string | null;
  mbl: string;
  orderReference: string;
  defaultCurrency: SeaCurrency;
  billingParty?: string | null;
  shipmentDetails: SeaBookingRecord[];
  incomeDetails?: SeaBookingIncomeDetailPayload[];
  expenseDetails?: SeaBookingExpenseDetailPayload[];
  doValidity?: string;
  freeDayExportLineDetention?: number;
  freeDayImportLineDetention?: number;
  freeDayExportDemDetention?: number;
  freeDayImportDemDetention?: number;
  portnetRefNo?: string;
  blPrefixLine?: string | null;
  inlandFrom?: string | null;
  inlandFromAgent?: string | null;
  portOfLoadingAgent?: string | null;
  transshipment1?: string | null;
  transshipment1Agent?: string | null;
  transshipment2?: string | null;
  transshipment2Agent?: string | null;
  transshipment3?: string | null;
  transshipment3Agent?: string | null;
  portOfDestinationAgent?: string | null;
  inlandTo?: string | null;
  inlandToAgent?: string | null;
  deliveryAgent?: string | null;
  deliveryAgentBranch?: string | null;
  paymode?: string;
  detentionTariff?: string;
  nomination?: boolean;
  statusRemarks?: string;
  srrMailBody?: string;
};

export type SeaBookingFormState = {
  jobDate: string;
  rateAgreedBy: string;
  bookingParty: string;
  kindAttention: string;
  attention: string;
  shipper: string;
  consignee: string;
  modeOfTransport: SeaTransportMode | "";
  exportImport: SeaExportImport | "";
  portOfLoading: string;
  portOfDestination: string;
  line: SeaLine | "";
  status: SeaBookingStatus | "";
  terms: string;
  lineOfBix: string;
  mbl: string;
  orderReference: string;
  generatedReference: string;
  containerNo: string;
  qty: number;
  size: SeaContainerSize | "";
  type: SeaContainerType | "";
  commodity: string;
  netWeight: number;
  grossWeight: number;
  volume: number;
  vessel: string;
  voyage: string;
  etd: string;
  eta: string;
  currency: SeaCurrency | "";
  billingParty: string;
  hbl: string;
  remarks: string;
  doValidity: string;
  freeDayExportLineDetention: number;
  freeDayImportLineDetention: number;
  freeDayExportDemDetention: number;
  freeDayImportDemDetention: number;
  portnetRefNo: string;
  blPrefixLine: string;
  inlandFrom: string;
  inlandFromAgent: string;
  portOfLoadingAgent: string;
  transshipment1: string;
  transshipment1Agent: string;
  transshipment2: string;
  transshipment2Agent: string;
  transshipment3: string;
  transshipment3Agent: string;
  portOfDestinationAgent: string;
  inlandTo: string;
  inlandToAgent: string;
  deliveryAgent: string;
  deliveryAgentBranch: string;
  paymode: string;
  detentionTariff: string;
  nomination: boolean;
  statusRemarks: string;
  srrMailBody: string;
  doNo: string;
  gateOfPort: string;
  lineCode: string;
  viaNo: string;
  rotationNo: string;
  ita: string;
  cutOff: string;
  cutOffTime: string;
  docCut: string;
  docCutTime: string;
  siCut: string;
  siCutTime: string;
  loadlistCut: string;
  loadlistCutTime: string;
  carrier: string;
  freightPerContainer: number;
  thcPerContainer: number;
  weightPerContainer: number;
  class: string;
  unNo: string;
  depot: string;
  saCode: string;
  shipId: string;
  scnCode: string;
  shipmentStatus: string;
  noOfBl: number;
  portDoNo: string;
  shipperName: string;
  feederVessel: string;
  feederVoyage: string;
  feederEtd: string;
  commodityDescription: string;
  salesDiscount: number;
  containerLine: string;
};

export type SeaBookingRow = SeaBookingFormState & { id: string; vesselName?: string; gateOfPortName?: string; carrierName?: string; containerLineName?: string };

export type SeaBookingFiltersValue = {
  search: string;
};
