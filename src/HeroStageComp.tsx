import type { ReactNode } from "react";

import { useTran } from "./lang/langHelpers";

/*
 * The landing page's hero: what the congregation sees, and the windows that
 * put it there.
 *
 * The screen came first and its reasoning is unchanged -- see `ScreenComp`
 * below. What was missing beside it was the app itself. A visitor looking at a
 * lit screen has no way to tell whether the thing on offer is the projector,
 * the slide, or the software.
 *
 * So the screen now has the app under it, and the app is TWO windows, not one
 * -- which is the fact this drawing exists to carry. `open-worship-app-dt`
 * ships `presenter.html` and `reader.html` as separate entry points, and the
 * presenter's own header has detached-window tabs for Slide Editor and Bible
 * Reader. Someone who only ever sees the presenter thinks this is presentation
 * software; half of what it is, is a place to sit and read. So both are drawn,
 * side by side, and both are working: a slide is on air in one, a passage is
 * being marked up in the other.
 *
 * Side by side rather than one window turning between the two states. A single
 * frame that swapped its contents would say these are two modes of one window,
 * which is not true and is not how the app is used -- a church runs them on
 * two screens at once, the operator on one and whoever is reading on the
 * other. Two frames say that; one frame cannot.
 *
 * Drawn, not screenshotted, for four reasons. A screenshot of either window is
 * a megabyte; it is frozen in whatever theme and language the author's machine
 * happened to be in; it dates the day the layout moves; and it cannot move.
 * These are a few kilobytes each, take every colour from the site's own tokens
 * -- so they follow the theme picker in the header exactly as the real windows
 * do -- and they animate, which is the only way to show the one thing a still
 * frame cannot: somebody is working in there.
 *
 * They contain no words. Every label in the real windows is a bar of ink here,
 * which is what keeps the drawings honest in Khmer -- a screenshot is a lie in
 * every locale but the one it was taken in -- and keeps a hundred strings out
 * of the dictionary that no reader would ever have needed. The two `<title>`s
 * are the only language in the file, and they are what a screen reader
 * announces.
 */

/*
 * The hero's one line of copy, and the reason the hero is what it is -- see
 * `ScreenComp`. Psalm 150:6 is this project's own verse: it is what the footer
 * signs off with, and `PSA.150.6` is what the desktop app's placeholder logo
 * says. Reusing it costs the hero no new English and, for the verse itself, no
 * new translation.
 */
export const HOUSE_VERSE = "Let every thing that hath breath praise the LORD. Praise ye the LORD.";
export const HOUSE_VERSE_REF = "Psalm 150:6";

const PRESENTER_TITLE =
  "The Open Worship app's presenter window, with the slide that is live on" +
  " the screen marked.";

const READER_TITLE =
  "The Open Worship app's Bible reader, with passages open side by side and" +
  " a phrase being marked in one of them.";

/*
 * The hero.
 *
 * Not a screenshot of the console. A screenshot shows a visitor the panel
 * layout of software they have not installed yet; this shows them the one
 * thing they have already seen from a pew -- the app's OUTPUT, on the surface
 * the whole room is facing. So it is a real 16:9 box, it stays dark in both
 * themes because a projected screen is dark in any room, and the type inside
 * scales with the box rather than with the page, which is what presentation
 * software does to a slide.
 *
 * `<figure>` / `<blockquote>` / `<figcaption>` rather than divs, because that
 * is honestly what this is: a quotation with its attribution. It then reads
 * correctly to a screen reader and needs no `aria-hidden` apology.
 */
function ScreenComp() {
  return (
    <figure className="app-screen-stage">
      <div className="app-screen">
        <blockquote className="app-screen-slide">{HOUSE_VERSE}</blockquote>
        <figcaption className="app-screen-ref">{HOUSE_VERSE_REF}</figcaption>
      </div>
    </figure>
  );
}

/* ==========================================================================
 * Geometry
 *
 * Every number below is in the SVG's own units (a 560 x 250 viewBox). Both
 * views share the window frame, the header strip and the three column
 * positions -- they are the same application -- and diverge inside those
 * columns, which is exactly how the real two windows relate.
 *
 * Named constants wherever one measurement depends on another. The whole
 * drawing is a single grid, and nudging a column by hand is how a drawing like
 * this quietly comes apart.
 * ========================================================================== */

const BODY_TOP = 36;

const ROW_HEIGHT = 16;
const ROW_STEP = 20;

const LEFT_X = 14;
const LEFT_W = 124;
const MID_X = 146;
const RIGHT_X = 410;
const RIGHT_W = 136;

/* -- The presenter's slide grid -------------------------------------------- */

const TILE_W = 124;
const TILE_H = 70;
const TILE_GAP = 8;
const TILE_X2 = MID_X + TILE_W + TILE_GAP;
const TILE_Y1 = 58;
const TILE_Y2 = TILE_Y1 + TILE_H + TILE_GAP;

