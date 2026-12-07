import type { OpenAPIV3 } from "openapi-types";
import { TRANSACTION_SORTS } from "../../services/transactionService.js";
import {
  authenticated,
  dataBody,
  json,
  protectedErrors,
  ref,
} from "../schemas.js";

const tags = ["Transactions"];
const security = authenticated;

export const sortParam = (description: string): OpenAPIV3.ParameterObject => ({
  name: "sort",
  in: "query",
  description,
  schema: { type: "string", enum: [...TRANSACTION_SORTS], default: "latest" },
});

export const searchParam: OpenAPIV3.ParameterObject = {
  name: "search",
  in: "query",
  description: "Case-insensitive match on the name.",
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
          "latest/oldest by date, aToZ/zToA by name, highest/lowest by signed amount (income sorts above expenses).",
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
  },

  "/transactions/summary": {
    get: {
      operationId: "getTransactionSummary",
      tags,
      security,
      summary: "Balance, income and expenses",
      description: "Current balance and all-time totals for the Overview page.",
      responses: {
        200: json("Totals", dataBody({ summary: ref("TransactionSummary") })),
        ...protectedErrors,
      },
    },
  },
};
