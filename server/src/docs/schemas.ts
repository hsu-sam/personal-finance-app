import type { OpenAPIV3 } from "openapi-types";
import { THEME_COLORS } from "../models/themes.js";
import { TRANSACTION_CATEGORIES } from "../models/transactionModels.js";
import { CURRENCIES } from "../utils/currency.js";

type Schema = OpenAPIV3.SchemaObject;
type Ref = OpenAPIV3.ReferenceObject;

export const ref = (name: string): Ref => ({
  $ref: `#/components/schemas/${name}`,
});

/** Every success body is `{ status: "success", ...rest }`. */
export const successBody = (properties: Record<string, Schema | Ref>) => ({
  type: "object" as const,
  required: ["status", ...Object.keys(properties)],
  properties: {
    status: { type: "string" as const, enum: ["success"] },
    ...properties,
  },
});

/** A `{ status, data: { ... } }` body, the shape most endpoints return. */
export const dataBody = (
  data: Record<string, Schema | Ref>,
  extra: Record<string, Schema | Ref> = {},
) =>
  successBody({
    ...extra,
    data: {
      type: "object",
      required: Object.keys(data),
      properties: data,
    },
  });

export const json = (
  description: string,
  schema: Schema | Ref,
  example?: unknown,
): OpenAPIV3.ResponseObject => ({
  description,
  content: {
    "application/json": { schema, ...(example !== undefined && { example }) },
  },
});

export const jsonBody = (
  schema: Schema | Ref,
  example: unknown,
): OpenAPIV3.RequestBodyObject => ({
  required: true,
  content: { "application/json": { schema, example } },
});

const money = (description: string): Schema => ({
  type: "number",
  description,
});

const objectId: Schema = {
  type: "string",
  pattern: "^[a-f0-9]{24}$",
  example: "6b06b50bfa9c07db83d50ceb",
};