const MINI_Y = 160;
const MINI_H = 76;

const DOC_ROWS_Y = 56;
const LYRIC_ROWS_Y = 160;

const VERSE_X = RIGHT_X + 8;
const VERSE_Y = 74;
const VERSE_STEP = 10;

/* -- The reader's panels --------------------------------------------------- */

const PASSAGE_Y = 54;
/** The Khmer column: one passage, full height, its own script. */
const PASSAGE_A_X = MID_X;
const PASSAGE_A_W = 124;
/** The two stacked English/Aramaic panels beside it. */
const PASSAGE_B_X = MID_X + PASSAGE_A_W + TILE_GAP;
const PASSAGE_B_W = 124;
const PASSAGE_B_H = 100;
const PASSAGE_C_Y = PASSAGE_Y + PASSAGE_B_H + 6;

const READ_LINE_STEP = 10;
const READ_LINE_H = 4;

/** The verse-number grid at the top of a passage. */
const CHIP_W = 9;
const CHIP_H = 7;
const CHIP_PITCH = 11;
const CHIP_X = PASSAGE_B_X + 6;

const ENTRY_H = 26;
const ENTRY_STEP = 28;

/* ==========================================================================
 * Data
 * ========================================================================== */

type RowType = {
  /**
   * Width of the row's label bar. Varying these is the whole difference
   * between a list of different things and a striped pattern.
   */
  width: number;
  /** The one document that is on the screen right now. */
  isLive?: boolean;
};

const DOCUMENT_ROWS: RowType[] = [
  { width: 74 },
  { width: 88, isLive: true },
  { width: 62 },
  { width: 80 },
];

const LYRIC_ROWS: RowType[] = [
  { width: 56 },
  { width: 70 },
  { width: 48 },
  { width: 76 },
];

/* The reader's own left column: the bibles it has open, and the notes kept
 * against them. Same shape as the presenter's lists, because it is the same
 * control. */
const READER_BIBLE_ROWS: RowType[] = [
  { width: 82 },
  { width: 66 },
  { width: 74 },
  { width: 58 },
];

const READER_NOTE_ROWS: RowType[] = [
  { width: 54 },
  { width: 88 },
  { width: 46 },
  { width: 70 },
];

/*
 * A passage, line by line. `hasNumber` puts a verse number in front of the
 * line -- the app sets those in green, and it is the one mark that makes a
 * block of bars read as scripture rather than as a paragraph.
 */
type VerseLineType = { width: number; hasNumber?: boolean };

/** The presenter's Bible-and-Notes panel: a short passage in a narrow column. */
const VERSE_LINES: VerseLineType[] = [
  { width: 114, hasNumber: true },
  { width: 120 },
  { width: 120 },
  { width: 114, hasNumber: true },
  { width: 120 },
  { width: 76 },
];

/** What the selection turns up. The second one is the answer to it. */
const XREF_CHIPS = [
  { x: RIGHT_X, width: 42 },
  { x: 456, width: 38 },
  { x: 498, width: 48 },
];

/** The reader's tall column. Sixteen lines is what a chapter looks like. */
const PASSAGE_A_LINES: VerseLineType[] = [
  { width: 106, hasNumber: true },
  { width: 112 },
  { width: 108 },
  { width: 112 },
  { width: 96 },
  { width: 106, hasNumber: true },
  { width: 112 },
  { width: 104 },
  { width: 112 },
  { width: 88 },
  { width: 106, hasNumber: true },
  { width: 112 },
  { width: 110 },
  { width: 100 },
  { width: 112 },
  { width: 64 },
];

/*
 * The third panel is a right-to-left script -- the app will happily show one
 * beside the other two, which is the whole point of tiling passages. Drawn
 * from the right edge in, because that is the only thing about a line of
 * Aramaic a drawing at this size can actually say.
 */
const PASSAGE_C_LINES: VerseLineType[] = [
  { width: 100, hasNumber: true },
  { width: 106 },
  { width: 94, hasNumber: true },
  { width: 108 },
  { width: 72 },
];

/*
 * The lines of the focused passage. The middle three are under a highlighter,
 * which is the reader's own moving part -- see `app-reader-wipe` in `App.css`.
 */
const PASSAGE_B_LINES = [112, 112, 112, 74];
const PASSAGE_B_MARKED = [1, 2, 3];

/*
 * The names and places the app finds in whatever you are reading, each with
 * its references. This panel is why the reader is not just a text viewer.
 */
type EntryType = { nameWidth: number; refWidth: number; descWidth: number };

const READER_NAME_ENTRIES: EntryType[] = [
  { nameWidth: 42, refWidth: 24, descWidth: 104 },
  { nameWidth: 50, refWidth: 20, descWidth: 92 },
  { nameWidth: 38, refWidth: 26, descWidth: 108 },
];

