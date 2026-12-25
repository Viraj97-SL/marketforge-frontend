import type { ReactNode } from "react";

/** Renders **bold** as React elements, never as HTML, because the text comes from a model. */
export function InlineMarkdown({ text }: { text: string }): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    /^\*\*[^*]+\*\*$/.test(part)
      ? <strong key={i} className="font-semibold text-t1">{part.slice(2, -2)}</strong>
      : part,
  );
}

const HEADING = /^#{1,6}\s+/;
const BULLET = /^[-*•]\s+/;
const RULE = /^(?:-{3,}|\*{3,})$/;

/** Shows the small part of Markdown our summaries use: headings, bullets and bold. */
export function SimpleMarkdown({ text }: { text: string }) {
  const lines = text.split("\n").map((line) => line.trim()).filter((line) => line && !RULE.test(line));
  return (
    <div className="space-y-2 text-sm text-t2 leading-relaxed">
      {lines.map((line, i) => {
        if (HEADING.test(line)) {
          return <h4 key={i} className="pt-2 font-semibold text-t1"><InlineMarkdown text={line.replace(HEADING, "")} /></h4>;
        }
        if (BULLET.test(line)) {
          return (
            <div key={i} className="flex gap-2 pl-1">
              <span aria-hidden="true">•</span>
              <p><InlineMarkdown text={line.replace(BULLET, "")} /></p>
            </div>
          );
        }
        return <p key={i}><InlineMarkdown text={line} /></p>;
      })}
    </div>
  );
}
