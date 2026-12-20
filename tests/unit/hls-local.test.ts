import { describe, expect, it } from "vitest";
import { cacheControl, contentType, ffmpegArgs, ffmpegArgsNoAudio, hlsName } from "../../scripts/lib/hls";
import { hlsKeyForCourse } from "@/lib/video";

describe("local HLS encoder", () => {
  it("names folders the same way as the MediaConvert path", () => {
    for (const f of ["chess_traps_1_g001.mp4", "classical_attacking_games_Prophylaxis_In_Attack.mp4"]) {
      expect(`hls/beginner/rook/${hlsName(`C:\\videos\\demo\\${f}`)}/`).toBe(hlsKeyForCourse(`chess/demo/${f}`, "beginner", "rook"));
    }
  });
  it("builds a two-rendition VOD ladder with a master playlist", () => {
    const a = ffmpegArgs("in.mp4", "out/x");
    expect(a).toContain("-var_stream_map");
    expect(a[a.indexOf("-var_stream_map") + 1]).toBe("v:0,a:0,name:1080p v:1,a:1,name:720p");
    expect(a[a.indexOf("-master_pl_name") + 1]).toBe("index.m3u8");
    expect(a.at(-1)).toBe("out/x/%v/index.m3u8");
    expect(a[a.indexOf("-hls_playlist_type") + 1]).toBe("vod");
  });
  it("fills audio gaps with silence (native players stall on them)", () => {
    const graph = ffmpegArgs("in.mp4", "out/x")[ffmpegArgs("in.mp4", "out/x").indexOf("-filter_complex") + 1];
    expect(graph).toContain("aresample=async=1:first_pts=0");
    expect(ffmpegArgs("in.mp4", "out/x")).toContain("[a1]");
  });
  it("drops audio mapping for silent sources", () => {
    const a = ffmpegArgsNoAudio("in.mp4", "out/x");
    expect(a[a.indexOf("-filter_complex") + 1]).not.toContain("aresample");
    expect(a).not.toContain("-c:a");
    expect(a[a.indexOf("-var_stream_map") + 1]).toBe("v:0,name:1080p v:1,name:720p");
  });
  it("serves playlists and segments with the right headers", () => {
    expect(contentType("a/index.m3u8")).toBe("application/vnd.apple.mpegurl");
    expect(contentType("a/seg_001.ts")).toBe("video/mp2t");
    expect(cacheControl("a/index.m3u8")).toContain("max-age=300");
    expect(cacheControl("a/seg_001.ts")).toContain("immutable");
  });
});