export const schemas: Record<string, Schema> = {
  ObjectId: objectId,

  ThemeColor: {
    type: "string",
    enum: [...THEME_COLORS],
    description:
      "Colour from the design system. Unique per user among pots, and separately among budgets.",
    example: "#277C78",
  },

  Currency: {
    type: "string",
    enum: [...CURRENCIES],
    description:
      "ISO 4217 code. Amounts saved without one are in USD. On create, defaults to the user's currency.",
    example: "USD",
  },

  Category: {
    type: "string",
    enum: [...TRANSACTION_CATEGORIES],
    example: "Entertainment",
  },

  Error: {
    type: "object",
    required: ["status", "message"],
    properties: {
      status: {
        type: "string",
        enum: ["fail", "error"],
        description: '"fail" for 4xx client errors, "error" for 5xx.',
      },
      message: { type: "string" },
      stack: {
        type: "string",
        description: "Development only.",
      },
    },
  },

  User: {
    type: "object",
    required: [
      "_id",
      "name",
      "email",
      "balance",
      "isVerified",
      "timezone",
      "currency",
      "notifications",
    ],
    properties: {
      _id: ref("ObjectId"),
      name: { type: "string", minLength: 3, maxLength: 20 },
      email: { type: "string", format: "email" },
      balance: {
        type: "number",
        nullable: true,
        description:
          "Calculated on each request, in `currency`: all transactions minus pot totals. Only /users/me includes it. Null when it mixes currencies and no exchange rates are available.",
      },
      isVerified: { type: "boolean" },
      timezone: {
        type: "string",
        description:
          "IANA timezone sent by the browser at sign-up and login. Decides the user's today.",
        example: "Africa/Lagos",
      },
      currency: {
        allOf: [ref("Currency")],
        description: "What the Overview and combined totals are shown in.",
      },
      notifications: {
        type: "object",
        properties: {
          email: {
            type: "boolean",
            description: "Email renewal reminders",
          },
        },
      },
      passwordChangedAt: { type: "string", format: "date-time" },
    },
    example: {
      _id: "6b06b4794251155801b9d9c7",
      name: "Emma Richardson",
      email: "emma@example.com",
      balance: 4836,
      isVerified: true,
      timezone: "Africa/Lagos",
      currency: "USD",
      notifications: { email: true },
    },
  },

  AuthSuccess: {
    ...successBody({
      token: {
        type: "string",
        description:
          "JWT, also set as the httpOnly `jwt` cookie. Send it as `Authorization: Bearer <token>` when cookies aren't available.",
      },
      data: {
        type: "object",
        required: ["user"],
        properties: { user: ref("User") },
      },
    }),
  },

  Message: {
    ...successBody({ message: { type: "string" } }),
  },

  Pot: {
    type: "object",
    required: [
      "_id",
      "user",
      "name",
      "target",
      "total",
      "currency",
      "progression",
      "theme",
    ],
    properties: {
      _id: ref("ObjectId"),
      user: ref("ObjectId"),
      name: { type: "string", maxLength: 30 },
      target: money("Savings goal, greater than zero."),
      total: money(
        "Money saved in the pot. Never negative; may exceed the target.",
      ),
      currency: ref("Currency"),
      displayTotal: money(
        "`total` converted to the user's currency. Only in the list of pots.",
      ),
      progression: money(
        "Percentage of the target saved, rounded to two decimal places. Capped at 100.",
      ),
      theme: ref("ThemeColor"),
    },
    example: {
      _id: "6b06b50bfa9c07db83d50ceb",
      user: "6b06b4794251155801b9d9c7",
      name: "Savings",
      target: 2000,
      total: 159,
      currency: "USD",
      progression: 7.95,
      theme: "#277C78",
    },
  },

  PotInput: {
    type: "object",
    properties: {
      name: { type: "string", maxLength: 30 },
      target: { type: "number", minimum: 0, exclusiveMinimum: true },
      currency: {
        allOf: [ref("Currency")],
        description: "Can only change while the pot is empty.",
      },
      theme: ref("ThemeColor"),
    },
  },

  Amount: {
    type: "object",
    required: ["amount"],
    properties: {
      amount: {
        type: "number",
        description: "Rounded to cents; must be at least 0.01.",
        example: 20,
      },
    },
  },

  LatestTransaction: {
    type: "object",
    required: ["name", "amount", "currency", "date"],
    properties: {
      name: { type: "string" },
      avatar: { type: "string" },
      amount: { type: "number" },
      currency: ref("Currency"),
      date: { type: "string", format: "date-time" },
    },
  },

  Budget: {
    type: "object",
    required: [
      "_id",
      "category",
      "maximum",
      "currency",
      "theme",
      "spent",
      "remaining",
      "progression",
      "displaySpent",
      "displayMaximum",
      "latestSpending",
    ],
    properties: {
      _id: ref("ObjectId"),
      category: ref("Category"),
      maximum: money("Monthly spending limit."),
      currency: ref("Currency"),
      theme: ref("ThemeColor"),
      spent: money(
        "Spent in this category during the month of the user's latest transaction.",
      ),
      remaining: money("max(maximum - spent, 0)."),
      progression: money(
        "Percentage of the maximum spent, rounded to two decimal places. Capped at 100.",
      ),
      displaySpent: money("`spent` converted to the user's currency."),
      displayMaximum: money("`maximum` converted to the user's currency."),
      latestSpending: {
        type: "array",
        maxItems: 3,
        description: "The 3 newest transactions in the category, any month.",
        items: ref("LatestTransaction"),
      },
    },
    example: {
      _id: "6b06c1a2fa9c07db83d50d01",
      category: "Entertainment",
      maximum: 50,
      currency: "USD",
      theme: "#277C78",
      spent: 15,
      remaining: 35,
      progression: 30,
      displaySpent: 15,
      displayMaximum: 50,
      latestSpending: [
        {
          name: "Pixel Playground",
          avatar: "./assets/images/avatars/pixel-playground.jpg",
          amount: -10,
          currency: "USD",
          date: "2024-08-11T18:45:38Z",
        },
      ],
    },
  },

  BudgetInput: {
    type: "object",
    properties: {
      category: ref("Category"),
      maximum: { type: "number", minimum: 0, exclusiveMinimum: true },
      currency: ref("Currency"),
      theme: ref("ThemeColor"),
    },
  },

  BudgetsSummary: {
    type: "object",
    required: ["currency", "totalSpent", "totalLimit"],
    properties: {
      currency: ref("Currency"),
      totalSpent: { type: "number" },
      totalLimit: { type: "number" },
    },
    example: { currency: "USD", totalSpent: 338, totalLimit: 975 },
  },

  Transaction: {
    type: "object",
    required: [
      "_id",
      "name",
      "category",
      "date",
      "amount",
      "currency",
      "recurring",
    ],
    properties: {
      _id: ref("ObjectId"),
      name: { type: "string" },
      avatar: { type: "string" },
      category: ref("Category"),
      date: { type: "string", format: "date-time" },
      amount: {
        type: "number",
        description: "Positive for money in, negative for money out.",
      },
      currency: ref("Currency"),
      recurring: { type: "boolean" },
      recurringItem: {
        allOf: [ref("ObjectId")],
        description:
          "The subscription or income source it was marked paid for.",
      },
      note: { type: "string" },
      excludeFromStats: {
        type: "boolean",
        description:
          "True for balance adjustments: counted in the balance, not in income, spending or budgets.",
      },
    },
    example: {
      _id: "6b06c1a2fa9c07db83d50d10",
      name: "Emma Richardson",
      avatar: "./assets/images/avatars/emma-richardson.jpg",
      category: "General",
      date: "2024-08-19T14:23:11Z",
      amount: 75.5,
      currency: "USD",
      recurring: false,
    },
  },

  TransactionInput: {
    type: "object",
    properties: {
      name: { type: "string", maxLength: 50 },
      amount: {
        type: "number",
        description:
          "Negative for money out, positive for money in. Rounded to cents; cannot be 0.",
      },
      currency: ref("Currency"),
      category: ref("Category"),
      date: {
        type: "string",
        format: "date",
        description:
          "The day, YYYY-MM-DD. Cannot be after the user's today. Defaults to today.",
      },
      note: { type: "string", maxLength: 100 },
    },
  },

  Pagination: {
    type: "object",
    required: ["page", "limit", "total", "totalPages"],
    properties: {
      page: { type: "integer" },
      limit: { type: "integer" },
      total: { type: "integer", description: "Matching transactions." },
      totalPages: {
        type: "integer",
        description: "0 when nothing matches.",
      },
    },
    example: { page: 1, limit: 10, total: 49, totalPages: 5 },
  },

  TransactionSummary: {
    type: "object",
    required: ["currency", "balance", "income", "expenses", "latest"],
    properties: {
      currency: ref("Currency"),
      balance: money("All transactions minus pot totals."),
      income: money(
        "Money in during the user's current month. Balance adjustments are left out.",
      ),
      expenses: money(
        "Money out during the user's current month, as a positive number.",
      ),
      latest: {
        type: "array",
        maxItems: 5,
        items: ref("Transaction"),
        description: "The 5 newest transactions, converted to `currency`.",
      },
    },
    example: {
      currency: "USD",
      balance: 4836,
      income: 3814.25,
      expenses: 1699.75,
      latest: [],
    },
  },

  GroupTotal: {
    type: "object",
    required: ["count", "total"],
    properties: {
      count: { type: "integer" },
      total: { type: "number" },
    },
  },

  Recurring: {
    type: "object",
    required: [
      "_id",
      "kind",
      "name",
      "category",
      "cycle",
      "anchor",
      "nextDue",
      "amount",
      "currency",
      "prices",
      "status",
      "reminderDays",
      "state",
      "monthlyCost",
      "annualCost",
      "priceRoseRecently",
    ],
    properties: {
      _id: ref("ObjectId"),
      kind: { type: "string", enum: ["subscription", "income"] },
      name: { type: "string", maxLength: 50 },
      avatar: { type: "string" },
      category: ref("Category"),
      theme: ref("ThemeColor"),
      cycle: {
        type: "string",
        enum: ["weekly", "monthly", "quarterly", "yearly"],
      },
      anchor: {
        type: "string",
        format: "date-time",
        description:
          "Day the cycle counts from. Monthly renewals keep its day, or the month's last day when shorter.",
      },
      nextDue: {
        type: "string",
        format: "date-time",
        description: "The next charge (or payday) not yet marked paid.",
      },
      lastPaidAt: { type: "string", format: "date-time" },
      amount: money("Current price."),
      currency: ref("Currency"),
      prices: {
        type: "array",
        description: "Every price, oldest first; each applies from its date.",
        items: {
          type: "object",
          properties: {
            amount: { type: "number" },
            from: { type: "string", format: "date-time" },
          },
        },
      },
      trialEndsAt: { type: "string", format: "date-time" },
      status: { type: "string", enum: ["active", "paused"] },
      reminderDays: {
        type: "array",
        items: { type: "integer", minimum: 0, maximum: 30 },
        description: "Days before nextDue to send a reminder.",
      },
      note: { type: "string", maxLength: 200 },
      state: {
        type: "string",
        enum: ["paused", "trial", "overdue", "dueSoon", "paid", "upcoming"],
        description:
          "Worked out for the user's today. dueSoon = within 5 days; paid = marked paid this month and not due soon.",
      },
      monthlyCost: money("Average per month for its cycle."),
      annualCost: money("Per year for its cycle."),
      priceRoseRecently: {
        type: "boolean",
        description: "The price went up in the last 90 days.",
      },
    },
    example: {
      _id: "6b06c1a2fa9c07db83d50d20",
      kind: "subscription",
      name: "Netflix",
      category: "Entertainment",
      theme: "#C94736",
      cycle: "monthly",
      anchor: "2026-12-05T00:00:00.000Z",
      nextDue: "2026-12-05T00:00:00.000Z",
      amount: 15.49,
      currency: "USD",
      prices: [{ amount: 15.49, from: "2026-12-01T00:00:00.000Z" }],
      status: "active",
      reminderDays: [7, 3, 1],
      state: "dueSoon",
      monthlyCost: 15.49,
      annualCost: 185.88,
      priceRoseRecently: false,
    },
  },

  RecurringInput: {
    type: "object",
    properties: {
      kind: {
        type: "string",
        enum: ["subscription", "income"],
        description: "Create only; defaults to subscription.",
      },
      name: { type: "string", maxLength: 50 },
      amount: { type: "number", minimum: 0, exclusiveMinimum: true },
      currency: {
        allOf: [ref("Currency")],
        description: "Changing it restarts the price history.",
      },
      cycle: {
        type: "string",
        enum: ["weekly", "monthly", "quarterly", "yearly"],
      },
      nextDue: {
        type: "string",
        format: "date",
        description:
          "YYYY-MM-DD. On edit, also restarts the cycle from this day.",
      },
      trialEndsAt: {
        type: "string",
        format: "date",
        nullable: true,
        description:
          "YYYY-MM-DD. On create, nextDue defaults to it. null removes the trial.",
      },
      category: ref("Category"),
      theme: ref("ThemeColor"),
      reminderDays: {
        type: "array",
        items: { type: "integer", minimum: 0, maximum: 30 },
        maxItems: 5,
      },
      note: { type: "string", maxLength: 200 },
      status: {
        type: "string",
        enum: ["active", "paused"],
        description:
          "Edit only. Resuming moves nextDue to the first due date from today, skipping charges missed while paused.",
      },
    },
  },

  RecurringSummary: {
    type: "object",
    required: [
      "currency",
      "monthlyEstimate",
      "paid",
      "upcoming",
      "dueSoon",
      "overdue",
    ],
    properties: {
      currency: ref("Currency"),
      monthlyEstimate: money(
        "Average per month across active items: weekly × 52 ÷ 12, quarterly ÷ 3, yearly ÷ 12.",
      ),
      paid: ref("GroupTotal"),
      upcoming: {
        allOf: [ref("GroupTotal")],
        description: "Still to pay this month, overdue included.",
      },
      dueSoon: {
        allOf: [ref("GroupTotal")],
        description: "Part of upcoming: due within 5 days.",
      },
      overdue: {
        allOf: [ref("GroupTotal")],
        description: "Part of upcoming: past the due date.",
      },
    },
  },
};

