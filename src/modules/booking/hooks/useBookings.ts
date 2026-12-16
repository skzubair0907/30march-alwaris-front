import { useMutation, useQuery } from "@tanstack/react-query";
import { createResourceHooks } from "@/modules/common/shared-crud/createResourceHooks";
import {
  listBookings,
  getBooking,
  createBooking,
  updateBooking,
  deleteBooking,
  getNextBookingReference,
  getNextBookingJobNo,
  getNextBookingDoNo,
  sendBookingMail,
} from "@/modules/booking/api/bookingApi";
import type {
  SeaBookingPayload,
  SeaBookingListQuery,
  SeaBookingListResult,
} from "@/modules/booking/types";

const bookingCrud = createResourceHooks<
  SeaBookingListQuery,
  SeaBookingPayload,
  SeaBookingListResult
>("bookings", {
  list: listBookings,
  create: createBooking,
  update: updateBooking,
  remove: deleteBooking,
});

export const useBookings = bookingCrud.useList;
export function useBooking(id: string | null) {
  return useQuery({
    queryKey: ["bookings", "detail", id],
    queryFn: () => getBooking(id!),
    enabled: Boolean(id),
  });
}
export const useCreateBooking = bookingCrud.useCreate;
export const useUpdateBooking = bookingCrud.useUpdate;
export const useDeleteBooking = bookingCrud.useDelete;

export function useSendBookingMail() {
  return useMutation({ mutationFn: sendBookingMail });
}

export function useGenerateBookingReference() {
  return useMutation({ mutationFn: getNextBookingReference });
}

export function useGenerateBookingJobNo() {
  return useMutation({ mutationFn: getNextBookingJobNo });
}

export function useGenerateBookingDoNo() {
  return useMutation({ mutationFn: getNextBookingDoNo });
}
