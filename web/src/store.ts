/**
 * Where the notebook's files live. Both kinds use the browser's File System API:
 * - "folder": a folder on this computer the user picked (Edge, Chrome; shared with Obsidian),
 * - "browser": the browser's private storage for this site (every modern browser).
 */

export interface Entry {
  path: string;
  kind: "file" | "folder";
  mtime: number;
  size: number;
}

export type StoreKind = "folder" | "browser";

export class Store {
  readonly kind: StoreKind;
  readonly name: string;
  readonly root: FileSystemDirectoryHandle;
  private dirs = new Map<string, FileSystemDirectoryHandle>();

  constructor(root: FileSystemDirectoryHandle, kind: StoreKind, name: string) {
    this.root = root;
    this.kind = kind;
    this.name = name;
  }

  private static split(path: string): string[] {
    return path.split("/").filter((p) => p && p !== ".");
  }

  private async dir(path: string, create = false): Promise<FileSystemDirectoryHandle> {
    const parts = Store.split(path);
    let cur = this.root;
    let sofar = "";
    for (const p of parts) {
      sofar = sofar ? `${sofar}/${p}` : p;
      const cached = this.dirs.get(sofar);
      if (cached) {
        cur = cached;
        continue;
      }
      cur = await cur.getDirectoryHandle(p, { create });
      this.dirs.set(sofar, cur);
    }
    return cur;
  }

  private async fileHandle(path: string, create = false): Promise<FileSystemFileHandle> {
    const parts = Store.split(path);
    const name = parts.pop();
    if (!name) throw new Error("No file name");
    const d = await this.dir(parts.join("/"), create);
    return d.getFileHandle(name, { create });
  }

  /** Every file and folder, skipping hidden ones (.obsidian, .trash, .git) unless asked. */
  async list(includeHidden = false): Promise<Entry[]> {
    const out: Entry[] = [];
    const walk = async (dir: FileSystemDirectoryHandle, prefix: string) => {
      const kids: [string, FileSystemHandle][] = [];
      for await (const [name, h] of (dir as unknown as { entries(): AsyncIterable<[string, FileSystemHandle]> }).entries()) kids.push([name, h]);
      await Promise.all(
        kids.map(async ([name, h]) => {
          if ((!includeHidden && name.startsWith(".")) || name === "node_modules" || name === ".trash" || name === ".git") return;
          const path = prefix ? `${prefix}/${name}` : name;
          if (h.kind === "directory") {
            this.dirs.set(path, h as FileSystemDirectoryHandle);
            out.push({ path, kind: "folder", mtime: 0, size: 0 });
            await walk(h as FileSystemDirectoryHandle, path);
          } else {
            const f = await (h as FileSystemFileHandle).getFile();
            out.push({ path, kind: "file", mtime: f.lastModified, size: f.size });
          }
        }),
      );
    };
    if (!includeHidden) this.dirs.clear();
    await walk(this.root, "");
    return out;
  }

  async exists(path: string): Promise<boolean> {
    return (await this.stat(path)) !== null;
  }

  async stat(path: string): Promise<{ mtime: number; size: number } | null> {
    try {
      const f = await (await this.fileHandle(path)).getFile();
      return { mtime: f.lastModified, size: f.size };
    } catch {
      try {
        await this.dir(path);
        return { mtime: 0, size: 0 };
      } catch {
        return null;
      }
    }
  }

  async readText(path: string): Promise<string> {
    return (await (await this.fileHandle(path)).getFile()).text();
  }

  async readBinary(path: string): Promise<ArrayBuffer> {
    return (await (await this.fileHandle(path)).getFile()).arrayBuffer();
  }

  async write(path: string, data: string | ArrayBuffer | Uint8Array): Promise<{ mtime: number; size: number }> {
    const h = await this.fileHandle(path, true);
    if (!("createWritable" in h)) throw new Error("This browser cannot save files here. Use Edge or Chrome.");
    const w = await h.createWritable();
    await w.write(data as FileSystemWriteChunkType);
    await w.close();
    const f = await h.getFile();
    return { mtime: f.lastModified, size: f.size };
  }

