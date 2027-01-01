import { expect, test } from "bun:test";
import { Elysia } from "elysia";
import { DepartmentModel } from "../modules/departments/model";

const app = new Elysia().patch("/", ({ body }) => body, {
  body: DepartmentModel.departmentPartial,
});

const patch = (body: { icon?: string | null }) =>
  app.handle(
    new Request("http://localhost/", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

test("allows omitted and cleared department icons", async () => {
  expect(await (await patch({})).json()).toEqual({});
  expect(await (await patch({ icon: null })).json()).toEqual({ icon: null });
});

test("rejects external URLs and invalid image headers", async () => {
  for (const icon of [
    "https://example.com/icon.png",
    "data:image/png;base64,AAAA",
    "data:image/svg+xml,<svg/>",
  ]) {
    expect((await patch({ icon })).status).toBe(422);
  }
});