const READER_PLACE_ENTRIES: EntryType[] = [
  { nameWidth: 46, refWidth: 22, descWidth: 100 },
  { nameWidth: 40, refWidth: 24, descWidth: 88 },
];

type TabType = { x: number; width: number; isActive?: boolean };

/*
 * `Documents / Lyrics / Bibles / Foreground` across the slide grid, and
 * `Colors / Images / Videos ... Audios` across the background picker.
 * Positions are written out rather than accumulated: a tab strip is read left
 * to right, and so is this.
 */
const SLIDE_TABS: TabType[] = [
  { x: MID_X, width: 54, isActive: true },
  { x: 204, width: 40 },
  { x: 248, width: 38 },
  { x: 290, width: 52 },
  { x: 352, width: 50 },
];

const BACKGROUND_TABS: TabType[] = [
  { x: MID_X, width: 40, isActive: true },
  { x: 190, width: 40 },
  { x: 234, width: 38 },
  { x: 352, width: 50 },
];

/* The reader's tab strip is the passages it has open at once. */
const PASSAGE_TABS: TabType[] = [
  { x: MID_X, width: 70 },
  { x: 220, width: 70 },
  { x: 294, width: 70, isActive: true },
  { x: 370, width: 14 },
  { x: 388, width: 14 },
];

/*
 * The app's colour picker is a real grid of swatches, and it is the one place
 * in this drawing where a literal colour is correct: these are a user's slide
 * colours, not the site's chrome, so they must NOT follow the theme. Same
 * reasoning as the screen staying dark in both themes.
 */
const SWATCHES = [
  "#ffffff",
  "#ff2bbf",
  "#22c55e",
  "#facc15",
  "#166534",
  "#ef4444",
  "#a855f7",
  "#991b1b",
  "#8a8a00",
  "#1d4ed8",
];

/** The three lines of the verse that is up -- at tile size, and at thumbnail
 * size in the mini screen. Fractions of the slide, never widths, so one
 * constant describes both. */
const LIVE_SLIDE_LINES = [0.78, 0.86, 0.6];

/* ==========================================================================
 * Shared parts
 * ========================================================================== */

/** A panel's title bar, with the app's `+` button at its right edge. */
function PanelHeadComp({
  x,
  y,
  width,
  titleWidth,
}: {
  x: number;
  y: number;
  width: number;
  titleWidth: number;
}) {
  return (
    <>
      <rect
        className="app-console-panel"
        x={x}
        y={y}
        width={width}
        height={14}
        rx={4}
      />
      <rect
        className="app-console-bar"
        x={x + 6}
        y={y + 4.5}
        width={titleWidth}
        height={5}
        rx={2.5}
      />
      <rect
        className="app-console-glyph"
        x={x + width - 12}
        y={y + 3}
        width={8}
        height={8}
        rx={2}
      />
    </>
  );
}

/** A list of files: type mark, name, and the app's little status dot. */
function ListRowsComp({
  x,
  y,
  width,
  rows,
}: {
  x: number;
  y: number;
  width: number;
  rows: RowType[];
}) {
  return (
    <>
      {rows.map((row, index) => {
        const rowY = y + index * ROW_STEP;
        return (
          <g key={rowY}>
            <rect
              className="app-console-row"
              x={x}
              y={rowY}
              width={width}
              height={ROW_HEIGHT}
              rx={4}
            />
            <rect
              className="app-console-glyph"
              x={x + 5}
              y={rowY + 4}
              width={8}
              height={8}
              rx={2}
            />
            <rect
              className="app-console-bar"
              x={x + 17}
              y={rowY + 5.5}
              width={row.width}
              height={5}
              rx={2.5}
            />
            <circle
              className={
                row.isLive ? "app-console-live-dot" : "app-console-idle-dot"
              }
              cx={x + width - 7}
              cy={rowY + 8}
              r={3}
            />
          </g>
        );
      })}
    </>
  );
}

function TabStripComp({
  tabs,
  y,
  height,
}: {
  tabs: TabType[];
  y: number;
  height: number;
}) {
  return (
    <>
      {tabs.map((tab) => {
        return (
          <rect
            key={tab.x}
            className={
              tab.isActive ? "app-console-pill-active" : "app-console-pill"
            }
            x={tab.x}
            y={y}
            width={tab.width}
            height={height}
            rx={3}
          />
        );
      })}
    </>
  );
}

/*
 * The window's own header, identical in both drawings except for which
 * detached-window tab is lit -- and that one difference is what says which of
 * the two you are looking at, without a word of label. Left to right: Slide
 * Editor, Bible Reader, the Bible Lookup button (the one accent-coloured
 * control in the real header), settings and help.
 */
