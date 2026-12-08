/** Decimal-comma formatting (UI is Spanish); deterministic on server and client. */
export const fmt = (x: number, d = 2) =>
  Number.isFinite(x) ? x.toFixed(d).replace(".", ",") : "—";

/** Per unit → percentage string. */
export const pct = (x: number, d = 2) =>
  Number.isFinite(x) ? `${fmt(x * 100, d)} %` : "—";

/** Radians → degrees string. */
export const deg = (rad: number, d = 1) => `${fmt((rad * 180) / Math.PI, d)}°`;

/** Like `fmt`, but safe inside KaTeX (a bare comma gets a space after it in math mode). */
export const texNum = (x: number, d = 2) => fmt(x, d).replace(",", "{,}");

/** Like `fmt`, but drops trailing zeros ("10", "1,592"): avoids "10,000" reading as ten thousand. */
export const fmtTrim = (x: number, d = 3) =>
  Number.isFinite(x)
    ? fmt(Number(x.toFixed(d)), d)
        .replace(/(,\d*?)0+$/, "$1")
        .replace(/,$/, "")
    : "—";
