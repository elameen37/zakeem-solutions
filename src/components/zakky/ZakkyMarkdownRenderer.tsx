import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Check, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface ZakkyMarkdownRendererProps {
  content: string;
  isDark: boolean;
  onNavigate?: () => void;
}

/**
 * Strict URL sanitizer — allows only https:, http:, mailto:, or safe relative '/' paths.
 * Blocks javascript:, data:, vbscript:, file:, and protocol-relative // injection.
 */
export function sanitizeMarkdownUrl(rawUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Reject control characters and whitespace tricks
  const normalized = trimmed.replace(/[\u0000-\u001F\u007F\s]+/g, "");
  const lower = normalized.toLowerCase();

  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:") ||
    lower.startsWith("file:") ||
    lower.startsWith("//")
  ) {
    return null;
  }

  if (
    lower.startsWith("https://") ||
    lower.startsWith("http://") ||
    lower.startsWith("mailto:") ||
    (trimmed.startsWith("/") && !trimmed.startsWith("//"))
  ) {
    return trimmed;
  }

  return null;
}

const CodeBlock: React.FC<{ language: string; code: string; isDark: boolean }> = ({
  language,
  code,
  isDark,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className={cn(
        "my-2.5 rounded-xl overflow-hidden border text-[11px] sm:text-xs font-mono",
        isDark
          ? "bg-[#040e1d] border-white/15 text-slate-100"
          : "bg-slate-900 border-slate-700 text-slate-100"
      )}
    >
      <div className="px-3 py-1.5 bg-white/5 border-b border-white/10 flex items-center justify-between text-[10px] text-slate-300">
        <span className="uppercase tracking-wider">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 text-slate-200 transition-colors cursor-pointer"
          aria-label="Copy code block"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
};

/**
 * Pure React inline Markdown tokenizer (Zero dangerouslySetInnerHTML).
 * Supports inline code, links, bold, italics, and strikethrough safely.
 */
function renderInline(
  text: string,
  isDark: boolean,
  keyPrefix: string,
  onNavigate?: () => void
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /(`[^`]+`)|(\[([^\]]+)\]\(([^)]+)\))|(\*\*([^*]+)\*\*)|(__([^_]+)__)|(\*([^*]+)\*)|(_([^_]+)_)|(~~([^~]+)~~)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${tokenIdx++}`;

    if (match[1]) {
      // Inline code
      const codeText = match[1].slice(1, -1);
      nodes.push(
        <code
          key={key}
          className={cn(
            "px-1.5 py-0.5 rounded font-mono text-[0.9em]",
            isDark
              ? "bg-white/10 text-amber-200 border border-white/10"
              : "bg-slate-200/80 text-slate-900 border border-slate-300/70"
          )}
        >
          {codeText}
        </code>
      );
    } else if (match[2]) {
      // Link [label](url)
      const label = match[3];
      const safeUrl = sanitizeMarkdownUrl(match[4]);
      if (!safeUrl) {
        // Unsafe URL scheme blocked -> render as inert plain text
        nodes.push(<span key={key}>{label}</span>);
      } else if (safeUrl.startsWith("/")) {
        nodes.push(
          <Link
            key={key}
            to={safeUrl}
            onClick={onNavigate}
            className={cn(
              "underline underline-offset-2 font-medium transition-colors",
              isDark ? "text-[#f59e0b] hover:text-amber-200" : "text-[#c26300] hover:text-[#e57804]"
            )}
          >
            {label}
          </Link>
        );
      } else {
        nodes.push(
          <a
            key={key}
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex items-center gap-0.5 underline underline-offset-2 font-medium transition-colors",
              isDark ? "text-[#f59e0b] hover:text-amber-200" : "text-[#c26300] hover:text-[#e57804]"
            )}
          >
            <span>{label}</span>
            <ExternalLink className="w-3 h-3 inline shrink-0" />
          </a>
        );
      }
    } else if (match[5] || match[7]) {
      const boldText = match[6] || match[8];
      nodes.push(
        <strong
          key={key}
          className={cn("font-bold", isDark ? "text-white" : "text-slate-950")}
        >
          {renderInline(boldText, isDark, `${key}-b`, onNavigate)}
        </strong>
      );
    } else if (match[9] || match[11]) {
      const italicText = match[10] || match[12];
      nodes.push(
        <em key={key} className="italic">
          {renderInline(italicText, isDark, `${key}-i`, onNavigate)}
        </em>
      );
    } else if (match[13]) {
      nodes.push(
        <del key={key} className="line-through opacity-75">
          {match[14]}
        </del>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = trimmed
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

/**
 * Secure, pure-React Markdown renderer for ZakkyAI responses.
 * Supports streaming partial content, headings, nested lists, blockquotes,
 * fenced code blocks with Copy, horizontal rules, responsive tables, and safe links.
 * Strictly blocks raw HTML execution and unsafe URL schemes.
 */
export const ZakkyMarkdownRenderer: React.FC<ZakkyMarkdownRendererProps> = ({
  content,
  isDark,
  onNavigate,
}) => {
  if (!content) return null;

  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. Blank line
    if (!trimmed) {
      i++;
      continue;
    }

    // 2. Fenced code block ```lang
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith("```")) {
        i++;
      }
      blocks.push(
        <CodeBlock
          key={`b-${blockKey++}`}
          language={lang}
          code={codeLines.join("\n")}
          isDark={isDark}
        />
      );
      continue;
    }

    // 3. Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr
          key={`b-${blockKey++}`}
          className={cn("my-3 border-t", isDark ? "border-white/15" : "border-slate-300")}
        />
      );
      i++;
      continue;
    }

    // 4. Headings (# to ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const headingClasses = cn(
        "font-bold tracking-tight mt-2.5 mb-1",
        isDark ? "text-white" : "text-slate-950",
        level === 1 && "text-base",
        level === 2 && "text-sm sm:text-[15px]",
        level >= 3 && "text-xs sm:text-sm"
      );
      blocks.push(
        <div key={`b-${blockKey++}`} role="heading" aria-level={level + 2} className={headingClasses}>
          {renderInline(headingText, isDark, `h-${blockKey}`, onNavigate)}
        </div>
      );
      i++;
      continue;
    }

    // 5. Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={`b-${blockKey++}`}
          className={cn(
            "my-2 pl-3 py-1 border-l-2 italic text-xs sm:text-sm",
            isDark
              ? "border-[#e57804] bg-white/5 text-slate-200 rounded-r-lg"
              : "border-[#e57804] bg-slate-200/50 text-slate-700 rounded-r-lg"
          )}
        >
          {renderInline(quoteLines.join(" "), isDark, `q-${blockKey}`, onNavigate)}
        </blockquote>
      );
      continue;
    }

    // 6. Markdown Table
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(lines[i]);
      i += 2; // Skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={`b-${blockKey++}`}
          className={cn(
            "my-2.5 overflow-x-auto rounded-lg border",
            isDark ? "border-white/15" : "border-slate-300"
          )}
        >
          <table className="w-full text-left text-[11px] sm:text-xs border-collapse">
            <thead className={isDark ? "bg-white/10 text-white" : "bg-slate-200/80 text-slate-900"}>
              <tr>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-2.5 py-1.5 font-semibold whitespace-nowrap">
                    {renderInline(h, isDark, `th-${blockKey}-${hIdx}`, onNavigate)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={cn("divide-y", isDark ? "divide-white/10" : "divide-slate-200")}>
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={cn(
                        "px-2.5 py-1.5 align-top",
                        isDark ? "text-slate-200" : "text-slate-800"
                      )}
                    >
                      {renderInline(cell, isDark, `td-${blockKey}-${rIdx}-${cIdx}`, onNavigate)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // 7. Lists (Unordered & Ordered, including nested indentation)
    const isUl = /^\s*[-*+]\s+/.test(line);
    const isOl = /^\s*\d+\.\s+/.test(line);
    if (isUl || isOl) {
      const ordered = isOl;
      const items: { indent: number; text: string }[] = [];
      while (
        i < lines.length &&
        ((ordered && /^\s*\d+\.\s+/.test(lines[i])) ||
          (!ordered && /^\s*[-*+]\s+/.test(lines[i])) ||
          /^\s{2,}[-*+]\s+/.test(lines[i]) ||
          /^\s{2,}\d+\.\s+/.test(lines[i]))
      ) {
        const rawLine = lines[i];
        const leadingSpaces = rawLine.match(/^(\s*)/)?.[1].length || 0;
        const itemText = rawLine.trim().replace(/^([-*+]|\d+\.)\s+/, "");
        items.push({ indent: Math.min(Math.floor(leadingSpaces / 2), 3), text: itemText });
        i++;
      }

      const ListTag = ordered ? "ol" : "ul";
      blocks.push(
        <ListTag
          key={`b-${blockKey++}`}
          className={cn(
            "my-1.5 space-y-1 pl-4",
            ordered ? "list-decimal" : "list-disc"
          )}
        >
          {items.map((item, idx) => (
            <li
              key={idx}
              style={item.indent > 0 ? { marginLeft: `${item.indent * 14}px` } : undefined}
              className="leading-relaxed"
            >
              {renderInline(item.text, isDark, `li-${blockKey}-${idx}`, onNavigate)}
            </li>
          ))}
        </ListTag>
      );
      continue;
    }

    // 8. Paragraph
    const paraLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith(">") &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }

    blocks.push(
      <p key={`b-${blockKey++}`} className="my-1.5 first:mt-0 last:mb-0 leading-relaxed">
        {renderInline(paraLines.join(" "), isDark, `p-${blockKey}`, onNavigate)}
      </p>
    );
  }

  return <div className="space-y-1 break-words">{blocks}</div>;
};