function WindowHeadComp({ activeIndex }: { activeIndex: number }) {
  return (
    <>
      <rect
        className={
          activeIndex === 0 ? "app-console-pill-active" : "app-console-pill"
        }
        x={16}
        y={13}
        width={52}
        height={12}
        rx={3}
      />
      <rect
        className={
          activeIndex === 1 ? "app-console-pill-active" : "app-console-pill"
        }
        x={74}
        y={13}
        width={44}
        height={12}
        rx={3}
      />
      <rect
        className="app-console-pill-accent"
        x={232}
        y={12}
        width={96}
        height={14}
        rx={4}
      />
      <circle className="app-console-idle-dot" cx={522} cy={19} r={5} />
      <circle className="app-console-idle-dot" cx={538} cy={19} r={5} />
    </>
  );
}

/*
 * One window: the frame, the hairline under the header, the header itself, and
 * whatever that window puts in its body. Both drawings are the same size and
 * the same shape on purpose -- they are two windows of one application, and
 * drawing them at different scales would say they were not.
 */
function WindowShellComp({
  title,
  activeIndex,
  className,
  children,
}: {
  title: string;
  activeIndex: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      className={"app-console" + (className === undefined ? "" : " " + className)}
      viewBox="0 0 560 250"
      role="img"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <rect
        className="app-console-window"
        x={6}
        y={6}
        width={548}
        height={238}
        rx={10}
      />
      <line className="app-console-rule" x1={6} y1={32} x2={554} y2={32} />
      <WindowHeadComp activeIndex={activeIndex} />
      {children}
    </svg>
  );
}

/**
 * Lines of scripture: a bar per line, a green verse number in front of the
 * ones that start one. `isRtl` hangs the whole line off the right edge
 * instead.
 */
function PassageLinesComp({
  x,
  y,
  lines,
  width,
  isRtl,
}: {
  x: number;
  y: number;
  lines: VerseLineType[];
  /** The column's usable width; only `isRtl` needs it, to find the right edge. */
  width: number;
  isRtl?: boolean;
}) {
  return (
    <>
      {lines.map((line, index) => {
        const lineY = y + index * READ_LINE_STEP;
        const numberX = isRtl ? x + width - 4 : x;
        const barX = isRtl
          ? x + width - (line.hasNumber ? 8 : 0) - line.width
          : x + (line.hasNumber ? 6 : 0);
        return (
          <g key={lineY}>
            {line.hasNumber ? (
              <rect
                className="app-console-verse-num"
                x={numberX}
                y={lineY - 0.5}
                width={4}
                height={4}
                rx={1}
              />
            ) : null}
            <rect
              className="app-console-bar"
              x={barX}
              y={lineY}
              width={line.width}
              height={READ_LINE_H}
              rx={2}
            />
          </g>
        );
      })}
    </>
  );
}

/*
 * Lines of text on a slide, centred as a block -- which is how presentation
 * software sets a verse, and the only way this reads as one at 124 units wide.
 */
function SlideLinesComp({
  x,
  y,
  width,
  height,
  lines,
  barHeight,
  gap,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  lines: number[];
  barHeight: number;
  gap: number;
}) {
  const blockHeight = lines.length * barHeight + (lines.length - 1) * gap;
  const startY = y + (height - blockHeight) / 2;
  return (
    <>
      {lines.map((fraction, index) => {
        const barWidth = width * fraction;
        return (
          <rect
            key={index}
            className="app-console-slide-ink"
            x={x + (width - barWidth) / 2}
            y={startY + index * (barHeight + gap)}
            width={barWidth}
            height={barHeight}
            rx={barHeight / 2}
          />
        );
      })}
    </>
  );
}

/*
 * The dashed magenta border the app draws around whatever is live. Reproduced
 * here for the same reason the swatches are literal colours: it belongs to the
 * thing being depicted, not to this site. See the `--app-on-air` note in
 * `appTheme.css`.
 */
function OnAirFrameComp({
  x,
  y,
  width,
  height,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
}) {
  return (
    <rect
      className="app-console-on-air"
      x={x}
      y={y}
      width={width}
      height={height}
      rx={3}
    />
  );
}

/* ==========================================================================
 * View one: the presenter
 * ========================================================================== */

