/** The Markdown editor (CodeMirror 6) and its adapter to the plugin's Editor API. */
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap, type Completion, type CompletionContext, type CompletionResult } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { highlightSelectionMatches, search, searchKeymap } from "@codemirror/search";
import { EditorState, type Extension } from "@codemirror/state";
import { drawSelection, dropCursor, EditorView, highlightActiveLine, highlightSpecialChars, keymap, placeholder, rectangularSelection } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { allTags } from "./meta.ts";
import { type App, Editor, type EditorPosition } from "./obsidian.ts";

const style = HighlightStyle.define([
  { tag: t.heading1, fontSize: "1.45em", fontWeight: "700" },
  { tag: t.heading2, fontSize: "1.28em", fontWeight: "700" },
  { tag: t.heading3, fontSize: "1.14em", fontWeight: "650" },
  { tag: [t.heading4, t.heading5, t.heading6], fontWeight: "650" },
  { tag: t.strong, fontWeight: "700" },
  { tag: t.emphasis, fontStyle: "italic" },
  { tag: t.strikethrough, textDecoration: "line-through" },
  { tag: [t.link, t.url], color: "var(--text-accent)" },
  { tag: t.monospace, fontFamily: "var(--font-monospace)", fontSize: "0.92em" },
  { tag: [t.meta, t.processingInstruction, t.contentSeparator], color: "var(--text-faint)" },
  { tag: t.quote, color: "var(--text-muted)" },
  { tag: t.list, color: "var(--text-accent)" },
]);

const theme = EditorView.theme({
  "&": { height: "100%", fontSize: "var(--editor-font-size, 16px)", backgroundColor: "transparent", color: "var(--text-normal)" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-text)", lineHeight: "1.6", overflow: "auto" },
  ".cm-content": { maxWidth: "var(--line-width, 760px)", margin: "0 auto", padding: "28px 24px 40vh", caretColor: "var(--text-normal)" },
  ".cm-line": { padding: "0" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--text-normal)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "var(--text-selection) !important" },
  ".cm-activeLine": { backgroundColor: "var(--background-primary-alt)" },
  ".cm-tooltip": { backgroundColor: "var(--background-secondary)", border: "1px solid var(--background-modifier-border)", borderRadius: "8px", color: "var(--text-normal)" },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "var(--interactive-accent)", color: "var(--text-on-accent)" },
  ".cm-completionDetail": { color: "var(--text-faint)", fontStyle: "normal", marginLeft: "8px" },
  ".cm-panels": { backgroundColor: "var(--background-secondary)", color: "var(--text-normal)" },
  ".cm-searchMatch": { backgroundColor: "var(--text-highlight-bg)" },
  ".cm-placeholder": { color: "var(--text-faint)" },
});

