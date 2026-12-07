import { readFileSync } from "node:fs";
import type { OpenAPIV3 } from "openapi-types";
import { budgetPaths } from "./paths/budgets.js";
import { potPaths } from "./paths/pots.js";
import { recurringPaths } from "./paths/recurring.js";
import { transactionPaths } from "./paths/transactions.js";
import { userPaths } from "./paths/users.js";
import { responses, schemas } from "./schemas.js";

// package.json sits two levels up from both src/docs and dist/docs.
const { version } = JSON.parse(
  readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
) as { version: string };

export const openapiDocument: OpenAPIV3.Document = {
  openapi: "3.0.3",
  info: {
    title: "Personal Finance API",
    version,
    description: [
      "Backend for the personal finance app: auth, pots, budgets, transactions, subscriptions and income.",
      "",
      "**Authentication:** log in (or verify your email) to get a JWT. It is returned in the body and set as an httpOnly `jwt` cookie. Protected endpoints accept either the cookie or `Authorization: Bearer <token>`. In this page, click **Authorize** and paste the token.",
      "",
      "**Money:** amounts are dollars, rounded to cents. Transaction amounts are positive for income and negative for expenses.",
      "",
      "**Errors:** every error body is `{ status, message }`; `status` is `fail` for 4xx and `error` for 5xx.",
    ].join("\n"),
  },
  // Relative, so "Try it out" calls whichever host serves these docs.
  servers: [{ url: "/api/v1" }],
  tags: [
    { name: "Auth", description: "Accounts, sessions and passwords" },
    { name: "Pots", description: "Savings pots and moving money" },
    { name: "Budgets", description: "Monthly spending limits per category" },
    { name: "Transactions", description: "Transaction history" },
    {
      name: "Recurring",
      description: "Subscriptions and income sources on a cycle",
    },
  ],
  paths: {
    ...userPaths,
    ...potPaths,
    ...budgetPaths,
    ...transactionPaths,
    ...recurringPaths,
  },
  components: {
    schemas,
    responses,
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      cookieAuth: { type: "apiKey", in: "cookie", name: "jwt" },
    },
  },
};
