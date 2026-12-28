import React from "react";

function isSafeHref(raw: string): boolean {
  const url = raw.trim();
  return (
    url.startsWith("https://") ||
    url.startsWith("http://") ||
    (url.startsWith("/") && !url.startsWith("//"))
  );
}

/**
 * Safely parses inline Markdown (bold-italic, bold, italic, strikethrough,
 * inline code, and safe links) into React elements with zero HTML injection.
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const pattern =
    /(\*\*\*[^*\n]+?\*\*\*|___[^_\n]+?___|\*\*[^*\n]+?\*\*|__[^_\n]+?__|~~[^~\n]+?~~|`[^`\n]+?`|\*[^*\n]+?\*|_[^_\s][^_\n]*?_|\b_[^_\n]+?_\b|\[[^\]\n]+?\]\([^)\s]+?\))/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (
      (token.startsWith("***") && token.endsWith("***")) ||
      (token.startsWith("___") && token.endsWith("___"))
    ) {
      nodes.push(
        <strong key={key} className="font-semibold">
          <em className="italic">{renderInline(token.slice(3, -3), key)}</em>
        </strong>
      );
    } else if (
      (token.startsWith("**") && token.endsWith("**")) ||
      (token.startsWith("__") && token.endsWith("__"))
    ) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#0B261E]">
          {renderInline(token.slice(2, -2), key)}
        </strong>
      );
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      nodes.push(
        <del key={key} className="line-through opacity-75">
          {renderInline(token.slice(2, -2), key)}
        </del>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-[#EAF0EC] px-1.5 py-0.5 font-mono text-[11.5px] text-[#0B261E]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (
      (token.startsWith("*") && token.endsWith("*")) ||
      (token.startsWith("_") && token.endsWith("_"))
    ) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), key)}
        </em>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        const external = linkMatch[2].startsWith("http");
        nodes.push(
          <a
            key={key}
            href={linkMatch[2]}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="font-medium text-[#15803D] underline underline-offset-2 hover:text-[#0B261E]"
          >
            {renderInline(linkMatch[1], key)}
          </a>
        );
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(token);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function ChatMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(
        <pre
          key={`code-${i}`}
          className="overflow-x-auto rounded-xl bg-[#0B261E] p-3 font-mono text-[11.5px] leading-relaxed text-[#DCFCE7]"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Blank line
    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="border-[#E2EAE5] my-1.5" />);
      i++;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const sizeClass =
        level === 1
          ? "text-[15px] font-bold"
          : level === 2
            ? "text-[14px] font-bold"
            : "text-[13px] font-semibold";
      blocks.push(
        <p key={`h-${i}`} className={`${sizeClass} text-[#0B261E] pt-0.5`}>
          {renderInline(headingText, `h-${i}`)}
        </p>
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="border-l-2 border-[#15803D] pl-3 italic text-[#4B6358]"
        >
          {renderInline(quoteLines.join(" "), `bq-${i}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^([-*•])\s+/.test(trimmed)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^([-*•])\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^([-*•])\s+/, "");
        items.push(
          <li key={`ul-${i}`} className="leading-relaxed">
            {renderInline(itemText, `ul-${i}`)}
          </li>
        );
        i++;
      }
      blocks.push(
        <ul key={`ulwrap-${i}`} className="list-disc pl-4.5 space-y-1">
          {items}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^\d+\.\s+/, "");
        items.push(
          <li key={`ol-${i}`} className="leading-relaxed">
            {renderInline(itemText, `ol-${i}`)}
          </li>
        );
        i++;
      }
      blocks.push(
        <ol key={`olwrap-${i}`} className="list-decimal pl-4.5 space-y-1">
          {items}
        </ol>
      );
      continue;
    }

    // Standard paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith(">") &&
      !/^([-*•])\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="leading-relaxed">
        {renderInline(paraLines.join("\n"), `p-${i}`).map((node, idx) =>
          typeof node === "string" && node.includes("\n")
            ? node.split("\n").map((part, pIdx, arr) => (
                <React.Fragment key={`${idx}-${pIdx}`}>
                  {part}
                  {pIdx < arr.length - 1 && <br />}
                </React.Fragment>
              ))
            : node
        )}
      </p>
    );
  }

  return <div className="space-y-2 break-words">{blocks}</div>;
}
