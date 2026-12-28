# Restful Booker API Test Framework

This project uses Playwright's API testing capabilities to validate Restful Booker CRUD and negative scenarios.

## Stack

- Playwright Test (`@playwright/test`)
- TypeScript
- HTML + list reporting

## Project structure

```
tests/
  api/
    booking-crud.spec.ts
    booking-negative.spec.ts
  data/
    bookingFactory.ts
  support/
    bookerClient.ts
playwright.config.ts
```

## Scenarios covered

1. Create multiple bookings with dynamic data. Set `crudBookingCount` in [bookingFactory.ts](./tests/data/bookingFactory.ts) to change how many bookings are created (minimum 2).
2. Retrieve and validate booking details.
3. Update one booking and verify changes.
4. Delete another booking and validate deletion.
5. Negative scenarios:
   - Update without auth token.
   - Delete with invalid token.
   - Invalid auth credentials.
   - Malformed booking payload.

## Run

```bash
npm install
npm test
```

## Reporting

Run tests to generate the Playwright HTML report in `playwright-report/`.

Open report:

```bash
npm run test:report
```

## Run in Postman

Select **Import** and choose [Restful-Booker.postman_collection.json](./Restful-Booker.postman_collection.json).
Open **Restful Booker API** and select **Run collection**. Run all requests in their listed order with no environment selected.
The collection uses the public demo API by default, saves its booking ID and auth token automatically, and deletes the test booking at the end.
