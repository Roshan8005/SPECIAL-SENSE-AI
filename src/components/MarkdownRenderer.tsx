import React, { useEffect, useId, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import mermaid from 'mermaid';

interface MarkdownRendererProps {
  content: string;
}

let mermaidInitialized = false;

const MermaidBlock: React.FC<{ code: string }> = ({ code }) => {
  const uid = useId().replace(/:/g, '_');
  const [svg, setSvg] = useState<string>('');
  const [err, setErr] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!mermaidInitialized) {
      mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'loose' });
      mermaidInitialized = true;
    }
    mermaid
      .render(`mmd_${uid}`, code)
      .then((res) => {
        if (active) {
          setSvg(res.svg);
          setErr('');
        }
      })
      .catch((e) => {
        if (active) setErr(e instanceof Error ? e.message : 'Diagram render error');
      });
    return () => {
      active = false;
    };
  }, [code, uid]);

  if (err) {
    return <CodeBlock language="mermaid" code={code} />;
  }

  return (
    <div className="my-3 rounded-xl border border-slate-700/60 bg-slate-950/90 p-3.5 overflow-x-auto">
      <div className="text-[11px] font-mono uppercase tracking-wider text-indigo-300 mb-2">
        Mermaid Diagram
      </div>
      <div dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
};

const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-slate-700/60 bg-slate-950 text-slate-100 shadow-sm">
      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400">
        <span className="font-mono uppercase tracking-wider">{language || 'text'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-slate-800 text-slate-300 transition-colors"
        >
          {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed font-mono">
        <code>{highlightCode(code)}</code>
      </pre>
    </div>
  );
};

function highlightCode(code: string): React.ReactNode {
  const tokenRegex =
    /(\/\/.*$|#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|import|export|from|if|else|for|while|async|await|try|catch|class|interface|type|def|print|True|False|None)\b|\b\d+(?:\.\d+)?\b)/gm;

  const lines = code.split('\n');
  return lines.map((line, lineIdx) => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    tokenRegex.lastIndex = 0;
    while ((match = tokenRegex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        parts.push(line.slice(lastIndex, match.index));
      }
      const token = match[0];
      let cls = 'text-slate-100';
      if (token.startsWith('//') || token.startsWith('#')) {
        cls = 'text-slate-500 italic';
      } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
        cls = 'text-emerald-300';
      } else if (/^\d/.test(token)) {
        cls = 'text-amber-300';
      } else {
        cls = 'text-sky-300 font-medium';
      }
      parts.push(
        <span key={`${lineIdx}-${match.index}`} className={cls}>
          {token}
        </span>
      );
      lastIndex = match.index + token.length;
    }
    if (lastIndex < line.length) {
      parts.push(line.slice(lastIndex));
    }
    return (
      <React.Fragment key={lineIdx}>
        {parts}
        {lineIdx < lines.length - 1 ? '\n' : null}
      </React.Fragment>
    );
  });
}

