export const crudBookingCount = 3;

export type BookingPayload = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;
    checkout: string;
  };
  additionalneeds: string;
};

const randomSuffix = (): string => `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

const addDays = (base: Date, days: number): string => {
  const date = new Date(base);
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
};

export const buildBookingPayload = (): BookingPayload => {
  const suffix = randomSuffix();
  const today = new Date();

  return {
    firstname: `Auto-${suffix}`,
    lastname: "Tester",
    totalprice: Math.floor(Math.random() * 500) + 100,
    depositpaid: Math.random() > 0.5,
    bookingdates: {
      checkin: addDays(today, 7),
      checkout: addDays(today, 10)
    },
    additionalneeds: "Breakfast"
  };
};
