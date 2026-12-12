'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import type { Dictionary } from '../../i18n/index.ts';
import type { Language } from '../../types/index.ts';
import { BookTopicIllustration } from '../components/BookTopicIllustration.tsx';

interface ChapterMeta {
  id: string;
  file: string;
  title: { ta: string; en: string };
}

const CHAPTERS: ChapterMeta[] = [
  {
    id: '00',
    file: '00-INDEX-AND-PREFACE.md',
    title: { ta: 'முன்னுரை & பொருளடக்கம்', en: 'Preface & Contents' },
  },
  {
    id: '01',
    file: '01-THE-PROBLEM.md',
    title: { ta: 'வேலியற்ற நிலத்தின் துயரம்', en: 'The Problem' },
  },
  {
    id: '02',
    file: '02-SANGAM-AND-ITTERI.md',
    title: { ta: 'சங்க மரபும் இட்டேரியும்', en: 'Sangam & Itteri' },
  },
  {
    id: '03',
    file: '03-AINTHINAI-ECOLOGY.md',
    title: { ta: 'ஐந்திணை நிலவியல்', en: 'Ainthinai Ecology' },
  },
  {
    id: '04',
    file: '04-LIVING-PHARMACY-AND-ECOSYSTEM.md',
    title: { ta: 'மருந்தகமும் பல்லுயிர்ச் சோலையும்', en: 'Living Pharmacy' },
  },
  {
    id: '05',
    file: '05-CHALLENGES-AND-MITIGATION.md',
    title: { ta: 'சவால்களும் தீர்வுகளும்', en: 'Challenges & Mitigation' },
  },
  {
    id: '06',
    file: '06-ANALYSIS-AND-COMPARISON.md',
    title: { ta: 'ஒப்பீட்டு ஆய்வு', en: 'Analysis & Comparison' },
  },
  {
    id: '07',
    file: '07-CONCLUSION.md',
    title: { ta: 'முடிவுரை', en: 'Conclusion' },
  },
];

// Each chapter is a separate raw-markdown chunk, loaded only when opened.
const CHAPTER_LOADERS: Record<string, () => Promise<string>> = {
  '00-INDEX-AND-PREFACE.md': () =>
    import('../../../book/00-INDEX-AND-PREFACE.md').then((m) => m.default),
  '01-THE-PROBLEM.md': () =>
    import('../../../book/01-THE-PROBLEM.md').then((m) => m.default),
  '02-SANGAM-AND-ITTERI.md': () =>
    import('../../../book/02-SANGAM-AND-ITTERI.md').then((m) => m.default),
  '03-AINTHINAI-ECOLOGY.md': () =>
    import('../../../book/03-AINTHINAI-ECOLOGY.md').then((m) => m.default),
  '04-LIVING-PHARMACY-AND-ECOSYSTEM.md': () =>
    import('../../../book/04-LIVING-PHARMACY-AND-ECOSYSTEM.md').then((m) => m.default),
  '05-CHALLENGES-AND-MITIGATION.md': () =>
    import('../../../book/05-CHALLENGES-AND-MITIGATION.md').then((m) => m.default),
  '06-ANALYSIS-AND-COMPARISON.md': () =>
    import('../../../book/06-ANALYSIS-AND-COMPARISON.md').then((m) => m.default),
  '07-CONCLUSION.md': () =>
    import('../../../book/07-CONCLUSION.md').then((m) => m.default),
};

/* ------------------------------------------------------------------ */
/* Lightweight markdown renderer (headings, quotes, lists, tables,     */
/* emphasis, inline code and links) — no runtime dependency needed.    */
/* ------------------------------------------------------------------ */

interface MarkdownContext {
  chapterIndexForFile: (file: string) => number | undefined;
  onSelectChapter: (index: number) => void;
}

interface RawListItem {
  indent: number;
  ordered: boolean;
  text: string;
}

const CHAPTER_INDEX_BY_FILE = new Map<string, number>(
  CHAPTERS.map((chapter, index) => [chapter.file, index])
);

const INLINE_BASE_RE =
  /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
