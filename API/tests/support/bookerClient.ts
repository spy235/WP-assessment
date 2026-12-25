import { APIRequestContext, APIResponse, expect } from "@playwright/test";
import { BookingPayload } from "../data/bookingFactory";

type CreatedBookingResponse = {
  bookingid: number;
  booking: BookingPayload;
};

export class BookerClient {
  constructor(private readonly request: APIRequestContext) {}

  async createBooking(payload: BookingPayload): Promise<CreatedBookingResponse> {
    const response = await this.request.post("/booking", {
      data: payload
    });

    expect(response.status(), "Create booking should return 200").toBe(200);
    const body = (await response.json()) as CreatedBookingResponse;

    expect(typeof body.bookingid).toBe("number");
    expect(body.booking).toMatchObject(payload);
    return body;
  }

  async getBooking(bookingId: number): Promise<{ response: APIResponse; body: BookingPayload }> {
    const response = await this.request.get(`/booking/${bookingId}`);
    const body = (await response.json()) as BookingPayload;
    return { response, body };
  }

  async createAuthToken(username: string, password: string): Promise<string> {
    const response = await this.request.post("/auth", {
      data: { username, password }
    });

    expect(response.status(), "Auth call should return 200").toBe(200);
    const body = (await response.json()) as { token?: string; reason?: string };
    expect(body.token, "Auth token should be present for valid credentials").toBeTruthy();
    return body.token as string;
  }

  async updateBooking(bookingId: number, payload: BookingPayload, token: string): Promise<BookingPayload> {
    const response = await this.request.put(`/booking/${bookingId}`, {
      data: payload,
      headers: {
        Cookie: `token=${token}`
      }
    });

    expect(response.status(), "Update booking should return 200").toBe(200);
    const body = (await response.json()) as BookingPayload;
    expect(body).toMatchObject(payload);
    return body;
  }

  async deleteBooking(bookingId: number, token: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${bookingId}`, {
      headers: {
        Cookie: `token=${token}`
      }
    });
  }
}
