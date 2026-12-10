import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { ResourceDialog } from "@/modules/common/shared-crud/ResourceDialog";
import { ResourceFormFields } from "@/modules/common/shared-crud/ResourceFormFields";
import type { Customer, CustomerType } from "@/modules/masters/customer/types";
import {
  customerSchema,
  parseAdditionalEmails,
  type CustomerSchema,
} from "@/modules/masters/customer/validations/customer.validation";
import {
  useCreateCustomer,
  useUpdateCustomer,
} from "@/modules/masters/customer/hooks";
import {
  CUSTOMER_CONTACT_FIELDS,
  CUSTOMER_FINANCIAL_FIELDS,
  CUSTOMER_LOCATION_FIELDS,
  CUSTOMER_MAIN_FIELDS,
} from "@/modules/masters/customer/constants/customerDialog.fields";

interface CustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  customerTypes: CustomerType[];
  value?: Customer | null;
  onSuccess?: () => void;
  partyMaster?: boolean;
  consigneeMaster?: boolean;
}

export function CustomerDialog({
  open,
  onOpenChange,
  mode,
  customerTypes,
  value,
  onSuccess,
  partyMaster = false,
  consigneeMaster = false,
}: CustomerDialogProps) {
  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const defaults = useMemo<CustomerSchema>(
    () => ({
      customerTypeId: "",
      mail: false,
      customerName: "",
      address: "",
      address1: "",
      address2: "",
      city: "",
      country: "",
      state: "",
      pincode: "",
      contactPerson: "",
      contactNo: "",
      mobileNo: "",
      serviceTaxNo: "",
      emailId2: "",
      userId: "",
      password: "",
      emailId: "",
      additionalEmailIds: "",
      gstVatNo: "",
      creditDays: 0,
      stateCode: "",
      panNo: "",
    }),
    [],
  );

  const formValues = useMemo<CustomerSchema>(
    () =>
      mode === "edit" && value
        ? {
            customerTypeId: value.customerTypeId,
            mail: value.mail === true || value.mail === "Y",
            customerName: value.customerName,
            address: value.address,
            address1: value.address1 || "",
            address2: value.address2 || "",
            city: value.city,
            country: value.country,
            state: value.state,
            pincode: value.pincode,
            contactPerson: value.contactPerson,
            contactNo: value.contactNo,
            mobileNo: value.mobileNo || "",
            serviceTaxNo: value.serviceTaxNo || "",
            emailId2: value.emailId2 || value.additionalEmailIds?.[0] || "",
            userId: value.userId || "",
            password: "",
            emailId: value.emailId,
            additionalEmailIds: value.additionalEmailIds.join(", "),
            gstVatNo: value.gstVatNo,
            creditDays: value.creditDays,
            stateCode: value.stateCode,
            panNo: value.panNo,
          }
        : defaults,
    [mode, value, defaults],
  );

  const form = useForm<CustomerSchema>({
    resolver: zodResolver(customerSchema) as any,
    defaultValues: defaults,
    values: open ? formValues : defaults,
    mode: "onChange",
  });

  const customerTypeId = useWatch({
    control: form.control,
    name: "customerTypeId",
  });
  const mail = useWatch({ control: form.control, name: "mail" });

  const selectedCustomerType = useMemo(
    () => customerTypes.find((t) => t.id === customerTypeId),
    [customerTypes, customerTypeId],
  );

  async function onSubmit(values: CustomerSchema) {
    const payload = {
      ...(values.customerTypeId ? { customerTypeId: values.customerTypeId } : {}),
      mail: values.mail === true,
      customerName: values.customerName,
      address: values.address,
      address1: values.address1 || "",
      address2: values.address2 || "",
      city: values.city,
      country: values.country,
      state: values.state,
      pincode: values.pincode,
      contactPerson: values.contactPerson,
      contactNo: values.contactNo,
      mobileNo: values.mobileNo || "",
      serviceTaxNo: values.serviceTaxNo || "",
      emailId2: values.emailId2 || "",
      ...(consigneeMaster ? { mail: values.mail === true } : {}),
      userId: values.userId || "",
      ...(values.password ? { password: values.password } : {}),
      emailId: values.emailId,
      additionalEmailIds: parseAdditionalEmails(
        values.additionalEmailIds || "",
      ),
      gstVatNo: values.gstVatNo || "",
      creditDays: values.creditDays,
      stateCode: values.stateCode || "",
      panNo: values.panNo || "",
    };

    if (mode === "create") {
      await createMutation.mutateAsync(payload);
    } else if (value?.id) {
      await updateMutation.mutateAsync({ id: value.id, payload });
    }
  }

  return (
    <ResourceDialog<Customer, CustomerSchema, never>
      open={open}
      onOpenChange={onOpenChange}
      mode={mode}
      value={value}
      onSuccess={onSuccess}
      createTitle={consigneeMaster ? "Add New Consignee Details" : partyMaster ? "Add New Shipper Details" : "Add New Customer Details"}
      editTitle={consigneeMaster ? "Edit Consignee Details" : partyMaster ? "Edit Shipper Details" : "Edit Customer Details"}
      dialogContentClassName={consigneeMaster ? "max-h-[92vh] w-[calc(100vw-2rem)] sm:w-[min(1000px,calc(100vw-2rem))] sm:max-w-[1000px] overflow-y-auto" : "max-h-[92vh] w-[calc(100vw-2rem)] sm:w-[800px] sm:max-w-[800px] overflow-y-auto"}
      customSubmit={async () => {
        await form.handleSubmit(onSubmit)();
      }}
      customIsPending={isPending}
      customDisableSubmit={isPending || !form.formState.isValid || (!partyMaster && !customerTypeId)}
      submitLabelCreate={consigneeMaster ? "Create Consignee" : partyMaster ? "Create Shipper" : "Create Customer"}
      submitLabelEdit="Save Changes"
      renderBody={() => consigneeMaster ? (
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 py-4 sm:grid-cols-2 xl:grid-cols-4">
          <Field label="Consignee Code">
            <Input value={mode === "edit" ? String(value?.code ?? "") : "System Generated"} disabled />
          </Field>
          <Field label="Consignee Name" className="sm:col-span-1 xl:col-span-2" error={form.formState.errors.customerName?.message}>
            <Input {...form.register("customerName")} placeholder="Enter Consignee Name" />
          </Field>
          <Field label="Mail">
            <div className="flex h-9 items-center">
              <Checkbox checked={mail === true} onCheckedChange={(checked) => form.setValue("mail", checked === true, { shouldDirty: true, shouldValidate: true })} />
            </div>
          </Field>

          <Field label="Contact Person" error={form.formState.errors.contactPerson?.message}><Input {...form.register("contactPerson")} placeholder="Enter Contact Person" /></Field>
          <Field label="Contact No"><Input {...form.register("contactNo")} placeholder="Enter Contact No" /></Field>
          <Field label="Mobile No"><Input {...form.register("mobileNo")} placeholder="Enter Mobile No" /></Field>
          <Field label="Pan No."><Input {...form.register("panNo")} placeholder="Enter Pan No." /></Field>

          <Field label="Address" className="sm:col-span-2 xl:col-span-2" error={form.formState.errors.address?.message}>
            <textarea {...form.register("address")} rows={3} placeholder="Enter Address" className="flex min-h-24 w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring" />
          </Field>
          <Field label="Address #1"><Input {...form.register("address1")} placeholder="Enter Address #1" /></Field>
          <Field label="Address #2"><Input {...form.register("address2")} placeholder="Enter Address #2" /></Field>

          <Field label="City" error={form.formState.errors.city?.message}><Input {...form.register("city")} placeholder="Enter City" /></Field>
          <Field label="Pincode" error={form.formState.errors.pincode?.message}><Input {...form.register("pincode")} placeholder="Enter Pincode" /></Field>
          <Field label="State" error={form.formState.errors.state?.message}><Input {...form.register("state")} placeholder="Enter State" /></Field>
          <Field label="Country" error={form.formState.errors.country?.message}><Input {...form.register("country")} placeholder="Enter Country" /></Field>

          <Field label="Email ID 1" error={form.formState.errors.emailId?.message}><Input type="email" {...form.register("emailId")} placeholder="Enter Email ID 1" /></Field>
          <Field label="Email ID 2" error={form.formState.errors.emailId2?.message}><Input type="email" {...form.register("emailId2")} placeholder="Enter Email ID 2" /></Field>
          <Field label="State Code"><Input {...form.register("stateCode")} placeholder="Enter State Code" /></Field>
          <Field label="GST No."><Input {...form.register("gstVatNo")} placeholder="Enter GST No." /></Field>

          <Field label="Service Tax No"><Input {...form.register("serviceTaxNo")} placeholder="Enter Service Tax No" /></Field>
          <Field label="User ID"><Input {...form.register("userId")} placeholder="Enter User ID" /></Field>
          <Field label="Password"><Input type="password" autoComplete="new-password" {...form.register("password")} placeholder={mode === "edit" ? "Leave blank to keep current password" : "Enter Password"} /></Field>
          <Field label="Credit Days"><Input type="number" min={0} {...form.register("creditDays", { valueAsNumber: true })} /></Field>
        </div>
      ) : partyMaster ? (
        <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Party Code"><Input value={mode === "edit" ? String(value?.code ?? "") : "System Generated"} disabled /></Field>
          <Field label="Party Name" error={form.formState.errors.customerName?.message}><Input {...form.register("customerName")} placeholder="Enter Party Name" /></Field>
          <Field label="Contact Person" error={form.formState.errors.contactPerson?.message}><Input {...form.register("contactPerson")} placeholder="Enter Contact Person" /></Field>
          <Field label="Mobile No"><Input {...form.register("mobileNo")} placeholder="Enter Mobile No" /></Field>
          <Field label="PAN No"><Input {...form.register("panNo")} placeholder="Enter PAN No" /></Field>
          <Field label="City" error={form.formState.errors.city?.message}><Input {...form.register("city")} placeholder="Enter City" /></Field>
          <Field label="Address" className="sm:col-span-2 lg:col-span-3" error={form.formState.errors.address?.message}><Input {...form.register("address")} placeholder="Enter Address" /></Field>
          <Field label="Address #1"><Input {...form.register("address1")} placeholder="Enter Address #1" /></Field>
          <Field label="Address #2"><Input {...form.register("address2")} placeholder="Enter Address #2" /></Field>
          <Field label="Pincode" error={form.formState.errors.pincode?.message}><Input {...form.register("pincode")} placeholder="Enter Pincode" /></Field>
          <Field label="State" error={form.formState.errors.state?.message}><Input {...form.register("state")} placeholder="Enter State" /></Field>
          <Field label="Country" error={form.formState.errors.country?.message}><Input {...form.register("country")} placeholder="Enter Country" /></Field>
          <Field label="Email ID 1" error={form.formState.errors.emailId?.message}><Input type="email" {...form.register("emailId")} placeholder="Enter Email ID 1" /></Field>
          <Field label="Email ID 2" error={form.formState.errors.emailId2?.message}><Input type="email" {...form.register("emailId2")} placeholder="Enter Email ID 2" /></Field>
          <Field label="User ID"><Input {...form.register("userId")} placeholder="Enter User ID" /></Field>
          <Field label="Password"><Input type="password" autoComplete="new-password" {...form.register("password")} placeholder={mode === "edit" ? "Leave blank to keep current password" : "Enter Password"} /></Field>
          <Field label="State Code"><Input {...form.register("stateCode")} placeholder="Enter State Code" /></Field>
          <Field label="GST No."><Input {...form.register("gstVatNo")} placeholder="Enter GST No." /></Field>
          <Field label="Mail">
            <div className="flex h-9 items-center">
              <Checkbox checked={mail === true} onCheckedChange={(checked) => form.setValue("mail", checked === true, { shouldDirty: true, shouldValidate: true })} />
            </div>
          </Field>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 py-4 md:grid-cols-12">
          {!partyMaster && <Field
            label="Customer Type"
            className="md:col-span-3"
            error={form.formState.errors.customerTypeId?.message}
          >
            <Select
              value={customerTypeId || undefined}
              onValueChange={(v) =>
                form.setValue("customerTypeId", v || "", {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger className="w-full">
                <span
                  className={
                    selectedCustomerType ? "" : "text-muted-foreground"
                  }
                >
                  {selectedCustomerType?.customerType ?? "Select customer type"}
                </span>
              </SelectTrigger>
              <SelectContent>
                {customerTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.customerType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>}

          <Field label="Code" className="md:col-span-2">
            <Input
              value={mode === "edit" ? String(value?.code ?? "") : ""}
              placeholder="Enter Customer"
              disabled
            />
          </Field>

          <Field
            label="Mail"
            className="md:col-span-1"
            error={form.formState.errors.mail?.message}
          >
            <div className="flex h-8 items-center">
              <Checkbox
                checked={mail === true}
                onCheckedChange={(checked) =>
                  form.setValue("mail", checked === true, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              />
            </div>
          </Field>

          <ResourceFormFields form={form} fields={CUSTOMER_MAIN_FIELDS.map((field) => field.name === "customerName" && partyMaster ? { ...field, label: consigneeMaster ? "Consignee Name" : "Party Name", placeholder: `Enter ${consigneeMaster ? "Consignee" : "Party"} Name` } : field)} />

          <div className="grid grid-cols-1 gap-4 md:col-span-5 md:grid-cols-2">
            {consigneeMaster && <>
              <Field label="Address #1"><Input {...form.register("address1")} placeholder="Enter Address #1" /></Field>
              <Field label="Address #2"><Input {...form.register("address2")} placeholder="Enter Address #2" /></Field>
            </>}
            <ResourceFormFields form={form} fields={CUSTOMER_LOCATION_FIELDS} />
          </div>

          <ResourceFormFields form={form} fields={CUSTOMER_CONTACT_FIELDS.filter((field) => !(consigneeMaster && field.name === "additionalEmailIds")).map((field) => field.name === "contactNo" && partyMaster && !consigneeMaster ? { ...field, label: "Mobile No", placeholder: "Enter Mobile No" } : field)} />
          {consigneeMaster && <Field label="Mobile No"><Input {...form.register("mobileNo")} placeholder="Enter Mobile No" /></Field>}

          <div className="grid grid-cols-1 gap-4 md:col-span-5 md:grid-cols-2">
            <ResourceFormFields
              form={form}
              fields={CUSTOMER_FINANCIAL_FIELDS}
            />
          </div>
          {consigneeMaster && <Field label="Service Tax No"><Input {...form.register("serviceTaxNo")} placeholder="Enter Service Tax No" /></Field>}
          {consigneeMaster && <>
            <Field label="Email ID 2" error={form.formState.errors.emailId2?.message}><Input type="email" {...form.register("emailId2")} placeholder="Enter Email ID 2" /></Field>
            <Field label="User ID"><Input {...form.register("userId")} placeholder="Enter User ID" /></Field>
            <Field label="Password"><Input type="password" autoComplete="new-password" {...form.register("password")} placeholder={mode === "edit" ? "Leave blank to keep current password" : "Enter Password"} /></Field>
          </>}
        </div>
      )}
    />
  );
}

function Field({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {error ? <div className="mt-1 text-xs text-red-600">{error}</div> : null}
    </div>
  );
}
