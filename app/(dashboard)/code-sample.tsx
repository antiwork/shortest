import type { CSSProperties } from "react";

// The homepage snippet, highlighted with the colors bright's "dark-plus"
// theme produced. bright compiles WebAssembly at request time, which
// Cloudflare Workers don't allow, so the tokens are static instead.
const KEYWORD = "#C586C0";
const TEXT = "#D4D4D4";
const VARIABLE = "#9CDCFE";
const STRING = "#CE9178";
const FUNCTION = "#DCDCAA";
const CONSTANT = "#4FC1FF";

const lines: [color: string, text: string][][] = [
  [
    [KEYWORD, "import"],
    [TEXT, " { "],
    [VARIABLE, "shortest"],
    [TEXT, " } "],
    [KEYWORD, "from "],
    [STRING, "'@antiwork/shortest'"],
  ],
  [[TEXT, ""]],
  [
    [FUNCTION, "shortest"],
    [TEXT, "("],
    [STRING, "'Login to the app using email and password'"],
    [TEXT, ", {"],
  ],
  [
    [VARIABLE, "  username: process"],
    [TEXT, "."],
    [VARIABLE, "env"],
    [TEXT, "."],
    [CONSTANT, "GITHUB_USERNAME"],
    [TEXT, ","],
  ],
  [
    [VARIABLE, "  password: process"],
    [TEXT, "."],
    [VARIABLE, "env"],
    [TEXT, "."],
    [CONSTANT, "GITHUB_PASSWORD"],
  ],
  [[TEXT, "})"]],
];

export const CodeSample = () => (
  <div
    data-code-theme="dark-plus"
    style={
      {
        color: TEXT,
        borderRadius: 4,
        overflow: "hidden",
        margin: "1em 0",
        colorScheme: "dark",
        "--selection-background": "#264F78",
      } as CSSProperties
    }
  >
    <style>
      {`[data-code-theme] ::selection { background-color: var(--selection-background) }`}
    </style>
    <pre
      style={{
        margin: 0,
        color: TEXT,
        background: "#1E1E1E",
        padding: "1em 0",
        overflow: "auto",
      }}
    >
      <code style={{ display: "block", minWidth: "fit-content" }}>
        {lines.map((tokens, i) => (
          <div key={i} style={{ padding: "0 1em" }}>
            <span>
              {tokens.map(([color, text], j) => (
                <span key={j} style={{ color }}>
                  {text}
                </span>
              ))}
              <br />
            </span>
          </div>
        ))}
      </code>
    </pre>
  </div>
);
