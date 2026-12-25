import { expect, test } from "@playwright/test";
import { buildBookingPayload } from "../data/bookingFactory";
import { BookerClient } from "../support/bookerClient";

test.describe("Restful Booker negative scenarios", () => {
  test("should reject update when authorization is missing", async ({ request }) => {
    const client = new BookerClient(request);
    const created = await client.createBooking(buildBookingPayload());

    const updateResponse = await request.put(`/booking/${created.bookingid}`, {
      data: buildBookingPayload()
    });

    expect(updateResponse.status()).toBe(403);
  });

  test("should reject delete when token is invalid", async ({ request }) => {
    const client = new BookerClient(request);
    const created = await client.createBooking(buildBookingPayload());

    const deleteResponse = await request.delete(`/booking/${created.bookingid}`, {
      headers: {
        Cookie: "token=invalid-token"
      }
    });

    expect(deleteResponse.status()).toBe(403);
  });

  test("should return bad credentials message for invalid auth", async ({ request }) => {
    const response = await request.post("/auth", {
      data: {
        username: "admin",
        password: "wrong-password"
      }
    });

    expect(response.status()).toBe(200);
    const body = (await response.json()) as { reason?: string; token?: string };
    expect(body.token).toBeFalsy();
    expect(body.reason).toBe("Bad credentials");
  });

  test("should return 404 for invalid booking id format", async ({ request }) => {
    const response = await request.get("/booking/not-a-number");
    expect(response.status()).toBe(404);
  });
});
