import type { OpenAPIV3 } from "openapi-types";
import {
  authenticated,
  dataBody,
  errorRef,
  idParam,
  json,
  jsonBody,
  protectedErrors,
  ref,
} from "../schemas.js";

const tags = ["Recurring"];
const security = authenticated;

const notFound = json("No item with that ID for this user", ref("Error"), {
  status: "fail",
  message: "No recurring item found with that ID",
});

const itemBody = dataBody({ item: ref("Recurring") });

export const recurringPaths: OpenAPIV3.PathsObject = {
  "/recurring": {
    get: {
      operationId: "listRecurring",
      tags,
      security,
      summary: "List subscriptions or income sources",
      description:
        "Paged. The summary always covers every item of the kind, whatever the search, filter or page.",
      parameters: [
        {
          name: "kind",
          in: "query",
          schema: {
            type: "string",
            enum: ["subscription", "income"],
            default: "subscription",
          },
        },
        {
          name: "search",
          in: "query",
          description: "Case-insensitive match on the name.",
          schema: { type: "string" },
        },
        {
          name: "sort",
          in: "query",
          description:
            "latest = soonest due first, oldest = latest due first, aToZ/zToA by name, highest/lowest by value across currencies.",
          schema: {
            type: "string",
            enum: ["latest", "oldest", "aToZ", "zToA", "highest", "lowest"],
            default: "latest",
          },
        },
        {
          name: "filter",
          in: "query",
          description:
            "active = not paused, thisWeek = due within 7 days (overdue included), dueSoon = within 5 days, paid = marked paid this month.",
          schema: {
            type: "string",
            enum: ["all", "active", "thisWeek", "dueSoon", "paid", "paused"],
            default: "all",
          },
        },
        {
          name: "page",
          in: "query",
          schema: { type: "integer", minimum: 1, default: 1 },
        },
        {
          name: "limit",
          in: "query",
          schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
        },
      ],
      responses: {
        200: json(
          "A page of items and the totals",
          dataBody(
            {
              items: { type: "array", items: ref("Recurring") },
              summary: ref("RecurringSummary"),
              pagination: ref("Pagination"),
            },
            { results: { type: "integer" } },
          ),
        ),
        400: json("Invalid query parameter", ref("Error")),
        ...protectedErrors,
      },
    },
    post: {
      operationId: "createRecurring",
      tags,
      security,
      summary: "Add a subscription or income source",
      requestBody: jsonBody(
        {
          allOf: [ref("RecurringInput")],
          required: ["name", "amount", "cycle"],
        },
        {
          kind: "subscription",
          name: "Netflix",
          amount: 15.49,
          cycle: "monthly",
          nextDue: "2026-12-05",
          category: "Entertainment",
        },
      ),
      responses: {
        201: json("Created", itemBody),
        400: errorRef("ValidationError"),
        409: errorRef("Conflict"),
        ...protectedErrors,
      },
    },
  },

  "/recurring/{id}": {
    parameters: [idParam],
    patch: {
      operationId: "updateRecurring",
      tags,
      security,
      summary: "Edit, pause or resume",
      description:
        "Send only the fields that change. A new amount is added to the price history and applies from the next charge.",
      requestBody: jsonBody(ref("RecurringInput"), { amount: 17.99 }),
      responses: {
        200: json("Updated", itemBody),
        400: errorRef("ValidationError"),
        404: notFound,
        409: errorRef("Conflict"),
        ...protectedErrors,
      },
    },
    delete: {
      operationId: "deleteRecurring",
      tags,
      security,
      summary: "Delete",
      description: "Past payments stay in the transaction history.",
      responses: {
        204: { description: "Deleted" },
        400: errorRef("ValidationError"),
        404: notFound,
        ...protectedErrors,
      },
    },
  },

  "/recurring/{id}/pay": {
    parameters: [idParam],
    post: {
      operationId: "payRecurring",
      tags,
      security,
      summary: "Mark as paid (or received)",
      description:
        "Adds a transaction dated today for the current price (money out for a subscription, in for income) and moves nextDue on one cycle. Deleting that transaction undoes it.",
      responses: {
        200: json(
          "Paid",
          dataBody({
            item: ref("Recurring"),
            transaction: ref("Transaction"),
            balance: { type: "number" },
          }),
        ),
        400: json("Paused, or not enough balance", ref("Error"), {
          status: "fail",
          message: "Not enough balance to pay this bill",
        }),
        404: notFound,
        ...protectedErrors,
      },
    },
  },

  "/recurring/{id}/history": {
    parameters: [idParam],
    get: {
      operationId: "getRecurringHistory",
      tags,
      security,
      summary: "Price changes and the latest 24 payments",
      responses: {
        200: json(
          "History",
          dataBody({
            prices: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  amount: { type: "number" },
                  from: { type: "string", format: "date-time" },
                },
              },
            },
            payments: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  _id: ref("ObjectId"),
                  name: { type: "string" },
                  amount: { type: "number" },
                  currency: ref("Currency"),
                  date: { type: "string", format: "date-time" },
                },
              },
            },
          }),
        ),
        400: errorRef("ValidationError"),
        404: notFound,
        ...protectedErrors,
      },
    },
  },
};
