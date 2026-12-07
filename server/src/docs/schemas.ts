import type { OpenAPIV3 } from "openapi-types";
import { THEME_COLORS } from "../models/themes.js";
import { TRANSACTION_CATEGORIES } from "../models/transactionModels.js";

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
      "notifications",
    ],
    properties: {
      _id: ref("ObjectId"),
      name: { type: "string", minLength: 3, maxLength: 20 },
      email: { type: "string", format: "email" },
      balance: money(
        "Calculated on each request: all transactions minus pot totals. Only /users/me includes it.",
      ),
      isVerified: { type: "boolean" },
      timezone: {
        type: "string",
        description:
          "IANA timezone sent by the browser at sign-up and login. Decides the user's today.",
        example: "Africa/Lagos",
      },
      notifications: {
        type: "object",
        properties: {
          email: { type: "boolean" },
          whatsapp: {
            type: "object",
            properties: {
              enabled: { type: "boolean" },
              phone: { type: "string", example: "+2348012345678" },
            },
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
      notifications: { email: true, whatsapp: { enabled: false } },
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
      progression: 7.95,
      theme: "#277C78",
    },
  },

  PotInput: {
    type: "object",
    properties: {
      name: { type: "string", maxLength: 30 },
      target: { type: "number", minimum: 0, exclusiveMinimum: true },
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
    required: ["name", "amount", "date"],
    properties: {
      name: { type: "string" },
      avatar: { type: "string" },
      amount: { type: "number" },
      date: { type: "string", format: "date-time" },
    },
  },

  Budget: {
    type: "object",
    required: [
      "_id",
      "category",
      "maximum",
      "theme",
      "spent",
      "remaining",
      "progression",
      "latestSpending",
    ],
    properties: {
      _id: ref("ObjectId"),
      category: ref("Category"),
      maximum: money("Monthly spending limit."),
      theme: ref("ThemeColor"),
      spent: money(
        "Spent in this category during the month of the user's latest transaction.",
      ),
      remaining: money("max(maximum - spent, 0)."),
      progression: money(
        "Percentage of the maximum spent, rounded to two decimal places. Capped at 100.",
      ),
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
      theme: "#277C78",
      spent: 15,
      remaining: 35,
      progression: 30,
      latestSpending: [
        {
          name: "Pixel Playground",
          avatar: "./assets/images/avatars/pixel-playground.jpg",
          amount: -10,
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
      theme: ref("ThemeColor"),
    },
  },

  BudgetsSummary: {
    type: "object",
    required: ["totalSpent", "totalLimit"],
    properties: {
      totalSpent: { type: "number" },
      totalLimit: { type: "number" },
    },
    example: { totalSpent: 338, totalLimit: 975 },
  },

  Transaction: {
    type: "object",
    required: ["_id", "name", "category", "date", "amount", "recurring"],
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
      recurring: { type: "boolean" },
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
    required: ["balance", "income", "expenses", "latest"],
    properties: {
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
        description: "The 5 newest transactions.",
      },
    },
    example: { balance: 4836, income: 3814.25, expenses: 1699.75, latest: [] },
  },

  RecurringBill: {
    type: "object",
    required: ["name", "category", "amount", "dueDay", "status"],
    properties: {
      name: { type: "string" },
      avatar: { type: "string" },
      category: ref("Category"),
      amount: money("Bill amount, as a positive number."),
      dueDay: {
        type: "integer",
        minimum: 1,
        maximum: 31,
        description: "Day of the month the bill is due.",
      },
      status: {
        type: "string",
        enum: ["paid", "dueSoon", "upcoming"],
        description:
          "dueSoon = unpaid and due within 5 days of the latest transaction.",
      },
    },
    example: {
      name: "Spark Electric Solutions",
      avatar: "./assets/images/avatars/spark-electric-solutions.jpg",
      category: "Bills",
      amount: 100,
      dueDay: 2,
      status: "paid",
    },
  },

  BillGroupTotal: {
    type: "object",
    required: ["count", "total"],
    properties: {
      count: { type: "integer" },
      total: { type: "number" },
    },
  },

  RecurringBillsSummary: {
    type: "object",
    required: ["total", "paid", "upcoming", "dueSoon"],
    properties: {
      total: { type: "number" },
      paid: ref("BillGroupTotal"),
      upcoming: ref("BillGroupTotal"),
      dueSoon: ref("BillGroupTotal"),
    },
    example: {
      total: 384.98,
      paid: { count: 4, total: 190 },
      upcoming: { count: 4, total: 194.98 },
      dueSoon: { count: 2, total: 59.98 },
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
