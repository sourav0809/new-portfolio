import { DATA } from "@/data/resume";
import { getExperienceYears } from "@/lib/experience";
import { SITE_HOST } from "@/lib/site";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/**
 * The link-preview card (Open Graph and Twitter). Drawn from site data at
 * build time, so the domain and years of experience never go stale.
 */

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };
export const SHARE_IMAGE_CONTENT_TYPE = "image/png";
export const SHARE_IMAGE_ALT = `${DATA.name}, Software Engineer working across AI and full-stack.`;

const FONT_DIRECTORY = path.join(process.cwd(), "src/app/fonts/og");
const AVATAR_PATH = path.join(process.cwd(), "public", DATA.avatarUrl);
const AVATAR_MIME_TYPE = "image/jpeg";

const COLORS = {
  background: "#0b0d12",
  foreground: "#f3f5f8",
  muted: "#9aa2b1",
  gridLine: "rgba(255, 255, 255, 0.06)",
  gridMark: "rgba(255, 255, 255, 0.28)",
  chipBorder: "rgba(255, 255, 255, 0.12)",
  chipBackground: "rgba(255, 255, 255, 0.03)",
  avatarRing: "rgba(255, 255, 255, 0.16)",
  glow: "rgba(88, 101, 242, 0.16)",
} as const;

/** Frame lines sit this far in from each edge, with a small "+" where they cross. */
const GRID_INSET_PX = 72;
const GRID_MARK_SIZE_PX = 13;
const CONTENT_INSET_PX = 112;
const AVATAR_SIZE_PX = 168;
const AVATAR_RING_PX = 6;

/**
 * The photo is a full-length portrait; the card shows head and shoulders.
 * Values are in the source photo's pixels (public/me.jpeg is 401x606), since
 * next/og ignores object-position.
 */
const AVATAR_SOURCE = { width: 401, height: 606 } as const;
const AVATAR_CROP = { centerX: 213, top: 8, size: 270 } as const;

const TAGLINE = "Software Engineer · AI & full-stack";
const FOCUS_TAGS = ["AI products", "Full-stack", "Open source"] as const;

async function loadFont(fileName: string): Promise<ArrayBuffer> {
  const buffer = await readFile(path.join(FONT_DIRECTORY, fileName));
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}

async function loadAvatarDataUrl(): Promise<string> {
  const avatar = await readFile(AVATAR_PATH);
  return `data:${AVATAR_MIME_TYPE};base64,${avatar.toString("base64")}`;
}

function GridMark({ x, y }: { x: number; y: number }) {
  const half = Math.floor(GRID_MARK_SIZE_PX / 2);
  return (
    <div style={{ position: "absolute", left: x - half, top: y - half, width: GRID_MARK_SIZE_PX, height: GRID_MARK_SIZE_PX, display: "flex" }}>
      <div style={{ position: "absolute", left: half, top: 0, width: 1, height: GRID_MARK_SIZE_PX, background: COLORS.gridMark }} />
      <div style={{ position: "absolute", left: 0, top: half, width: GRID_MARK_SIZE_PX, height: 1, background: COLORS.gridMark }} />
    </div>
  );
}

function Frame() {
  const { width, height } = SHARE_IMAGE_SIZE;
  const right = width - GRID_INSET_PX;
  const bottom = height - GRID_INSET_PX;
  const line = { position: "absolute", background: COLORS.gridLine } as const;

  return (
    <>
      <div style={{ ...line, left: 0, top: GRID_INSET_PX, width, height: 1 }} />
      <div style={{ ...line, left: 0, top: bottom, width, height: 1 }} />
      <div style={{ ...line, left: GRID_INSET_PX, top: 0, width: 1, height }} />
      <div style={{ ...line, left: right, top: 0, width: 1, height }} />
      {[GRID_INSET_PX, right].flatMap((x) => [GRID_INSET_PX, bottom].map((y) => <GridMark key={`${x}-${y}`} x={x} y={y} />))}
    </>
  );
}

function Avatar({ src }: { src: string }) {
  const innerSize = AVATAR_SIZE_PX - AVATAR_RING_PX * 2;
  const scale = innerSize / AVATAR_CROP.size;

  return (
    <div
      style={{
        width: AVATAR_SIZE_PX,
        height: AVATAR_SIZE_PX,
        borderRadius: 9999,
        border: `${AVATAR_RING_PX}px solid ${COLORS.avatarRing}`,
        overflow: "hidden",
        display: "flex",
        position: "relative",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> */}
      <img
        src={src}
        alt=""
        width={AVATAR_SOURCE.width * scale}
        height={AVATAR_SOURCE.height * scale}
        style={{
          position: "absolute",
          left: -(AVATAR_CROP.centerX - AVATAR_CROP.size / 2) * scale,
          top: -AVATAR_CROP.top * scale,
        }}
      />
    </div>
  );
}

export async function renderShareImage(): Promise<ImageResponse> {
  const [regular, semibold, bold, mono, avatarDataUrl] = await Promise.all([
    loadFont("Geist-400.ttf"),
    loadFont("Geist-600.ttf"),
    loadFont("Geist-700.ttf"),
    loadFont("GeistMono-400.ttf"),
    loadAvatarDataUrl(),
  ]);
  const tags = [...FOCUS_TAGS, `${getExperienceYears()}+ years`];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: COLORS.background,
          color: COLORS.foreground,
          fontFamily: "Geist",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -120,
            top: 60,
            width: 720,
            height: 520,
            display: "flex",
            backgroundImage: `radial-gradient(closest-side, ${COLORS.glow}, transparent)`,
          }}
        />
        <Frame />

        <div
          style={{
            position: "absolute",
            left: CONTENT_INSET_PX,
            top: 104,
            width: 52,
            height: 52,
            borderRadius: 12,
            background: COLORS.foreground,
            color: COLORS.background,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 30,
            fontWeight: 700,
          }}
        >
          {DATA.name[0]}
        </div>
        <div
          style={{
            position: "absolute",
            right: CONTENT_INSET_PX,
            top: 116,
            display: "flex",
            fontFamily: "Geist Mono",
            fontSize: 22,
            color: COLORS.muted,
          }}
        >
          {SITE_HOST}
        </div>

        <div style={{ position: "absolute", left: CONTENT_INSET_PX, top: 230, display: "flex", alignItems: "center", gap: 48 }}>
          <Avatar src={avatarDataUrl} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>{DATA.name}</div>
            <div style={{ fontSize: 32, color: COLORS.muted }}>{TAGLINE}</div>
          </div>
        </div>

        <div style={{ position: "absolute", left: CONTENT_INSET_PX, top: 474, display: "flex", gap: 12 }}>
          {tags.map((tag) => (
            <div
              key={tag}
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: 9999,
                border: `1px solid ${COLORS.chipBorder}`,
                background: COLORS.chipBackground,
                fontSize: 22,
                fontWeight: 600,
                color: COLORS.foreground,
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Geist", data: bold, weight: 700, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
      ],
    }
  );
}
