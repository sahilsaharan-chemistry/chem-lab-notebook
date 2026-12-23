/** Small dialogs, a context menu and download helpers for the website shell. */
import { type App, Modal, Setting, SuggestModal } from "./obsidian.ts";
import { icon } from "./icons.ts";

/** Asks for one line of text. Resolves null when cancelled. */
export function promptText(app: App, title: string, opts: { label?: string; value?: string; placeholder?: string; action?: string; desc?: string; select?: "all" | "name" } = {}): Promise<string | null> {
  return new Promise((resolve) => {
    let done = false;
    const m = new (class extends Modal {
      onOpen() {
        this.setTitle(title);
        let input!: HTMLInputElement;
        const s = new Setting(this.contentEl).setName(opts.label ?? "Name").addText((t) => {
          t.setValue(opts.value ?? "").setPlaceholder(opts.placeholder ?? "");
          input = t.inputEl;
        });
        if (opts.desc) s.setDesc(opts.desc);
        const submit = () => {
          done = true;
          this.close();
          resolve(input.value.trim() || null);
        };
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && !e.isComposing) {
            e.preventDefault();
            submit();
          }
        });
        new Setting(this.contentEl).addButton((b) => b.setButtonText(opts.action ?? "OK").setCta().onClick(submit));
        window.setTimeout(() => {
          input.focus();
          if (opts.select === "name") input.setSelectionRange(0, (opts.value ?? "").replace(/\.[^.]+$/, "").length);
          else input.select();
        }, 0);
      }
      onClose() {
        if (!done) resolve(null);
      }
    })(app);
    m.open();
  });
}

export function confirmDialog(app: App, title: string, message: string, action = "OK", danger = false): Promise<boolean> {
  return new Promise((resolve) => {
    let done = false;
    const m = new (class extends Modal {
      onOpen() {
        this.setTitle(title);
        this.contentEl.createEl("p", { text: message });
        new Setting(this.contentEl)
          .addButton((b) =>
            b.setButtonText("Cancel").onClick(() => {
              this.close();
            }),
          )
          .addButton((b) => {
            b.setButtonText(action).onClick(() => {
              done = true;
              this.close();
              resolve(true);
            });
            if (danger) b.setWarning();
            else b.setCta();
            window.setTimeout(() => b.buttonEl.focus(), 0);
          });
      }
      onClose() {
        if (!done) resolve(false);
      }
    })(app);
    m.open();
  });
}

/** Picks one of several strings. */
export function chooseOne(app: App, items: string[], placeholder: string): Promise<string | null> {
  return new Promise((resolve) => {
    let chosen = false;
    const m = new (class extends SuggestModal<string> {
      getSuggestions(q: string) {
        const ql = q.toLowerCase();
        return items.filter((i) => i.toLowerCase().includes(ql));
      }
      renderSuggestion(v: string, el: HTMLElement) {
        el.setText(v);
      }
      onChooseSuggestion(v: string) {
        chosen = true;
        resolve(v);
      }
      onClose() {
        if (!chosen) window.setTimeout(() => resolve(null), 0);
      }
    })(app);
    m.setPlaceholder(placeholder);
    m.open();
  });
}

export interface MenuItem {
  title: string;
  icon?: string;
  danger?: boolean;
  action: () => unknown;
}

let openMenu: HTMLElement | null = null;
function closeMenu(): void {
  openMenu?.remove();
  openMenu = null;
}
document.addEventListener("click", closeMenu);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});
window.addEventListener("blur", closeMenu);

/** A context menu at the pointer or under an element. */
export function showMenu(items: (MenuItem | "-")[], at: MouseEvent | HTMLElement): void {
  closeMenu();
  const menu = document.body.createDiv({ cls: "nb-menu", attr: { role: "menu" } });
  for (const it of items) {
    if (it === "-") {
      menu.createDiv("nb-menu-sep");
      continue;
    }
    const b = menu.createEl("button", { cls: it.danger ? "nb-menu-item is-danger" : "nb-menu-item", attr: { role: "menuitem", type: "button" } });
    b.innerHTML = it.icon ? icon(it.icon, 16) : "";
    b.createSpan({ text: it.title });
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      closeMenu();
      void it.action();
    });
  }
  openMenu = menu;
  const r = at instanceof HTMLElement ? at.getBoundingClientRect() : { left: at.clientX, bottom: at.clientY, right: at.clientX };
  const w = menu.offsetWidth;
  const h = menu.offsetHeight;
  let x = at instanceof HTMLElement ? r.right - w : r.left;
  let y = r.bottom + 4;
  x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
  if (y + h > window.innerHeight - 8) y = Math.max(8, (at instanceof HTMLElement ? (at as HTMLElement).getBoundingClientRect().top : y) - h - 4);
  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
  (menu.querySelector("button") as HTMLButtonElement | null)?.focus();
  menu.addEventListener("keydown", (e) => {
    const buttons = [...menu.querySelectorAll<HTMLButtonElement>("button")];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") buttons[(i + 1) % buttons.length]?.focus();
    else if (e.key === "ArrowUp") buttons[(i - 1 + buttons.length) % buttons.length]?.focus();
    else return;
    e.preventDefault();
  });
}

export function downloadBlob(name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function debounce<A extends unknown[]>(fn: (...a: A) => void, ms: number): ((...a: A) => void) & { cancel(): void } {
  let t: number | undefined;
  const f = (...a: A) => {
    window.clearTimeout(t);
    t = window.setTimeout(() => fn(...a), ms);
  };
  f.cancel = () => window.clearTimeout(t);
  return f;
}
