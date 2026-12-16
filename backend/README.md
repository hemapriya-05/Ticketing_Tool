# Ticketing Tool REST API (Task 4)

A simple REST API built with Node.js and Express.js.

## Setup

Open a terminal inside the `backend` folder and run:

```bash
npm install
npm start
```

The API runs at `http://localhost:5000`.

## Endpoints

| Method | Endpoint | Purpose | Success status |
|---|---|---|---|
| POST | `/api/tickets` | Create a ticket | 201 |
| GET | `/api/tickets` | Get all tickets | 200 |
| GET | `/api/tickets/:id` | Get one ticket | 200 |
| PUT | `/api/tickets/:id` | Replace/update a ticket | 200 |
| DELETE | `/api/tickets/:id` | Delete a ticket | 200 |

Unknown ticket IDs return `404`. Invalid request data returns `400`.

## Ticket JSON

```json
{
  "title": "Unable to login",
  "description": "Login issue",
  "priority": "HIGH",
  "status": "OPEN",
  "category": "TECHNICAL"
}
```

Allowed values:
- `priority`: `LOW`, `MEDIUM`, `HIGH`
- `status`: `OPEN`, `IN_PROGRESS`, `RESOLVED`
- `category`: `TECHNICAL`, `BILLING`, `GENERAL`

For `PUT`, send all five fields.

## Test

Use Postman, Thunder Client, or another API client. First send a `GET` request to:

`http://localhost:5000/api/tickets`

Copy the returned ticket `id` to test the single-ticket, update, and delete endpoints.

## Note

This starter uses in-memory storage for easy learning and testing. Tickets are reset when the server restarts. A database can be added later if required.
