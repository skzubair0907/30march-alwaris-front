import { createResourceApi } from "@/modules/common/shared-crud/createResourceApi";
import { http } from "@/shared/api/http";
import type {
  SeaBooking,
  SeaBookingPayload,
  SeaBookingListQuery,
  SeaBookingListResult,
} from "@/modules/booking/types";

const bookingApi = createResourceApi<
  SeaBooking,
  SeaBookingListQuery,
  SeaBookingPayload
>("/bookings");

export const listBookings = async (query: SeaBookingListQuery) =>
  bookingApi.list(query) satisfies Promise<SeaBookingListResult>;
export async function getBooking(id: string) {
  const res = await http.get<{ data: SeaBooking }>(`/bookings/${id}`);
  return res.data.data;
}
export const createBooking = (payload: SeaBookingPayload) =>
  bookingApi.create(payload);
export const updateBooking = (
  id: string,
  payload: Partial<SeaBookingPayload>,
) => bookingApi.update(id, payload);
export const deleteBooking = (id: string) => bookingApi.remove(id);

export async function sendBookingMail(id: string) {
  const res = await http.post<{
    data: { status: "sent"; recipientCount: number };
  }>(`/bookings/${id}/send-mail`);
  return res.data.data;
}

export async function getNextBookingReference() {
  const res = await http.get<{ data: { generatedReference: string } }>(
    "/bookings/next-reference",
  );
  return res.data.data.generatedReference;
}

export async function getNextBookingJobNo() {
  const res = await http.get<{ data: { jobNo: number } }>(
    "/bookings/next-job-no",
  );
  return res.data.data.jobNo;
}

export async function getNextBookingDoNo() {
  const res = await http.get<{ data: { doNo: string } }>("/bookings/next-do-no");
  return res.data.data.doNo;
}