function renderInline(text: string): React.ReactNode[] {
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\$[^$\n]+\$|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(text.slice(last, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 rounded bg-slate-500/15 font-mono text-[0.88em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('$') && token.endsWith('$')) {
      nodes.push(
        <span
          key={key++}
          className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 font-serif italic text-[0.95em]"
          title="Math expression"
        >
          {token.slice(1, -1)}
        </span>
      );
    } else if (token.startsWith('[')) {
      const m = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
      if (m) {
        nodes.push(
          <a
            key={key++}
            href={m[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-400 hover:underline"
          >
            {m[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    }
    last = match.index + token.length;
  }
  if (last < text.length) {
    nodes.push(text.slice(last));
  }
  return nodes;
}

function isMarkdownTable(lines: string[]): boolean {
  if (lines.length < 2) return false;
  const header = lines[0].trim();
  const sep = lines[1].trim();
  return header.includes('|') && /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(sep);
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const segments: Array<{ type: 'code' | 'text'; lang?: string; value: string }> = [];
  const fenceRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(content)) !== null) {
    if (match.index > lastIdx) {
      segments.push({ type: 'text', value: content.slice(lastIdx, match.index) });
    }
    segments.push({ type: 'code', lang: match[1] || 'text', value: match[2].replace(/\n$/, '') });
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < content.length) {
    segments.push({ type: 'text', value: content.slice(lastIdx) });
  }

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed break-words">
      {segments.map((seg, idx) => {
        if (seg.type === 'code') {
          if ((seg.lang || '').toLowerCase() === 'mermaid') {
            return <MermaidBlock key={idx} code={seg.value} />;
          }
          return <CodeBlock key={idx} language={seg.lang ?? 'text'} code={seg.value} />;
        }

        const blocks = seg.value
          .replace(/^(#{1,3}\s+[^\n]+)\n(?!\n)/gm, '$1\n\n')
          .split(/\n{2,}/);
        return (
          <React.Fragment key={idx}>
            {blocks.map((block, bIdx) => {
              const trimmed = block.trim();
              if (!trimmed) return null;

              const lines = trimmed.split('\n');

              if (isMarkdownTable(lines)) {
                const headers = parseTableRow(lines[0]);
                const rows = lines.slice(2).map(parseTableRow);
                return (
                  <div key={bIdx} className="my-2 overflow-x-auto rounded-xl border border-slate-700/60">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead className="bg-slate-800/70 text-slate-200">
                        <tr>
                          {headers.map((h, i) => (
                            <th key={i} className="px-3 py-2 font-semibold border-b border-slate-700/60">
                              {renderInline(h)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b border-slate-800/50 last:border-0">
                            {headers.map((_, cIdx) => (
                              <td key={cIdx} className="px-3 py-2 align-top">
                                {renderInline(row[cIdx] ?? '')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              if (lines.every((l) => l.trim().startsWith('> '))) {
                return (
                  <blockquote
                    key={bIdx}
                    className="border-l-3 border-indigo-500/70 pl-3.5 py-1 text-sm opacity-90 bg-indigo-500/5 rounded-r-lg"
                  >
                    {lines.map((l, i) => (
                      <p key={i}>{renderInline(l.trim().slice(2))}</p>
                    ))}
                  </blockquote>
                );
              }

              if (lines.length === 1 && /^#{1,3}\s+/.test(trimmed)) {
                const level = trimmed.match(/^(#{1,3})\s+/)?.[1].length ?? 3;
                const text = trimmed.replace(/^#{1,3}\s+/, '');
                if (level === 1) {
                  return (
                    <h1 key={bIdx} className="text-lg font-bold mt-2">
                      {renderInline(text)}
                    </h1>
                  );
                }
                if (level === 2) {
                  return (
                    <h2 key={bIdx} className="text-base font-semibold mt-2">
                      {renderInline(text)}
                    </h2>
                  );
                }
                return (
                  <h3 key={bIdx} className="text-[15px] font-semibold mt-1.5">
                    {renderInline(text)}
                  </h3>
                );
              }

              if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
                return (
                  <ul key={bIdx} className="list-disc pl-5 space-y-1">
                    {lines.map((l, i) => (
                      <li key={i}>{renderInline(l.trim().replace(/^[-*]\s+/, ''))}</li>
                    ))}
                  </ul>
                );
              }

              if (lines.every((l) => /^\d+\.\s+/.test(l.trim()))) {
                return (
                  <ol key={bIdx} className="list-decimal pl-5 space-y-1">
                    {lines.map((l, i) => (
                      <li key={i}>{renderInline(l.trim().replace(/^\d+\.\s+/, ''))}</li>
                    ))}
                  </ol>
                );
              }

              return (
                <p key={bIdx} className="whitespace-pre-wrap">
                  {renderInline(trimmed)}
                </p>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};
