import type { OpenAPIV3 } from "openapi-types";
import {
  authenticated,
  dataBody,
  errorRef,
  json,
  jsonBody,
  protectedErrors,
  ref,
} from "../schemas.js";

const tags = ["Auth"];

const tokenParam: OpenAPIV3.ParameterObject = {
  name: "token",
  in: "path",
  required: true,
  description: "The token from the emailed link.",
  schema: { type: "string" },
};

const loggedIn = json(
  "Logged in. Sets the httpOnly `jwt` cookie and returns the same token in the body.",
  ref("AuthSuccess"),
);

const passwordChange = {
  type: "object" as const,
  required: ["password", "confirmPassword"],
  properties: {
    password: { type: "string" as const, minLength: 8 },
    confirmPassword: {
      type: "string" as const,
      description: "Must match password.",
    },
  },
};

export const userPaths: OpenAPIV3.PathsObject = {
  "/users/signup": {
    post: {
      operationId: "signup",
      security: [],
      tags,
      summary: "Create an account",
      description:
        "Sends a verification email. The account can't log in until the link is used. `isVerified` can't be set here.",
      requestBody: jsonBody(
        {
          type: "object",
          required: ["name", "email", "password", "confirmPassword"],
          properties: {
            name: { type: "string", minLength: 3, maxLength: 20 },
            email: { type: "string", format: "email" },
            password: { type: "string", minLength: 8 },
            confirmPassword: { type: "string" },
            timezone: {
              type: "string",
              description: "IANA timezone; invalid or missing means UTC.",
            },
          },
        },
        {
          name: "Emma Richardson",
          email: "emma@example.com",
          password: "password123",
          confirmPassword: "password123",
        },
      ),
      responses: {
        201: json("Account created; verification email sent", ref("Message"), {
          status: "success",
          message: "Account created. Check your email to verify your address.",
        }),
        400: errorRef("ValidationError"),
        409: errorRef("Conflict"),
        500: json(
          "The verification email couldn't be sent; the account is removed so the user can retry",
          ref("Error"),
        ),
      },
    },
  },

  "/users/verify-email/{token}": {
    patch: {
      operationId: "verifyEmail",
      security: [],
      tags,
      summary: "Verify the email address",
      description:
        "Marks the account verified, sends a welcome email and logs the user in.",
      parameters: [tokenParam],
      responses: {
        200: loggedIn,
        400: json("Link invalid or expired", ref("Error"), {
          status: "fail",
          message: "Verification link is invalid or has expired",
        }),
      },
    },
  },

  "/users/resend-verification": {
    post: {
      operationId: "resendVerification",
      security: [],
      tags,
      summary: "Send a new verification link",
      description:
        "Always returns the same message, so it can't be used to find out which emails have accounts. Rate limited to 10 requests per 15 minutes.",
      requestBody: jsonBody(
        {
          type: "object",
          required: ["email"],
          properties: { email: { type: "string", format: "email" } },
        },
        { email: "emma@example.com" },
      ),
      responses: {
        200: json("Request accepted", ref("Message")),
        400: errorRef("ValidationError"),
        429: errorRef("TooManyRequests"),
      },
    },
  },

  "/users/login": {
    post: {
      operationId: "login",
      security: [],
      tags,
      summary: "Log in",
      description: "Rate limited to 10 requests per 15 minutes.",
      requestBody: jsonBody(
        {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string" },
            timezone: {
              type: "string",
              description: "IANA timezone; updates the saved one if valid.",
            },
          },
        },
        {
          email: "emma@example.com",
          password: "password123",
          timezone: "Africa/Lagos",
        },
      ),
      responses: {
        200: loggedIn,
        400: errorRef("ValidationError"),
        401: json("Wrong email or password", ref("Error"), {
          status: "fail",
          message: "Incorrect email or password",
        }),
        403: json("Email not verified yet", ref("Error"), {
          status: "fail",
          message: "Please verify your email before logging in",
        }),
        429: errorRef("TooManyRequests"),
      },
    },
  },

  "/users/logout": {
    post: {
      operationId: "logout",
      security: [],
      tags,
      summary: "Log out",
      description:
        "Clears the `jwt` cookie. Clients using a bearer token should also discard it.",
      responses: {
        200: json("Logged out", {
          type: "object",
          properties: { status: { type: "string", enum: ["success"] } },
        }),
      },
    },
  },

  "/users/forgot-password": {
    post: {
      operationId: "forgotPassword",
      security: [],
      tags,
      summary: "Email a password reset link",
      description:
        "The link expires after 10 minutes. Always returns the same message. Rate limited to 10 requests per 15 minutes.",
      requestBody: jsonBody(
        {
          type: "object",
          required: ["email"],
          properties: { email: { type: "string", format: "email" } },
        },
        { email: "emma@example.com" },
      ),
      responses: {
        200: json("Request accepted", ref("Message")),
        400: errorRef("ValidationError"),
        429: errorRef("TooManyRequests"),
        500: json("The reset email couldn't be sent", ref("Error")),
      },
    },
  },

  "/users/reset-password/{token}": {
    patch: {
      operationId: "resetPassword",
      security: [],
      tags,
      summary: "Set a new password with a reset link",
      description:
        "Also marks the email verified (the link proved ownership), sends a password-changed alert and logs the user in. Tokens issued before the change stop working.",
      parameters: [tokenParam],
      requestBody: jsonBody(passwordChange, {
        password: "newpassword123",
        confirmPassword: "newpassword123",
      }),
      responses: {
        200: loggedIn,
        400: json(
          "Link invalid or expired, or passwords invalid",
          ref("Error"),
          {
            status: "fail",
            message: "Reset link is invalid or has expired",
          },
        ),
      },
    },
  },

  "/users/update-password": {
    patch: {
      operationId: "updatePassword",
      tags,
      summary: "Change the password while logged in",
      description:
        "Sends a password-changed alert and returns a fresh token; older tokens stop working.",
      security: authenticated,
      requestBody: jsonBody(
        {
          ...passwordChange,
          required: ["currentPassword", ...passwordChange.required],
          properties: {
            currentPassword: { type: "string" },
            ...passwordChange.properties,
          },
        },
        {
          currentPassword: "password123",
          password: "newpassword123",
          confirmPassword: "newpassword123",
        },
      ),
      responses: {
        200: loggedIn,
        400: errorRef("ValidationError"),
        ...protectedErrors,
      },
    },
  },

  "/users/me": {
    get: {
      operationId: "getMe",
      tags,
      summary: "Get the logged-in user",
      description: "Use it to restore the session when the client loads.",
      security: authenticated,
      responses: {
        200: json("The user", dataBody({ user: ref("User") })),
        ...protectedErrors,
      },
    },
  },

  "/users/me/notifications": {
    patch: {
      operationId: "updateNotifications",
      tags,
      summary: "Turn email renewal reminders on or off",
      security: authenticated,
      requestBody: jsonBody(
        {
          type: "object",
          required: ["email"],
          properties: { email: { type: "boolean" } },
        },
        { email: false },
      ),
      responses: {
        200: json("The updated user", dataBody({ user: ref("User") })),
        400: errorRef("ValidationError"),
        ...protectedErrors,
      },
    },
  },

  "/users/me/currency": {
    patch: {
      operationId: "updateCurrency",
      tags,
      summary: "Change the currency totals are shown in",
      description:
        "Saved amounts keep their own currency; only combined totals are converted, at the latest daily rate.",
      security: authenticated,
      requestBody: jsonBody(
        {
          type: "object",
          required: ["currency"],
          properties: { currency: ref("Currency") },
        },
        { currency: "NGN" },
      ),
      responses: {
        200: json("The updated user", dataBody({ user: ref("User") })),
        400: errorRef("ValidationError"),
        ...protectedErrors,
      },
    },
  },
};
