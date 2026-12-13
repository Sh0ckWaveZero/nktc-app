import { describe, it, expect, mock, beforeEach } from "bun:test";

const mockUploadBuffer = mock();

mock.module("@/libs/storage", () => ({
  storage: {
    uploadBuffer: mockUploadBuffer,
    getFileUrl: (key: string) => `/statics/${key}`,
  },
}));

const { persistInlineImage } = await import("@/libs/inline-image");

const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_MD5 = new Bun.CryptoHasher("md5").update(PNG_BYTES).digest("hex");

describe("persistInlineImage", () => {
  beforeEach(() => {
    mockUploadBuffer.mockReset();
    mockUploadBuffer.mockImplementation(async (_buf: Buffer, key: string) => key);
  });

  it("uploads a base64 data URL and returns its /statics URL", async () => {
    const dataUrl = `data:image/png;base64,${PNG_BYTES.toString("base64")}`;

    const url = await persistInlineImage(dataUrl, "goodness-individual");

    expect(url).toBe(`/statics/goodness-individual/images/${PNG_MD5}.png`);
    const [buffer, key, type] = mockUploadBuffer.mock.calls[0];
    expect(Buffer.compare(buffer, PNG_BYTES)).toBe(0);
    expect(key).toBe(`goodness-individual/images/${PNG_MD5}.png`);
    expect(type).toBe("image/png");
  });

  it("maps image/jpeg to a .jpg key", async () => {
    const url = await persistInlineImage(`data:image/jpeg;base64,${PNG_BYTES.toString("base64")}`, "badness-individual");
    expect(url).toBe(`/statics/badness-individual/images/${PNG_MD5}.jpg`);
  });

  it.each([undefined, null, "", "/statics/goodness-individual/images/a.webp", "https://api.nktc-stu.com/statics/x.webp"])(
    "returns %p unchanged without uploading",
    async (value) => {
      expect(await persistInlineImage(value, "goodness-individual")).toBe(value);
      expect(mockUploadBuffer).not.toHaveBeenCalled();
    },
  );

  it("rejects an unsupported image type such as SVG", async () => {
    await expect(persistInlineImage("data:image/svg+xml;base64,PHN2Zz4=", "goodness-individual")).rejects.toThrow(
      "Unsupported image type",
    );
    expect(mockUploadBuffer).not.toHaveBeenCalled();
  });

  it("rejects an empty payload", async () => {
    await expect(persistInlineImage("data:image/png;base64,", "goodness-individual")).rejects.toThrow("empty");
  });
});