function PresenterConsoleComp() {
  const tran = useTran();
  return (
    <WindowShellComp title={tran(PRESENTER_TITLE)} activeIndex={0}>
      <defs>
        {/* The one media background in the slide grid. A lit sky, because
         * that is what a worship background usually is. */}
        <linearGradient id="app-console-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0b1b2e" />
          <stop offset="100%" stopColor="#173a56" />
        </linearGradient>
        {/* The travelling highlight inside it: transparent at both ends, so it
         * has no edge of its own to give the trick away. */}
        <linearGradient id="app-console-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="app-console-media-clip">
          <rect x={MID_X} y={TILE_Y1} width={TILE_W} height={TILE_H} rx={3} />
        </clipPath>
      </defs>

      {/* -- Left: documents and lyrics ------------------------------------ */}
      <PanelHeadComp x={LEFT_X} y={BODY_TOP} width={LEFT_W} titleWidth={44} />
      <ListRowsComp
        x={LEFT_X}
        y={DOC_ROWS_Y}
        width={LEFT_W}
        rows={DOCUMENT_ROWS}
      />
      <PanelHeadComp x={LEFT_X} y={140} width={LEFT_W} titleWidth={34} />
      <ListRowsComp
        x={LEFT_X}
        y={LYRIC_ROWS_Y}
        width={LEFT_W}
        rows={LYRIC_ROWS}
      />
      {/*
       * Somebody is going down the list for the next item while the verse
       * stays on the screen. That is the split this app exists for -- the
       * operator's window is not the congregation's screen -- and it is
       * exactly what a still frame of the console cannot say.
       */}
      <rect
        className="app-console-cursor"
        x={LEFT_X}
        y={DOC_ROWS_Y}
        width={LEFT_W}
        height={ROW_HEIGHT}
        rx={4}
      />

      {/* -- Middle: the slide grid ---------------------------------------- */}
      <TabStripComp tabs={SLIDE_TABS} y={BODY_TOP} height={14} />

      {/* A media background, drifting. The app cycles wallpapers on its own,
       * so this is the tile that is allowed to breathe. */}
      <rect
        x={MID_X}
        y={TILE_Y1}
        width={TILE_W}
        height={TILE_H}
        rx={3}
        fill="url(#app-console-sky)"
      />
      <g clipPath="url(#app-console-media-clip)">
        <polygon
          className="app-console-ray"
          points={[
            [MID_X + 18, TILE_Y1],
            [MID_X + 46, TILE_Y1],
            [MID_X + 8, TILE_Y1 + TILE_H],
            [MID_X - 12, TILE_Y1 + TILE_H],
          ].join(" ")}
        />
        <polygon
          className="app-console-ray"
          points={[
            [MID_X + 62, TILE_Y1],
            [MID_X + 76, TILE_Y1],
            [MID_X + 40, TILE_Y1 + TILE_H],
            [MID_X + 28, TILE_Y1 + TILE_H],
          ].join(" ")}
        />
        {/* Parked clear of the tile's left edge; the sweep in `App.css` is
         * what carries it across and back. */}
        <rect
          className="app-console-sheen"
          x={MID_X - 78}
          y={TILE_Y1}
          width={70}
          height={TILE_H}
          fill="url(#app-console-sheen)"
        />
      </g>
      <polygon
        className="app-console-play"
        points={[
          [MID_X + 9, TILE_Y1 + TILE_H - 17],
          [MID_X + 21, TILE_Y1 + TILE_H - 11],
          [MID_X + 9, TILE_Y1 + TILE_H - 5],
        ].join(" ")}
      />

      {/* The live slide. The same three lines as the mini screen on the right
       * and as the big screen beside this drawing -- that rhyme is the point. */}
      <rect
        className="app-console-tile"
        x={TILE_X2}
        y={TILE_Y1}
        width={TILE_W}
        height={TILE_H}
        rx={3}
      />
      <SlideLinesComp
        x={TILE_X2}
        y={TILE_Y1}
        width={TILE_W}
        height={TILE_H}
        lines={LIVE_SLIDE_LINES}
        barHeight={5}
        gap={5}
      />
      <rect
        className="app-console-slide-ref"
        x={TILE_X2 + TILE_W - 26}
        y={TILE_Y1 + TILE_H - 9}
        width={20}
        height={3}
        rx={1.5}
      />
      <OnAirFrameComp x={TILE_X2} y={TILE_Y1} width={TILE_W} height={TILE_H} />

      {/* A hymn: shorter lines, centred, no reference. */}
      <rect
        className="app-console-tile"
        x={MID_X}
        y={TILE_Y2}
        width={TILE_W}
        height={TILE_H}
        rx={3}
      />
      <SlideLinesComp
        x={MID_X}
        y={TILE_Y2}
        width={TILE_W}
        height={TILE_H}
        lines={[0.62, 0.74, 0.68, 0.5]}
        barHeight={4}
        gap={4}
      />

      {/* Two translations side by side -- the app's parallel Bible display,
       * which is a whole feature and is unmistakable as a shape. */}
      <rect
        className="app-console-tile"
        x={TILE_X2}
        y={TILE_Y2}
        width={TILE_W}
        height={TILE_H}
        rx={3}
      />
      {[0, 1].map((column) => {
        const columnX = TILE_X2 + 8 + column * 58;
        return (
          <g key={column}>
            {[0, 1, 2, 3].map((line) => {
              return (
                <rect
                  key={line}
                  className="app-console-slide-ink"
                  x={columnX}
                  y={TILE_Y2 + 17 + line * 9}
                  width={line === 3 ? 34 : 50}
                  height={4}
                  rx={2}
                />
              );
            })}
          </g>
        );
      })}
      <line
        className="app-console-slide-rule"
        x1={TILE_X2 + 62}
        y1={TILE_Y2 + 12}
        x2={TILE_X2 + 62}
        y2={TILE_Y2 + TILE_H - 12}
      />

      {/* The service clock, where the app keeps it: over the corner of the
       * grid. It runs down and starts again, because that is what it does. */}
      <circle className="app-console-timer-track" cx={152} cy={200} r={9} />
      <circle className="app-console-timer" cx={152} cy={200} r={9} />
      <rect
        className="app-console-timer-crown"
        x={150}
        y={188}
        width={4}
        height={3}
        rx={1}
      />

      {/* The background picker: colours, images, videos, audio. */}
      <TabStripComp tabs={BACKGROUND_TABS} y={212} height={12} />
      {SWATCHES.map((color, index) => {
        return (
          <rect
            key={color}
            className="app-console-swatch"
            x={MID_X + index * 13}
            y={228}
            width={10}
            height={9}
            rx={2}
            fill={color}
          />
        );
      })}
      <rect
        className="app-console-row"
        x={290}
        y={227}
        width={112}
        height={11}
        rx={3}
      />

      {/* -- Right: the passage in hand, and the mirror of the screen -------
       *
       * The app calls this column "Bible and Notes". It is the short version
       * of the whole second window -- a lookup field, verse numbers, a phrase
       * under a selection, and the cross references it turns up -- kept here
       * because the operator needs the text within reach while the service is
       * running, not in another window.
       */}
      <PanelHeadComp x={RIGHT_X} y={BODY_TOP} width={RIGHT_W} titleWidth={38} />
      <rect
        className="app-console-row"
        x={RIGHT_X}
        y={54}
        width={RIGHT_W}
        height={14}
        rx={4}
      />
      <rect
        className="app-console-bar-dim"
        x={RIGHT_X + 8}
        y={58.5}
        width={82}
        height={5}
        rx={2.5}
      />
      <rect
        className="app-console-glyph"
        x={RIGHT_X + 118}
        y={57}
        width={8}
        height={8}
        rx={2}
      />

      {/*
       * The selection, under the line it covers and grown from that line's
       * left edge -- somebody dragging across a phrase. It is `--app-accent`
       * and deliberately not the magenta a few units above it: in this design
       * system selection is not liveness, and highlighting a verse to study it
       * does not put it in front of the congregation.
       */}
      <rect
        className="app-console-highlight"
        x={VERSE_X}
        y={VERSE_Y + 2 * VERSE_STEP - 3}
        width={120}
        height={10}
        rx={2}
      />
      <PassageLinesComp
        x={VERSE_X}
        y={VERSE_Y}
        width={120}
        lines={VERSE_LINES}
      />

      {/* The cross references that phrase brought back. */}
      {XREF_CHIPS.map((chip, index) => {
        const isHit = index === 1;
        return (
          <g
            key={chip.x}
            className={isHit ? "app-console-xref-hit" : undefined}
          >
            <rect
              className={isHit ? "app-console-pill-active" : "app-console-row"}
              x={chip.x}
              y={134}
              width={chip.width}
              height={10}
              rx={3}
            />
            <rect
              className="app-console-verse-num"
              x={chip.x + 4}
              y={137}
              width={10}
              height={4}
              rx={2}
            />
            <rect
              className="app-console-bar-dim"
              x={chip.x + 18}
              y={137}
              width={chip.width - 24}
              height={4}
              rx={2}
            />
          </g>
        );
      })}

      {/* The app's screen-state badges, on the strip it keeps them on above
       * the mini screen: background, slide, bible, foreground. Three are lit,
       * because three of them are carrying something. */}
      {[0, 1, 2, 3].map((index) => {
        return (
          <rect
            key={index}
            className={
              index === 3 ? "app-console-pill" : "app-console-pill-active"
            }
            x={RIGHT_X + 4 + index * 23}
            y={148}
            width={20}
            height={10}
            rx={2}
          />
        );
      })}
      <circle
        className="app-console-live-dot"
        cx={RIGHT_X + 116}
        cy={153}
        r={4}
      />

      {/*
       * The mini screen: the operator's copy of what the room is looking at.
       * Same three lines and same reference as the big screen beside this
       * drawing, same dashed magenta frame as the tile above -- one slide, in
       * three places, which is the fact the whole hero is trying to hand over.
       */}
      <rect
        className="app-console-tile"
        x={RIGHT_X}
        y={MINI_Y}
        width={RIGHT_W}
        height={MINI_H}
        rx={3}
      />
      <SlideLinesComp
        x={RIGHT_X}
        y={MINI_Y}
        width={RIGHT_W}
        height={MINI_H}
        lines={LIVE_SLIDE_LINES}
        barHeight={5}
        gap={5}
      />
      <rect
        className="app-console-slide-ref"
        x={RIGHT_X + RIGHT_W - 30}
        y={MINI_Y + MINI_H - 10}
        width={22}
        height={3}
        rx={1.5}
      />
      <OnAirFrameComp x={RIGHT_X} y={MINI_Y} width={RIGHT_W} height={MINI_H} />
      {/* The app's casting badge, in the corner it keeps it: three arcs, one
       * behind the other, saying this preview is going somewhere. */}
      {[5, 9, 13].map((radius, index) => {
        const originX = RIGHT_X + 8;
        const originY = MINI_Y + 8;
        return (
          <path
            key={radius}
            className={"app-console-arc app-console-arc-" + (index + 1)}
            d={
              "M " +
              originX +
              " " +
              (originY + radius) +
              " A " +
              radius +
              " " +
              radius +
              " 0 0 1 " +
              (originX + radius) +
              " " +
              originY
            }
          />
        );
      })}
    </WindowShellComp>
  );
}

