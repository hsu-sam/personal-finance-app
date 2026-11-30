import type { OpenAPIV3 } from "openapi-types";
import {
  authenticated,
  dataBody,
  json,
  protectedErrors,
  ref,
} from "../schemas.js";
import { searchParam, sortParam } from "./transactions.js";

export const recurringBillPaths: OpenAPIV3.PathsObject = {
  "/recurring-bills": {
    get: {
      operationId: "listRecurringBills",
      tags: ["Recurring Bills"],
      security: authenticated,
      summary: "List recurring bills",
      description:
        "One bill per vendor, from its latest recurring transaction. Paid/due-soon status is relative to the user's latest transaction date. The summary always covers every bill, whatever the search.",
      parameters: [
        searchParam,
        sortParam(
          "latest = earliest due day in the month first, oldest = latest due day first, aToZ/zToA by name, highest/lowest by amount.",
        ),
      ],
      responses: {
        200: json(
          "Bills and their totals",
          dataBody(
            {
              bills: { type: "array", items: ref("RecurringBill") },
              summary: ref("RecurringBillsSummary"),
            },
            { results: { type: "integer" } },
          ),
        ),
        400: json("Invalid query parameter", ref("Error")),
        ...protectedErrors,
      },
    },
  },
};