function linkCompletion(app: App, sourcePath: () => string) {
  return (ctx: CompletionContext): CompletionResult | null => {
    const m = ctx.matchBefore(/!?\[\[[^\]\n|#]*$/);
    if (!m) return null;
    const start = m.from + m.text.indexOf("[[") + 2;
    const files = app.vault.getFiles().filter((f) => !f.path.startsWith(".obsidian/"));
    const options: Completion[] = files.map((f) => {
      const name = app.metadataCache.fileToLinktext(f, sourcePath());
      const fm = f.extension === "md" ? app.metadataCache.getFileCache(f)?.frontmatter : undefined;
      return {
        label: name,
        detail: [fm?.title && fm.title !== f.basename ? String(fm.title) : "", f.parent && !f.parent.isRoot() ? f.parent.path : ""].filter(Boolean).join(" · "),
        type: f.extension === "md" ? "text" : "constant",
        boost: f.extension === "md" ? 1 : 0,
        apply: (view, _c, from, to) => {
          const after = view.state.sliceDoc(to, to + 2);
          const insert = name + (after === "]]" ? "" : "]]");
          view.dispatch({ changes: { from, to, insert }, selection: { anchor: from + name.length + 2 } });
        },
      };
    });
    return { from: start, options, validFor: /^[^\]\n|#]*$/ };
  };
}

function fenceCompletion(app: App) {
  return (ctx: CompletionContext): CompletionResult | null => {
    const line = ctx.state.doc.lineAt(ctx.pos);
    const before = line.text.slice(0, ctx.pos - line.from);
    const m = /^(\s*```)([\w-]*)$/.exec(before);
    if (!m) return null;
    const names = [...app.codeBlocks.keys(), "dataview", "base"].sort();
    return { from: line.from + m[1].length, options: names.map((n) => ({ label: n, type: "keyword" })), validFor: /^[\w-]*$/ };
  };
}

function tagCompletion(app: App) {
  return (ctx: CompletionContext): CompletionResult | null => {
    const m = ctx.matchBefore(/(?:^|\s)#[\p{L}\p{N}_/-]*$/u);
    if (!m) return null;
    const tags = new Set<string>();
    for (const f of app.vault.getMarkdownFiles()) for (const tag of allTags(app.metadataCache.getFileCache(f))) tags.add(tag);
    const from = m.from + m.text.indexOf("#");
    return { from, options: [...tags].sort().map((x) => ({ label: x, type: "variable" })), validFor: /^#[\p{L}\p{N}_/-]*$/u };
  };
}

export interface EditorHooks {
  onChange(text: string): void;
  sourcePath(): string;
  extraKeys?: { key: string; run: () => boolean }[];
}

export function createEditor(parent: HTMLElement, app: App, hooks: EditorHooks): EditorView {
  const extensions: Extension[] = [
    highlightSpecialChars(),
    history(),
    drawSelection(),
    dropCursor(),
    EditorState.allowMultipleSelections.of(true),
    indentOnInput(),
    syntaxHighlighting(style),
    bracketMatching(),
    closeBrackets(),
    rectangularSelection(),
    highlightActiveLine(),
    highlightSelectionMatches(),
    search({ top: true }),
    autocompletion({ override: [linkCompletion(app, hooks.sourcePath), fenceCompletion(app), tagCompletion(app)], icons: false }),
    markdown({ base: markdownLanguage }),
    EditorView.lineWrapping,
    placeholder("Start writing… Type [[ to link a note, ``` for a chemistry block."),
    keymap.of([...(hooks.extraKeys ?? []), ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...completionKeymap, indentWithTab]),
    theme,
    EditorView.updateListener.of((u) => {
      if (u.docChanged) hooks.onChange(u.state.doc.toString());
    }),
    EditorView.contentAttributes.of({ spellcheck: "true", "aria-label": "Note text" }),
  ];
  const view = new EditorView({ parent, state: EditorState.create({ doc: "", extensions }) });
  setups.set(view, extensions);
  return view;
}

const setups = new WeakMap<EditorView, Extension[]>();

/** Replaces the whole text without adding an undo step that mixes notes. */
export function setDoc(view: EditorView, text: string, keepCursor = false): void {
  const head = keepCursor ? Math.min(view.state.selection.main.head, text.length) : 0;
  view.setState(EditorState.create({ doc: text, extensions: setups.get(view), selection: { anchor: head } }));
}

export class EditorAdapter extends Editor {
  view: EditorView;
  constructor(view: EditorView) {
    super();
    this.view = view;
  }
  private pos(p: EditorPosition): number {
    const doc = this.view.state.doc;
    const line = doc.line(Math.min(Math.max(p.line, 0), doc.lines - 1) + 1);
    return line.from + Math.min(Math.max(p.ch, 0), line.length);
  }
  private loc(offset: number): EditorPosition {
    const line = this.view.state.doc.lineAt(offset);
    return { line: line.number - 1, ch: offset - line.from };
  }
  getValue(): string {
    return this.view.state.doc.toString();
  }
  setValue(v: string): void {
    this.view.dispatch({ changes: { from: 0, to: this.view.state.doc.length, insert: v } });
  }
  getLine(n: number): string {
    const doc = this.view.state.doc;
    return n >= 0 && n < doc.lines ? doc.line(n + 1).text : "";
  }
  lineCount(): number {
    return this.view.state.doc.lines;
  }
  getCursor(which: "from" | "to" | "head" | "anchor" = "head"): EditorPosition {
    const s = this.view.state.selection.main;
    const o = which === "from" ? s.from : which === "to" ? s.to : which === "anchor" ? s.anchor : s.head;
    return this.loc(o);
  }
  setCursor(pos: EditorPosition | number, ch?: number): void {
    const p = typeof pos === "number" ? { line: pos, ch: ch ?? 0 } : pos;
    this.view.dispatch({ selection: { anchor: this.pos(p) }, scrollIntoView: true });
  }
  getSelection(): string {
    const s = this.view.state.selection.main;
    return this.view.state.sliceDoc(s.from, s.to);
  }
  replaceSelection(text: string): void {
    this.view.dispatch(this.view.state.replaceSelection(text));
    this.view.focus();
  }
  replaceRange(text: string, from: EditorPosition, to?: EditorPosition): void {
    const a = this.pos(from);
    const b = to ? this.pos(to) : a;
    this.view.dispatch({ changes: { from: a, to: b, insert: text } });
  }
  getRange(from: EditorPosition, to: EditorPosition): string {
    return this.view.state.sliceDoc(this.pos(from), this.pos(to));
  }
  focus(): void {
    this.view.focus();
  }
}