/* ==========================================================================
 * View two: the Bible reader
 *
 * `reader.html` is its own window and looks nothing like the presenter: no
 * slide grid, no background picker, no screen. Passages tile across the middle
 * -- as many as you open, in as many translations and scripts -- with the
 * focused one ringed, and the app reads the names and places out of whatever
 * is in front of you into the right-hand column.
 *
 * The moving part here is the highlighter going across three lines of the
 * focused passage, one after another. That is what studying looks like, and it
 * is the reason this view exists in the hero at all.
 * ========================================================================== */

function ReaderEntriesComp({
  y,
  entries,
  hitIndex,
}: {
  y: number;
  entries: EntryType[];
  /** The one the passage just turned up. */
  hitIndex?: number;
}) {
  return (
    <>
      {entries.map((entry, index) => {
        const entryY = y + index * ENTRY_STEP;
        return (
          <g
            key={entryY}
            className={index === hitIndex ? "app-reader-hit" : undefined}
          >
            <rect
              className={
                index === hitIndex
                  ? "app-console-pill-active"
                  : "app-console-row"
              }
              x={RIGHT_X}
              y={entryY}
              width={RIGHT_W}
              height={ENTRY_H}
              rx={3}
            />
            <circle
              className="app-console-idle-dot"
              cx={RIGHT_X + 9}
              cy={entryY + 9}
              r={3.5}
            />
            <rect
              className="app-console-bar"
              x={RIGHT_X + 16}
              y={entryY + 6}
              width={entry.nameWidth}
              height={5}
              rx={2.5}
            />
            <rect
              className="app-console-verse-num"
              x={RIGHT_X + 22 + entry.nameWidth}
              y={entryY + 6.5}
              width={entry.refWidth}
              height={4}
              rx={2}
            />
            <rect
              className="app-console-bar-dim"
              x={RIGHT_X + 16}
              y={entryY + 17}
              width={entry.descWidth}
              height={4}
              rx={2}
            />
          </g>
        );
      })}
    </>
  );
}

