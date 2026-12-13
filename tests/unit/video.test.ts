import { describe, expect, it } from "vitest";
import { generateKeyPairSync } from "node:crypto";
import { getSignedCookies } from "@aws-sdk/cloudfront-signer";
import { cookiePolicy, decodePrivateKey, hlsCoursePath, hlsKeyFor, isLevel, isTrack, videoConfig } from "@/lib/video";

describe("video paths", () => {
  it("maps originals to an HLS folder", () => {
    expect(hlsKeyFor("chess/beginner/pawn/Intro To Pawns.mp4")).toBe("hls/beginner/pawn/intro-to-pawns/");
  });
  it("rejects keys outside the curriculum layout", () => {
    expect(() => hlsKeyFor("chess/expert/pawn/a.mp4")).toThrow();
    expect(() => hlsKeyFor("other/beginner/pawn/a.mp4")).toThrow();
    expect(() => hlsKeyFor("chess/beginner/pawn/notes.pdf")).toThrow();
  });
  it("validates track and level", () => {
    expect(isTrack("advanced")).toBe(true);
    expect(isTrack("../")).toBe(false);
    expect(isLevel("king")).toBe(true);
    expect(isLevel("emperor")).toBe(false);
  });
});

describe("cookiePolicy", () => {
  it("scopes access to one course folder with a hard expiry", () => {
    const exp = new Date("2027-01-01T02:00:00Z");
    const p = JSON.parse(cookiePolicy("media.example.com", "intermediate", "rook", exp));
    expect(p.Statement[0].Resource).toBe(`https://media.example.com${hlsCoursePath("intermediate", "rook")}*`);
    expect(p.Statement[0].Condition.DateLessThan["AWS:EpochTime"]).toBe(exp.getTime() / 1000);
  });
  it("produces CloudFront cookies with a real key", () => {
    const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const pem = privateKey.export({ type: "pkcs1", format: "pem" }).toString();
    const cookies = getSignedCookies({ keyPairId: "K123", privateKey: decodePrivateKey(Buffer.from(pem).toString("base64")),
      policy: cookiePolicy("media.example.com", "beginner", "pawn", new Date(Date.now() + 60_000)) });
    expect(cookies["CloudFront-Key-Pair-Id"]).toBe("K123");
    expect(cookies["CloudFront-Policy"]).toBeTruthy();
    expect(cookies["CloudFront-Signature"]).toBeTruthy();
  });
});

describe("videoConfig", () => {
  it("is off unless every setting is present", () => {
    expect(videoConfig({ CLOUDFRONT_DOMAIN: "m.example.com" } as unknown as NodeJS.ProcessEnv)).toBeNull();
  });
  it("accepts a PEM with escaped newlines", () => {
    expect(decodePrivateKey("-----BEGIN X-----\\nabc\\n-----END X-----")).toBe("-----BEGIN X-----\nabc\n-----END X-----");
  });
});
