import { t, type UnwrapSchema } from "elysia";

export const PrivacyModel = {
  updateConsentBody: t.Object({
    purpose: t.String({ minLength: 1, maxLength: 64 }),
    granted: t.Boolean(),
    guardianNote: t.Optional(t.String({ maxLength: 300 })),
  }),
  createRequestBody: t.Object({
    type: t.Union([
      t.Literal("ACCESS"),
      t.Literal("PORTABILITY"),
      t.Literal("RECTIFICATION"),
      t.Literal("ERASURE"),
      t.Literal("OBJECTION"),
    ]),
    reason: t.Optional(t.String({ maxLength: 1000 })),
  }),
  listRequestsQuery: t.Object({
    status: t.Optional(
      t.Union([
        t.Literal("PENDING"),
        t.Literal("IN_PROGRESS"),
        t.Literal("COMPLETED"),
        t.Literal("REJECTED"),
      ]),
    ),
    skip: t.Optional(t.Integer({ minimum: 0 })),
    take: t.Optional(t.Integer({ minimum: 1, maximum: 100 })),
  }),
  updateRequestBody: t.Object({
    status: t.Union([
      t.Literal("PENDING"),
      t.Literal("IN_PROGRESS"),
      t.Literal("COMPLETED"),
      t.Literal("REJECTED"),
    ]),
    adminNote: t.Optional(t.String({ maxLength: 1000 })),
  }),
} as const;

export type PrivacyModel = {
  [K in keyof typeof PrivacyModel]: UnwrapSchema<(typeof PrivacyModel)[K]>;
};
