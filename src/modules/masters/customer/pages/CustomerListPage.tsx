import { useState } from "react";
import { ResourceListPage } from "@/modules/common/shared-crud/ResourceListPage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { CustomerDialog } from "@/modules/masters/customer/components/CustomerDialog";
import {
  useCustomers,
  useDeleteCustomer,
  useCustomerTypes,
} from "@/modules/masters/customer/hooks";
import type { Customer } from "@/modules/masters/customer/types";

const ALL_CUSTOMER_TYPES = "__all__";

export function CustomerListPage({ title = "Customer Details" }: { title?: string }) {
  const isPartyMaster = title === "Shipper Master" || title === "Consignee Master";
  const isConsigneeMaster = title === "Consignee Master";
  const partyLabel = title === "Consignee Master" ? "Consignee" : "Party";
  const [selectedCustomerType, setSelectedCustomerType] = useState("");

  const customerTypeQuery = {
    page: 1,
    limit: 200,
    sortBy: "customerType" as const,
    sortDir: "asc" as const,
  };

  const customerTypesRes = useCustomerTypes(customerTypeQuery);
  const customerTypes = customerTypesRes.data?.items ?? [];

  const masterCustomerType = isPartyMaster
    ? customerTypes.find((type) => type.customerType.trim().toLowerCase() === (isConsigneeMaster ? "consignee" : "shipper"))
    : undefined;

  const selectedCustomerTypeLabel = customerTypes.find(
    (t) => t.id === selectedCustomerType,
  )?.customerType;

  return (
    <ResourceListPage<
      Customer,
      {
        search?: string;
        customerTypeId?: string;
        page: number;
        limit: number;
        sortBy: "createdAt";
        sortDir: "desc";
      }
    >
      title={title}
      subtitle={`Manage ${title.toLowerCase()} records.`}
      newButtonText={`New ${title.replace(/ Master| Details/g, "")}`}
      minTableWidth="min-w-[2000px]"
      emptyText="No customers found."
      deleteConfirmText="Delete this customer?"
      defaultSortBy="createdAt"
      hideIdColumn
      disableCreate={isPartyMaster ? !masterCustomerType : customerTypes.length === 0}
      buildQuery={({ search }) => ({
        search: search.trim() || undefined,
        customerTypeId: isPartyMaster ? (masterCustomerType?.id ?? "000000000000000000000000") : selectedCustomerType || undefined,
        page: 1,
        limit: 50,
        sortBy: "createdAt",
        sortDir: "desc",
      })}
      renderFilters={({ search, setSearch }) => (
        <>
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className={isPartyMaster ? "md:col-span-12" : "md:col-span-8"}>
                <label className="text-xs font-medium text-muted-foreground">
                  Search
                </label>
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isPartyMaster ? "Code, Party Name, Email, City, State, Contact..." : "Code, Customer Name, Email, City, State, Contact..."}
                />
              </div>
              {!isPartyMaster ? <div className="md:col-span-4">
                <label className="text-xs font-medium text-muted-foreground">
                  Customer Type
                </label>
                <Select
                  value={selectedCustomerType || ALL_CUSTOMER_TYPES}
                  onValueChange={(value) =>
                    setSelectedCustomerType(
                      value && value !== ALL_CUSTOMER_TYPES ? value : "",
                    )
                  }
                >
                  <SelectTrigger className="w-full">
                    <span
                      className={
                        selectedCustomerTypeLabel ? "" : "text-muted-foreground"
                      }
                    >
                      {selectedCustomerTypeLabel ?? "All customer types"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL_CUSTOMER_TYPES}>All</SelectItem>
                    {customerTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.customerType}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div> : null}
            </div>
          </div>

          {customerTypesRes.error ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {customerTypesRes.error instanceof Error
                ? customerTypesRes.error.message
                : "Failed to load customer types"}
            </div>
          ) : null}
          {isPartyMaster && !customerTypesRes.isLoading && !customerTypesRes.error && !masterCustomerType ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              Add an exact “{isConsigneeMaster ? "Consignee" : "Shipper"}” customer type in Customer Types to use this master.
            </div>
          ) : null}
        </>
      )}
      columns={isConsigneeMaster ? [
        { header: "Consignee Code", getValue: (item: Customer) => item.code, valueClassName: "font-mono" },
        { header: "Consignee Name", getValue: (item: Customer) => item.customerName, valueClassName: "font-medium" },
        { header: "Contact Person", getValue: (item: Customer) => item.contactPerson },
        { header: "Contact NO", getValue: (item: Customer) => item.contactNo },
        { header: "Mobile NO", getValue: (item: Customer) => item.mobileNo || "" },
        { header: "Pan No", getValue: (item: Customer) => item.panNo || "" },
        { header: "Service Tax No", getValue: (item: Customer) => item.serviceTaxNo || "" },
        { header: "Address", getValue: (item: Customer) => item.address || "" },
        { header: "Address #1", getValue: (item: Customer) => item.address1 || "" },
        { header: "Address #2", getValue: (item: Customer) => item.address2 || "" },
        { header: "City", getValue: (item: Customer) => item.city },
        { header: "Pincode", getValue: (item: Customer) => item.pincode },
        { header: "State", getValue: (item: Customer) => item.state },
        { header: "Country", getValue: (item: Customer) => item.country },
        { header: "Email ID 1", getValue: (item: Customer) => item.emailId },
        { header: "Email ID 2", getValue: (item: Customer) => item.emailId2 || item.additionalEmailIds?.[0] || "" },
        { header: "State Code", getValue: (item: Customer) => item.stateCode || "" },
        { header: "GST No.", getValue: (item: Customer) => item.gstVatNo || "" },
        { header: "User ID", getValue: (item: Customer) => item.userId || "" },
        { header: "Password", getValue: (item: Customer) => item.passwordSet ? "********" : "" },
        { header: "Mail", getValue: (item: Customer) => item.mail === true || item.mail === "Y" ? "Y" : "N" },
      ] : isPartyMaster ? [
        { header: "Party Code", getValue: (item: Customer) => item.code, valueClassName: "font-mono" },
        { header: "Party Name", getValue: (item: Customer) => item.customerName, valueClassName: "font-medium" },
        { header: "Contact Person", getValue: (item: Customer) => item.contactPerson },
        { header: "Mobile No", getValue: (item: Customer) => item.mobileNo || item.contactNo || "" },
        { header: "PAN No", getValue: (item: Customer) => item.panNo || "" },
        { header: "Address", getValue: (item: Customer) => item.address || "" },
        { header: "Address #1", getValue: (item: Customer) => item.address1 || "" },
        { header: "Address #2", getValue: (item: Customer) => item.address2 || "" },
        { header: "City", getValue: (item: Customer) => item.city },
        { header: "Pincode", getValue: (item: Customer) => item.pincode },
        { header: "State", getValue: (item: Customer) => item.state },
        { header: "Country", getValue: (item: Customer) => item.country },
        { header: "Email ID 1", getValue: (item: Customer) => item.emailId },
        { header: "Email ID 2", getValue: (item: Customer) => item.emailId2 || item.additionalEmailIds?.[0] || "" },
        { header: "User ID", getValue: (item: Customer) => item.userId || "" },
        { header: "Password", getValue: (item: Customer) => item.passwordSet ? "••••••••" : "" },
        { header: "State Code", getValue: (item: Customer) => item.stateCode || "" },
        { header: "GST No.", getValue: (item: Customer) => item.gstVatNo || "" },
        { header: "Mail", getValue: (item: Customer) => (item.mail === true || item.mail === "Y" ? "Y" : "N") },
      ] : [
        {
          header: "Customer Type",
          getValue: (item: Customer) => item.customerType || "-",
        },
        {
          header: isPartyMaster ? `${partyLabel} Code` : "Code",
          getValue: (item) => item.code,
          valueClassName: "font-mono",
        },
        {
          header: isPartyMaster ? `${partyLabel} Name` : "Customer Name",
          getValue: (item) => item.customerName,
          valueClassName: "font-medium",
        },
        { header: "City", getValue: (item) => item.city },
        { header: "Pincode", getValue: (item) => item.pincode },
        { header: "State", getValue: (item) => item.state },
        { header: "Country", getValue: (item) => item.country },
        { header: "Contact Person", getValue: (item) => item.contactPerson },
        ...(isPartyMaster ? [{ header: "Mobile No", getValue: (item: Customer) => item.contactNo }] : [{ header: "Contact No", getValue: (item: Customer) => item.contactNo }]),
        {
          header: isPartyMaster ? "Email ID 1" : "Email",
          getValue: (item) => item.emailId,
          valueClassName: "max-w-[220px] truncate",
        },
        {
          header: isPartyMaster ? "Email ID 2" : "Additional Emails",
          getValue: (item) => item.additionalEmailIds?.join(", ") || "",
          valueClassName: "max-w-[240px] truncate",
        },
        { header: "State Code", getValue: (item) => item.stateCode || "" },
        { header: "GST No", getValue: (item) => item.gstVatNo || "" },
        { header: "Credit Days", getValue: (item) => item.creditDays },
        { header: "PAN No", getValue: (item) => item.panNo || "" },
        { header: "Mail", getValue: (item) => (item.mail === "Y" ? "Y" : "N") },
      ]}
      getIdValue={(item) => item.id}
      useList={
        useCustomers as (query: {
          search?: string;
          customerTypeId?: string;
          page: number;
          limit: number;
          sortBy: "createdAt";
          sortDir: "desc";
        }) => {
          data?: {
            items: Customer[];
            meta: {
              total: number;
              totalPages: number;
              hasNextPage: boolean;
              hasPrevPage: boolean;
            };
          };
          isLoading: boolean;
          error: unknown;
          refetch: () => Promise<unknown>;
        }
      }
      useDelete={useDeleteCustomer}
      renderDialog={({ open, onOpenChange, mode, value, onSuccess }) => (
        <CustomerDialog
          open={open}
          onOpenChange={onOpenChange}
          mode={mode}
          value={value}
          customerTypes={customerTypes}
          onSuccess={onSuccess}
          partyMaster={isPartyMaster}
          consigneeMaster={isConsigneeMaster}
          masterCustomerTypeId={masterCustomerType?.id}
        />
      )}
    />
  );
}
