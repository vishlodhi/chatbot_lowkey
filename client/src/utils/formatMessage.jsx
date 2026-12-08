import { Fragment } from "react";

/**
 * Lightweight markdown renderer for code blocks, inline code, and bold text.
 * Keeps UI clean without adding heavy external dependencies.
 */
function renderInline(text) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={idx} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function FormattedContent({ text, onCopyCode }) {
  if (!text) return null;

  const segments = text.split(/(```[\s\S]*?```)/g);

  return segments.map((segment, index) => {
    if (segment.startsWith("```") && segment.endsWith("```")) {
      const inner = segment.slice(3, -3);
      const firstNewline = inner.indexOf("\n");
      const lang =
        firstNewline !== -1 ? inner.slice(0, firstNewline).trim() || "code" : "code";
      const code =
        firstNewline !== -1 ? inner.slice(firstNewline + 1).trimEnd() : inner.trim();

      return (
        <div key={index} className="code-block">
          <div className="code-block-header">
            <span>{lang}</span>
            <button
              type="button"
              className="copy-code-btn"
              onClick={() => onCopyCode?.(code)}
            >
              Copy
            </button>
          </div>
          <pre>
            <code>{code}</code>
          </pre>
        </div>
      );
    }

    const lines = segment.split("\n");
    return (
      <div key={index} className="text-segment">
        {lines.map((line, lineIdx) => (
          <Fragment key={lineIdx}>
            {renderInline(line)}
            {lineIdx < lines.length - 1 && <br />}
          </Fragment>
        ))}
      </div>
    );
  });
}