const errorResponse = (
  description: string,
  message: string,
): OpenAPIV3.ResponseObject =>
  json(description, ref("Error"), { status: "fail", message });

export const responses: Record<string, OpenAPIV3.ResponseObject> = {
  ValidationError: errorResponse(
    "Invalid input",
    "Invalid input data. Maximum spend must be greater than zero",
  ),
  Unauthorized: errorResponse(
    "Missing, invalid or outdated token",
    "You are not logged in. Please log in to continue.",
  ),
  Forbidden: errorResponse(
    "Email not verified",
    "Please verify your email to continue",
  ),
  Conflict: errorResponse(
    "Value already in use (category, theme, pot name or email)",
    "This theme (#277C78) is already in use. Please choose another.",
  ),
  TooManyRequests: {
    description: "Rate limit reached",
    content: {
      "text/plain": {
        schema: { type: "string" },
        example: "Too many attempts, please try again in 15 minutes.",
      },
    },
  },
};

export const errorRef = (name: keyof typeof responses): Ref => ({
  $ref: `#/components/responses/${name}`,
});

/** Errors every protected endpoint can return. */
export const protectedErrors = {
  401: errorRef("Unauthorized"),
  403: errorRef("Forbidden"),
};

export const idParam: OpenAPIV3.ParameterObject = {
  name: "id",
  in: "path",
  required: true,
  schema: ref("ObjectId"),
};

export const authenticated: OpenAPIV3.SecurityRequirementObject[] = [
  { bearerAuth: [] },
  { cookieAuth: [] },
];