const LINK_RE = /^\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/;
const EXTERNAL_HREF_RE = /^https?:\/\//i;
const SAFE_HREF_RE = /^(https?:|mailto:)/i;
const CRLF_RE = /\r\n?/g;
const STARTS_BLOCK_A_RE = /^(#{1,6}\s|>|\||```)/;
const STARTS_BLOCK_B_RE = /^([-*+]|\d+\.)\s/;
const HR_RE = /^(-{3,}|\*{3,}|_{3,})$/;
const HEADING_RE = /^(#{1,6})\s+(.*)$/;
const TABLE_SEP_RE = /^\|?\s*:?-{3,}/;
const QUOTE_PREFIX_RE = /^>\s?/;
const LIST_LINE_RE = /^\s*([-*+]|\d+\.)\s+/;
const LIST_CAPTURE_RE = /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
const TAB_RE = /\t/g;
const DIGIT_RE = /\d/;

export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (trimmed.startsWith('#')) return true;
  return SAFE_HREF_RE.test(trimmed);
}

function renderInline(
  text: string,
  keyPrefix: string,
  ctx: MarkdownContext
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Clone precompiled RegExp per call so recursive calls keep independent lastIndex.
  const pattern = new RegExp(INLINE_BASE_RE);
  let lastIndex = 0;
  let index = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-i${index++}`;

    if (token.startsWith('**') || token.startsWith('__')) {
      nodes.push(
        <strong key={key} className="font-bold text-stone-900">
          {renderInline(token.slice(2, -2), key, ctx)}
        </strong>
      );
    } else if (token.startsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[0.85em] text-earth"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const link = LINK_RE.exec(token);
      if (link) {
        const [, label, href] = link;
        const chapterIndex = href.endsWith('.md')
          ? ctx.chapterIndexForFile(href)
          : undefined;
        const labelNode = renderInline(label, key, ctx);
        if (chapterIndex !== undefined) {
          nodes.push(
            <button
              key={key}
              type="button"
              onClick={() => ctx.onSelectChapter(chapterIndex)}
              className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:decoration-brand"
            >
              {labelNode}
            </button>
          );
        } else if (isSafeHref(href)) {
          const external = EXTERNAL_HREF_RE.test(href.trim());
          nodes.push(
            <a
              key={key}
              href={href.trim()}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 hover:decoration-brand"
            >
              {labelNode}
            </a>
          );
        } else {
          nodes.push(
            <span key={key} className="text-ink-muted">
              {labelNode}
            </span>
          );
        }
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(
        <em key={key} className="italic text-stone-700">
          {renderInline(token.slice(1, -1), key, ctx)}
        </em>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function parseTableRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function renderList(
  items: RawListItem[],
  keyPrefix: string,
  ctx: MarkdownContext
): React.ReactNode {
  const groups: React.ReactNode[] = [];
  let i = 0;
  let group = 0;

  while (i < items.length) {
    const ordered = items[i].ordered;
    const listItems: React.ReactNode[] = [];

    while (i < items.length && items[i].ordered === ordered) {
      const item = items[i];
      i += 1;
      const children: RawListItem[] = [];
      while (i < items.length && items[i].indent > item.indent) {
        children.push(items[i]);
        i += 1;
      }
      const itemKey = `${keyPrefix}-l${group}-${i}`;
      listItems.push(
        <li key={itemKey} className="pl-1">
          {renderInline(item.text, itemKey, ctx)}
          {children.length > 0 && renderList(children, `${itemKey}-child`, ctx)}
        </li>
      );
    }

    groups.push(
      ordered ? (
        <ol key={`${keyPrefix}-ol${group}`} className="my-3 list-decimal space-y-1.5 pl-6">
          {listItems}
        </ol>
      ) : (
        <ul key={`${keyPrefix}-ul${group}`} className="my-3 list-disc space-y-1.5 pl-6">
          {listItems}
        </ul>
      )
    );
    group += 1;
  }

  return <>{groups}</>;
}

function startsBlock(line: string): boolean {
  return (
    STARTS_BLOCK_A_RE.test(line) ||
    STARTS_BLOCK_B_RE.test(line) ||
    HR_RE.test(line)
  );
}

function renderMarkdown(markdown: string, ctx: MarkdownContext): React.ReactNode {
  const lines = markdown.replace(CRLF_RE, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (line.startsWith('```')) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre
          key={`b${key++}`}
          className="my-4 overflow-x-auto rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs leading-relaxed text-stone-800"
        >
          <code>{code.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (HR_RE.test(line)) {
      blocks.push(<hr key={`b${key++}`} className="my-6 border-stone-200" />);
      i += 1;
      continue;
    }

    // Heading
    const heading = HEADING_RE.exec(line);
    if (heading) {
      const level = heading[1].length;
      const content = renderInline(heading[2], `h${key}`, ctx);
      const className =
        level === 1
          ? 'mt-2 mb-4 text-xl sm:text-2xl font-bold tracking-tight text-stone-900 leading-snug'
          : level === 2
            ? 'mt-8 mb-3 border-l-4 border-brand pl-3 text-lg sm:text-xl font-bold text-stone-900 leading-snug'
            : level === 3
              ? 'mt-6 mb-2 text-base font-bold text-brand'
              : 'mt-5 mb-2 text-sm font-bold text-stone-800';
      blocks.push(
        React.createElement(
          `h${level}`,
          { key: `b${key++}`, className },
          content
        )
      );
      i += 1;
      continue;
    }

    // Table
    if (
      line.startsWith('|') &&
      i + 1 < lines.length &&
      TABLE_SEP_RE.test(lines[i + 1].trim())
    ) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(lines[i]);
        i += 1;
      }
      const header = parseTableRow(rows[0]);
      const body = rows.slice(2).map(parseTableRow);
      blocks.push(
        <div key={`b${key++}`} className="my-5 overflow-x-auto rounded-xl border border-stone-200">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="bg-surface-muted">
              <tr>
                {header.map((cell, cellIndex) => (
                  <th
                    key={cellIndex}
                    scope="col"
                    className="border-b border-stone-200 px-3 py-2 font-bold text-stone-800"
                  >
                    {renderInline(cell, `th${cellIndex}`, ctx)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row, rowIndex) => (
                <tr key={rowIndex} className="odd:bg-white even:bg-surface/60">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="border-b border-stone-100 px-3 py-2 align-top leading-relaxed text-stone-700"
                    >
                      {renderInline(cell, `td${rowIndex}-${cellIndex}`, ctx)}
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

    // Blockquote
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(QUOTE_PREFIX_RE, ''));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`b${key++}`}
          className="my-4 rounded-r-xl border-l-4 border-turmeric bg-amber-50/60 px-4 py-3 text-sm leading-relaxed text-stone-700"
        >
          {quoteLines
            .filter((quoteLine) => quoteLine.length > 0)
            .map((quoteLine, quoteIndex) => (
              <p key={quoteIndex} className={quoteIndex > 0 ? 'mt-2' : undefined}>
                {renderInline(quoteLine, `q${quoteIndex}`, ctx)}
              </p>
            ))}
        </blockquote>
      );
      continue;
    }

    // List
    if (LIST_LINE_RE.test(raw)) {
      const items: RawListItem[] = [];
      while (i < lines.length && LIST_LINE_RE.test(lines[i])) {
        const item = LIST_CAPTURE_RE.exec(lines[i]);
        if (!item) break;
        items.push({
          indent: item[1].replace(TAB_RE, '  ').length,
          ordered: DIGIT_RE.test(item[2]),
          text: item[3],
        });
        i += 1;
      }
      blocks.push(<div key={`b${key++}`}>{renderList(items, `l${key}`, ctx)}</div>);
      continue;
    }

    // Paragraph
    const paragraph: string[] = [];
    while (i < lines.length) {
      const candidate = lines[i].trim();
      if (!candidate || startsBlock(candidate)) break;
      paragraph.push(candidate);
      i += 1;
    }
    if (paragraph.length > 0) {
      blocks.push(
        <p
          key={`b${key++}`}
          className="my-3 text-sm sm:text-[15px] leading-relaxed text-stone-700"
        >
          {renderInline(paragraph.join(' '), `p${key}`, ctx)}
        </p>
      );
    }
  }

  return <>{blocks}</>;
}

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */

interface BookScreenProps {
  lang: Language;
  t: Dictionary;
  format: (template: string, vars?: Record<string, string | number>) => string;
}

export const BookScreen: React.FC<BookScreenProps> = ({ lang, t, format }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [chapterTexts, setChapterTexts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const contentRef = useRef<HTMLElement>(null);

  const activeChapter = CHAPTERS[activeIndex];
  const activeText = chapterTexts[activeChapter.file];

  useEffect(() => {
    if (activeText) {
      setLoading(false);
      return;
    }

    const loader = CHAPTER_LOADERS[activeChapter.file];
    if (!loader) {
      setFailed(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setFailed(false);

    loader()
      .then((text) => {
        if (!cancelled) {
          setChapterTexts((prev) => ({ ...prev, [activeChapter.file]: text }));
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeChapter.file, activeText, reloadToken]);

  const goToChapter = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, index));
    setActiveIndex(clamped);
    setMenuOpen(false);
    contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const chapterIndexForFile = useCallback((file: string) => {
    const name = file.split('/').pop();
    return name ? CHAPTER_INDEX_BY_FILE.get(name) : undefined;
  }, []);

  const markdownContext = useMemo<MarkdownContext>(
    () => ({ chapterIndexForFile, onSelectChapter: goToChapter }),
    [chapterIndexForFile, goToChapter]
  );

  const renderedChapter = useMemo(
    () => (activeText ? renderMarkdown(activeText, markdownContext) : null),
    [activeText, markdownContext]
  );

  const renderChapterButtons = (compact: boolean) => (
    <ol className={compact ? 'mt-2 space-y-1' : 'mt-1 space-y-1'}>
      {CHAPTERS.map((chapter, index) => {
        const active = index === activeIndex;
        return (
          <li key={chapter.id}>
            <button
              type="button"
              onClick={() => goToChapter(index)}
              aria-current={active ? 'page' : undefined}
              className={`tactile-press flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs sm:text-sm transition-colors ${
                active
                  ? 'bg-brand/10 font-bold text-brand'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              }`}
            >
              <span
                className={`mt-0.5 inline-flex h-5 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                  active
                    ? 'bg-brand text-white'
                    : 'bg-stone-100 text-stone-500'
                }`}
                aria-hidden="true"
              >
                {chapter.id}
              </span>
              <span className="leading-snug">{chapter.title[lang]}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="max-w-3xl">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-earth">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          {t.book.subtitle}
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {t.book.title}
        </h1>
      </header>

      <div className="mt-6 gap-8 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-3">
            <h2 className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-stone-500">
              {t.book.chaptersHeading}
            </h2>
            {renderChapterButtons(false)}
          </div>
        </aside>

        <section
          ref={contentRef}
          aria-label={t.book.contentAria}
          className="min-w-0 scroll-mt-24"
        >
          {/* Mobile chapter selector */}
          <div className="mb-4 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              className="tactile-press flex w-full items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-left text-sm font-semibold text-stone-800"
            >
              <span className="min-w-0 truncate">
                {activeChapter.id} · {activeChapter.title[lang]}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-stone-500 transition-transform ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {menuOpen && (
              <div className="mt-2 rounded-xl border border-stone-200 bg-white p-2">
                {renderChapterButtons(true)}
              </div>
            )}
          </div>

          <BookTopicIllustration topic={activeChapter.id} />

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-500">
            {format(t.book.chapterCount, {
              current: activeIndex + 1,
              total: CHAPTERS.length,
            })}
          </p>

          {loading && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-6 text-sm text-stone-600"
            >
              <Loader2 className="h-4 w-4 animate-spin text-brand" aria-hidden="true" />
              {t.book.loading}
            </div>
          )}

          {failed && !loading && !activeText && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-5 text-sm text-red-800">
              <p>{t.book.errorLoading}</p>
              <button
                type="button"
                onClick={() => setReloadToken((token) => token + 1)}
                className="mt-3 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:border-red-500"
              >
                {t.book.retry}
              </button>
            </div>
          )}

          {!loading && renderedChapter && (
            <article className="max-w-none">{renderedChapter}</article>
          )}

          <nav
            aria-label={t.book.chaptersHeading}
            className="mt-10 flex items-center justify-between gap-3 border-t border-stone-200 pt-5"
          >
            <button
              type="button"
              onClick={() => goToChapter(activeIndex - 1)}
              disabled={activeIndex === 0}
              className="tactile-press inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              {t.book.prevChapter}
            </button>
            <button
              type="button"
              onClick={() => goToChapter(activeIndex + 1)}
              disabled={activeIndex === CHAPTERS.length - 1}
              className="tactile-press inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              {t.book.nextChapter}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </section>
      </div>
    </main>
  );
};
