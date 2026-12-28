import { expect, test } from "@playwright/test";
import { buildBookingPayload, BookingPayload, crudBookingCount } from "../data/bookingFactory";
import { BookerClient } from "../support/bookerClient";

test.describe("Restful Booker CRUD flow", () => {
  test("should create, retrieve, update and delete bookings", async ({ request }) => {
    const client = new BookerClient(request);
    const createdBookingIds: number[] = [];
    const createdPayloads: BookingPayload[] = [];

    await test.step("Create multiple bookings using dynamic test data", async () => {
      expect(crudBookingCount, "Update and delete require two distinct bookings").toBeGreaterThanOrEqual(2);
      for (let i = 0; i < crudBookingCount; i += 1) {
        const payload = buildBookingPayload();
        const created = await client.createBooking(payload);
        createdBookingIds.push(created.bookingid);
        createdPayloads.push(payload);
      }

      expect(createdBookingIds).toHaveLength(crudBookingCount);
    });

    await test.step("Retrieve and validate booking details", async () => {
      for (let i = 0; i < createdBookingIds.length; i += 1) {
        const bookingId = createdBookingIds[i];
        const expectedPayload = createdPayloads[i];
        const { response, body } = await client.getBooking(bookingId);

        expect(response.status()).toBe(200);
        expect(body).toMatchObject(expectedPayload);
      }
    });

    const token = await test.step("Generate token for authorized operations", async () => {
      return client.createAuthToken("admin", "password123");
    });

    await test.step("Update one booking and verify changes", async () => {
      const bookingToUpdate = createdBookingIds[0];
      const updatedPayload = buildBookingPayload();
      updatedPayload.additionalneeds = "Late Checkout";
      updatedPayload.depositpaid = !createdPayloads[0].depositpaid;

      await client.updateBooking(bookingToUpdate, updatedPayload, token);
      const { response, body } = await client.getBooking(bookingToUpdate);

      expect(response.status()).toBe(200);
      expect(body).toMatchObject(updatedPayload);
    });

    await test.step("Delete another booking and validate deletion", async () => {
      const bookingToDelete = createdBookingIds[1];
      const deleteResponse = await client.deleteBooking(bookingToDelete, token);

      expect([201, 200]).toContain(deleteResponse.status());

      const fetchDeletedBooking = await request.get(`/booking/${bookingToDelete}`);
      expect(fetchDeletedBooking.status()).toBe(404);
    });
  });
});