  async mkdir(path: string): Promise<void> {
    await this.dir(path, true);
  }

  async remove(path: string): Promise<void> {
    const parts = Store.split(path);
    const name = parts.pop()!;
    const d = await this.dir(parts.join("/"));
    await d.removeEntry(name, { recursive: true });
    for (const k of [...this.dirs.keys()]) if (k === path || k.startsWith(path + "/")) this.dirs.delete(k);
  }

  /** Copies then removes; works for files and folders in every browser. */
  async rename(from: string, to: string): Promise<void> {
    const isFile = await this.fileHandle(from).then(
      () => true,
      () => false,
    );
    if (isFile) {
      await this.write(to, await this.readBinary(from));
    } else {
      await this.mkdir(to);
      const names: string[] = [];
      for await (const [name] of (await this.dir(from) as unknown as { entries(): AsyncIterable<[string, FileSystemHandle]> }).entries()) names.push(name);
      for (const name of names) await this.rename(`${from}/${name}`, `${to}/${name}`);
    }
    await this.remove(from);
  }

  /** Is the store empty apart from hidden files? */
  async isEmpty(): Promise<boolean> {
    for await (const [name] of (this.root as unknown as { entries(): AsyncIterable<[string, FileSystemHandle]> }).entries()) {
      if (!name.startsWith(".")) return false;
    }
    return true;
  }
}

// ---- remembering the folder between visits (IndexedDB holds the handle) ----

const DB = "chem-notebook";
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export async function kvGet<T>(key: string): Promise<T | undefined> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const r = d.transaction("kv").objectStore("kv").get(key);
    r.onsuccess = () => resolve(r.result as T | undefined);
    r.onerror = () => reject(r.error);
  });
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction("kv", "readwrite");
    if (value === undefined) t.objectStore("kv").delete(key);
    else t.objectStore("kv").put(value, key);
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

export const canPickFolder = (): boolean => typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker === "function";

type PermissionHandle = FileSystemDirectoryHandle & {
  queryPermission(o: { mode: "readwrite" }): Promise<PermissionState>;
  requestPermission(o: { mode: "readwrite" }): Promise<PermissionState>;
};

/** Asks the user for a folder (needs a click). */
export async function pickFolder(): Promise<Store> {
  const picker = (window as unknown as { showDirectoryPicker(o: object): Promise<FileSystemDirectoryHandle> }).showDirectoryPicker;
  const handle = await picker.call(window, { id: "chem-notebook", mode: "readwrite", startIn: "documents" });
  await kvSet("folder", handle);
  await kvSet("last", "folder");
  return new Store(handle, "folder", handle.name);
}

/** The folder used last time, and whether the browser still allows access without asking. */
export async function rememberedFolder(): Promise<{ handle: FileSystemDirectoryHandle; granted: boolean } | undefined> {
  const handle = await kvGet<PermissionHandle>("folder").catch(() => undefined);
  if (!handle || typeof handle.queryPermission !== "function") return undefined;
  const state = await handle.queryPermission({ mode: "readwrite" }).catch(() => "denied" as PermissionState);
  return { handle, granted: state === "granted" };
}

/** Asks again for access to the remembered folder (needs a click). */
export async function reopenFolder(handle: FileSystemDirectoryHandle): Promise<Store | undefined> {
  const state = await (handle as PermissionHandle).requestPermission({ mode: "readwrite" });
  if (state !== "granted") return undefined;
  await kvSet("last", "folder");
  return new Store(handle, "folder", handle.name);
}

/** A notebook kept in the browser's own storage for this site. */
export async function browserStore(name: "notebook" | "example"): Promise<Store> {
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle(name, { create: true });
  void navigator.storage.persist?.().catch(() => undefined);
  await kvSet("last", name);
  return new Store(dir, "browser", name === "example" ? "Example notebook" : "Notebook in this browser");
}

export async function deleteBrowserStore(name: "notebook" | "example"): Promise<void> {
  const root = await navigator.storage.getDirectory();
  await root.removeEntry(name, { recursive: true }).catch(() => undefined);
}
