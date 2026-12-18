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

const tags = ["Pots"];
const security = authenticated;

const notFound = json("No pot with that ID for this user", ref("Error"), {
  status: "fail",
  message: "No pot found with that ID",
});

const potWithBalance = json(
  "Updated pot and the user's new balance",
  dataBody({ pot: ref("Pot"), balance: { type: "number" } }),
);

const amountBody = jsonBody(ref("Amount"), { amount: 20 });

export const potPaths: OpenAPIV3.PathsObject = {
  "/pots": {
    get: {
      operationId: "listPots",
      tags,
      security,
      summary: "List the user's pots",
      responses: {
        200: json(
          "All pots",
          dataBody(
            {
              pots: { type: "array", items: ref("Pot") },
              currency: ref("Currency"),
              total_saved: {
                type: "number",
                description: "Sum of all pots, converted to `currency`.",
              },
            },
            { results: { type: "integer" } },
          ),
        ),
        ...protectedErrors,
      },
    },
    post: {
      operationId: "createPot",
      tags,
      security,
      summary: "Create a pot",
      description: "A new pot starts with a total of 0.",
      requestBody: jsonBody(
        { allOf: [ref("PotInput")], required: ["name", "target", "theme"] },
        { name: "Savings", target: 2000, theme: "#277C78" },
      ),
      responses: {
        201: json("Created", dataBody({ pot: ref("Pot") })),
        400: errorRef("ValidationError"),
        409: errorRef("Conflict"),
        ...protectedErrors,
      },
    },
  },

  "/pots/{id}": {
    parameters: [idParam],
    get: {
      operationId: "getPot",
      tags,
      security,
      summary: "Get a pot",
      responses: {
        200: json("The pot", dataBody({ pot: ref("Pot") })),
        400: errorRef("ValidationError"),
        404: notFound,
        ...protectedErrors,
      },
    },
    patch: {
      operationId: "updatePot",
      tags,
      security,
      summary: "Edit a pot",
      description:
        "Only name, target and theme can change, and currency while the pot is empty. `total` changes through deposit and withdraw.",
      requestBody: jsonBody(ref("PotInput"), {
        name: "Concert Ticket",
        target: 150,
      }),
      responses: {
        200: json("Updated", dataBody({ pot: ref("Pot") })),
        400: errorRef("ValidationError"),
        404: notFound,
        409: errorRef("Conflict"),
        ...protectedErrors,
      },
    },
    delete: {
      operationId: "deletePot",
      tags,
      security,
      summary: "Delete a pot",
      description:
        "Everything in the pot returns to the user's balance, which is calculated as transactions minus pot totals.",
      responses: {
        204: { description: "Deleted" },
        400: errorRef("ValidationError"),
        404: notFound,
        ...protectedErrors,
      },
    },
  },

  "/pots/{id}/deposit": {
    parameters: [idParam],
    post: {
      operationId: "depositToPot",
      tags,
      security,
      summary: "Add money to a pot",
      description:
        "Moves the amount, in the pot's currency, from the user's balance into the pot. Fails if the calculated balance is too low.",
      requestBody: amountBody,
      responses: {
        200: potWithBalance,
        400: json("Invalid amount, or more than the balance", ref("Error"), {
          status: "fail",
          message: "Not enough balance to add that amount",
        }),
        404: notFound,
        ...protectedErrors,
      },
    },
  },

  "/pots/{id}/withdraw": {
    parameters: [idParam],
    post: {
      operationId: "withdrawFromPot",
      tags,
      security,
      summary: "Withdraw money from a pot",
      description: "Moves the amount from the pot back to the user's balance.",
      requestBody: amountBody,
      responses: {
        200: potWithBalance,
        400: json("Invalid amount, or more than the pot holds", ref("Error"), {
          status: "fail",
          message: "Cannot withdraw more than the pot holds",
        }),
        404: notFound,
        ...protectedErrors,
      },
    },
  },
};
