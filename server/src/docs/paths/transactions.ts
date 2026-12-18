import type { OpenAPIV3 } from "openapi-types";
import { TRANSACTION_SORTS } from "../../services/transactionService.js";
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

const tags = ["Transactions"];
const security = authenticated;

const notFound = json(
  "No transaction with that ID for this user",
  ref("Error"),
  {
    status: "fail",
    message: "No transaction found with that ID",
  },
);

const transactionBody = dataBody({ transaction: ref("Transaction") });

export const sortParam = (description: string): OpenAPIV3.ParameterObject => ({
  name: "sort",
  in: "query",
  description,
  schema: { type: "string", enum: [...TRANSACTION_SORTS], default: "latest" },
});

export const searchParam: OpenAPIV3.ParameterObject = {
  name: "search",
  in: "query",
  description:
    "Case-insensitive match on the name. A number such as 55.5 also matches that amount, in or out.",
  schema: { type: "string" },
};

export const transactionPaths: OpenAPIV3.PathsObject = {
  "/transactions": {
    get: {
      operationId: "listTransactions",
      tags,
      security,
      summary: "List transactions",
      description:
        "Paginated, searchable, sortable and filterable. Each parameter may be sent once; a repeated parameter returns 400.",
      parameters: [
        searchParam,
        sortParam(
          "latest/oldest by date, aToZ/zToA by name, highest/lowest by signed value across currencies (income sorts above expenses).",
        ),
        {
          name: "category",
          in: "query",
          description: "Leave out for all transactions.",
          schema: ref("Category"),
        },
        {
          name: "page",
          in: "query",
          schema: { type: "integer", minimum: 1, default: 1 },
        },
        {
          name: "limit",
          in: "query",
          description: "Values above 50 are capped at 50.",
          schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
        },
      ],
      responses: {
        200: json(
          "A page of transactions",
          dataBody(
            {
              transactions: { type: "array", items: ref("Transaction") },
              pagination: ref("Pagination"),
            },
            { results: { type: "integer" } },
          ),
        ),
        400: json("Invalid query parameter", ref("Error"), {
          status: "fail",
          message:
            "sort must be one of: latest, oldest, aToZ, zToA, highest, lowest",
        }),
        ...protectedErrors,
      },
    },
    post: {
      operationId: "createTransaction",
      tags,
      security,
      summary: "Add a transaction",
      description:
        "Money in or out, entered by hand. The balance is calculated from transactions, so it changes straight away.",
      requestBody: jsonBody(
        { allOf: [ref("TransactionInput")], required: ["name", "amount"] },
        {
          name: "Savory Bites Bistro",
          amount: -55.5,
          category: "Dining Out",
          date: "2026-12-07",
        },
      ),
      responses: {
        201: json("Created", transactionBody),
        400: errorRef("ValidationError"),
        ...protectedErrors,
      },
    },
  },

  "/transactions/{id}": {
    parameters: [idParam],
    patch: {
      operationId: "updateTransaction",
      tags,
      security,
      summary: "Edit a transaction",
      description: "Send only the fields that change.",
      requestBody: jsonBody(ref("TransactionInput"), { amount: -80 }),
      responses: {
        200: json("Updated", transactionBody),
        400: errorRef("ValidationError"),
        404: notFound,
        ...protectedErrors,
      },
    },
    delete: {
      operationId: "deleteTransaction",
      tags,
      security,
      summary: "Delete a transaction",
      responses: {
        204: { description: "Deleted" },
        400: errorRef("ValidationError"),
        404: notFound,
        ...protectedErrors,
      },
    },
  },

  "/transactions/summary": {
    get: {
      operationId: "getTransactionSummary",
      tags,
      security,
      summary: "Balance, income and expenses",
      description:
        "The calculated balance, this month's income and expenses, and the newest transactions, for the Overview page.",
      responses: {
        200: json("Totals", dataBody({ summary: ref("TransactionSummary") })),
        ...protectedErrors,
      },
    },
  },
};
