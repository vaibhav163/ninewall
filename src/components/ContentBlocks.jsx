import React from "react";

// Renders admin-added content blocks — the flexible sections the team can
// ADD to a project page, an area page or the About page from the admin
// panel (heading + multi-paragraph text + bullet list, all optional).
// Blocks are cleaned on the server and filtered again here: a block with
// no heading, no text and no bullets renders nothing, and an empty list
// renders nothing at all — so pages without blocks stay exactly as built.
//
// Pass `position` to render only the blocks placed at that spot on the
// page (pages render one <ContentBlocks> per position anchor, so a new
// section can sit in the middle of a page, not only at the end). A block
// with no position counts as "end" — matching blocks saved before
// positions existed. Without a `position` prop, all blocks render.
export default function ContentBlocks({ blocks, position }) {
  const list = (Array.isArray(blocks) ? blocks : []).filter(
    (b) =>
      b &&
      (String(b.heading || "").trim() ||
        String(b.body || "").trim() ||
        (Array.isArray(b.bullets) && b.bullets.some((x) => String(x).trim()))) &&
      (position === undefined || (b.position || "end") === position)
  );
  if (!list.length) return null;
  return (
    <>
      {list.map((b, i) => (
        <div key={i}>
          {String(b.heading || "").trim() && <h2>{b.heading}</h2>}
          {String(b.body || "")
            .split(/\n\s*\n/)
            .map((para) => para.trim())
            .filter(Boolean)
            .map((para, j) => (
              <p key={j}>
                {para.split("\n").map((line, k) => (
                  <React.Fragment key={k}>
                    {k > 0 && <br />}
                    {line}
                  </React.Fragment>
                ))}
              </p>
            ))}
          {Array.isArray(b.bullets) && b.bullets.some((x) => String(x).trim()) && (
            <ul>
              {b.bullets
                .filter((x) => String(x).trim())
                .map((x, k) => (
                  <li key={k}>{x}</li>
                ))}
            </ul>
          )}
        </div>
      ))}
    </>
  );
}
