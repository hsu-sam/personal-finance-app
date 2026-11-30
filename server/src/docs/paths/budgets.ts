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

const tags = ["Budgets"];
const security = authenticated;

const notFound = json("No budget with that ID for this user", ref("Error"), {
  status: "fail",
  message: "No budget found with that ID",
});

const budgetResponse = (description: string) =>
  json(
    `${description}. Includes spent, remaining and latest spending.`,
    dataBody({ budget: ref("Budget") }),
  );

export const budgetPaths: OpenAPIV3.PathsObject = {
  "/budgets": {
    get: {
      operationId: "listBudgets",
      tags,
      security,
      summary: "List budgets with spending",
      description:
        "Spending is calculated on every request, for the month of the user's latest transaction. Ordered by creation.",
      responses: {
        200: json(
          "Budgets and the totals for the donut chart",
          dataBody(
            {
              budgets: { type: "array", items: ref("Budget") },
              summary: ref("BudgetsSummary"),
            },
            { results: { type: "integer" } },
          ),
        ),
        ...protectedErrors,
      },
    },
    post: {
      operationId: "createBudget",
      tags,
      security,
      summary: "Create a budget",
      description: "One budget per category, and each theme once per user.",
      requestBody: jsonBody(
        {
          allOf: [ref("BudgetInput")],
          required: ["category", "maximum", "theme"],
        },
        { category: "Entertainment", maximum: 50, theme: "#277C78" },
      ),
      responses: {
        201: budgetResponse("Created"),
        400: errorRef("ValidationError"),
        409: errorRef("Conflict"),
        ...protectedErrors,
      },
    },
  },

  "/budgets/{id}": {
    parameters: [idParam],
    patch: {
      operationId: "updateBudget",
      tags,
      security,
      summary: "Edit a budget",
      description:
        "Category, maximum and theme can all change; spending is recalculated for the new category.",
      requestBody: jsonBody(ref("BudgetInput"), { maximum: 75 }),
      responses: {
        200: budgetResponse("Updated"),
        400: errorRef("ValidationError"),
        404: notFound,
        409: errorRef("Conflict"),
        ...protectedErrors,
      },
    },
    delete: {
      operationId: "deleteBudget",
      tags,
      security,
      summary: "Delete a budget",
      responses: {
        204: { description: "Deleted" },
        400: errorRef("ValidationError"),
        404: notFound,
        ...protectedErrors,
      },
    },
  },
};