function ReaderConsoleComp() {
  const tran = useTran();
  return (
    <WindowShellComp
      title={tran(READER_TITLE)}
      activeIndex={1}
      className="app-console-second"
    >
      {/* -- Left: the bibles open, and the notes kept against them --------- */}
      <PanelHeadComp x={LEFT_X} y={BODY_TOP} width={LEFT_W} titleWidth={40} />
      <ListRowsComp
        x={LEFT_X}
        y={DOC_ROWS_Y}
        width={LEFT_W}
        rows={READER_BIBLE_ROWS}
      />
      <PanelHeadComp x={LEFT_X} y={140} width={LEFT_W} titleWidth={52} />
      <ListRowsComp
        x={LEFT_X}
        y={LYRIC_ROWS_Y}
        width={LEFT_W}
        rows={READER_NOTE_ROWS}
      />

      {/* -- Middle: the passages, tiled ------------------------------------ */}
      {/* Every passage you have open at once, and the two arrows that step
       * through them. */}
      <TabStripComp tabs={PASSAGE_TABS} y={BODY_TOP} height={14} />

      {/* One passage in its own script, running the full height of the
       * window. Khmer, in the app this was drawn from. */}
      <rect
        className="app-console-panel"
        x={PASSAGE_A_X}
        y={PASSAGE_Y}
        width={PASSAGE_A_W}
        height={12}
        rx={3}
      />
      <rect
        className="app-console-bar"
        x={PASSAGE_A_X + 6}
        y={PASSAGE_Y + 3.5}
        width={54}
        height={5}
        rx={2.5}
      />
      <PassageLinesComp
        x={PASSAGE_A_X + 6}
        y={PASSAGE_Y + 20}
        width={PASSAGE_A_W - 12}
        lines={PASSAGE_A_LINES}
      />

      {/* The focused passage. Version chip, reference, the verse-number grid
       * the app puts across the top, a section heading, and the text. */}
      <rect
        className="app-console-panel"
        x={PASSAGE_B_X}
        y={PASSAGE_Y}
        width={PASSAGE_B_W}
        height={12}
        rx={3}
      />
      <rect
        className="app-console-pill-accent"
        x={PASSAGE_B_X + 4}
        y={PASSAGE_Y + 2}
        width={18}
        height={8}
        rx={2}
      />
      <rect
        className="app-console-bar"
        x={PASSAGE_B_X + 28}
        y={PASSAGE_Y + 3.5}
        width={52}
        height={5}
        rx={2.5}
      />
      {[0, 1].map((row) => {
        return (
          <g key={row}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((column) => {
              const isCurrent = row === 0 && column === 4;
              return (
                <rect
                  key={column}
                  className={
                    isCurrent
                      ? "app-console-verse-chip-current app-reader-hit"
                      : "app-console-verse-chip"
                  }
                  x={CHIP_X + column * CHIP_PITCH}
                  y={PASSAGE_Y + 16 + row * (CHIP_H + 3)}
                  width={CHIP_W}
                  height={CHIP_H}
                  rx={1.5}
                />
              );
            })}
          </g>
        );
      })}
      <rect
        className="app-console-heading"
        x={CHIP_X}
        y={PASSAGE_Y + 38}
        width={72}
        height={6}
        rx={3}
      />
      {PASSAGE_B_LINES.map((width, index) => {
        return (
          <rect
            key={index}
            className="app-console-bar"
            x={CHIP_X}
            y={PASSAGE_Y + 50 + index * READ_LINE_STEP}
            width={width}
            height={READ_LINE_H}
            rx={2}
          />
        );
      })}
      {/*
       * The highlighter, going across three lines one after another. Each
       * stroke grows from the line's own left edge, and they are staggered --
       * which is the difference between somebody marking a passage and three
       * rectangles appearing.
       */}
      {PASSAGE_B_MARKED.map((lineIndex, order) => {
        return (
          <rect
            key={lineIndex}
            className={"app-reader-wipe app-reader-wipe-" + (order + 1)}
            x={CHIP_X}
            y={PASSAGE_Y + 48 + lineIndex * READ_LINE_STEP}
            width={PASSAGE_B_LINES[lineIndex]}
            height={8}
            rx={2}
          />
        );
      })}
      <rect
        className="app-console-focus"
        x={PASSAGE_B_X}
        y={PASSAGE_Y}
        width={PASSAGE_B_W}
        height={PASSAGE_B_H}
        rx={3}
      />

      {/* And a third, right to left, under the other two. */}
      <rect
        className="app-console-panel"
        x={PASSAGE_B_X}
        y={PASSAGE_C_Y}
        width={PASSAGE_B_W}
        height={12}
        rx={3}
      />
      <rect
        className="app-console-pill-accent"
        x={PASSAGE_B_X + 4}
        y={PASSAGE_C_Y + 2}
        width={22}
        height={8}
        rx={2}
      />
      <rect
        className="app-console-bar"
        x={PASSAGE_B_X + 32}
        y={PASSAGE_C_Y + 3.5}
        width={48}
        height={5}
        rx={2.5}
      />
      <PassageLinesComp
        x={PASSAGE_B_X + 6}
        y={PASSAGE_C_Y + 18}
        width={PASSAGE_B_W - 12}
        lines={PASSAGE_C_LINES}
        isRtl
      />

      {/* -- Right: the names and places found in what you are reading ------ */}
      <PanelHeadComp x={RIGHT_X} y={BODY_TOP} width={RIGHT_W} titleWidth={56} />
      {/* The passage these belong to. */}
      <rect
        className="app-console-pill-active"
        x={RIGHT_X}
        y={54}
        width={RIGHT_W}
        height={12}
        rx={3}
      />
      <rect
        className="app-console-bar-dim"
        x={RIGHT_X + 4}
        y={72}
        width={34}
        height={4}
        rx={2}
      />
      <ReaderEntriesComp y={80} entries={READER_NAME_ENTRIES} hitIndex={0} />
      <rect
        className="app-console-bar-dim"
        x={RIGHT_X + 4}
        y={170}
        width={44}
        height={4}
        rx={2}
      />
      <ReaderEntriesComp y={178} entries={READER_PLACE_ENTRIES} />
    </WindowShellComp>
  );
}

/* ==========================================================================
 * The stage
 * ========================================================================== */

export default function HeroStageComp() {
  return (
    <div className="app-hero-stage">
      <ScreenComp />
      {/*
       * One row, both windows, in the order a service runs: the operator on
       * the left, whoever is reading on the right. They stack below `md`,
       * where two of them side by side would each be too small for a row to
       * still read as a row.
       */}
      <div className="app-console-row">
        <PresenterConsoleComp />
        <ReaderConsoleComp />
      </div>
    </div>
  );
}
