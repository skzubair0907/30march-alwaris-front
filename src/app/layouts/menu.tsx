import {
  BookOpen,
  FileText,
} from "lucide-react";

export type MenuItem = {
  label: string;
  to?: string;
  icon?: React.ComponentType<{ className?: string }>;
  children?: MenuItem[];
};

export const MENU: MenuItem[] = [
  {
    label: "Masters",
    icon: BookOpen,
    children: [
      { label: "Shipper Master", to: "/masters/shipper" },
      { label: "Consignee Master", to: "/masters/consignee" },
      { label: "Vessel Master", to: "/masters/vessel" },
    ],
  },
  {
    label: "Exports",
    icon: FileText,
    children: [{ label: "Booking Shipment", to: "/booking/sea" }],
  },
];
