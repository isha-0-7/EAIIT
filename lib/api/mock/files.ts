import { SAMPLE_FILES } from "./seed/files";

/** Uploaded files live in IndexedDB, because localStorage is too small. */
const DB_NAME = "eaiit-files";
const STORE = "files";

const memory = new Map<string, Blob>();
const urls = new Map<string, string>();

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB"));
  });
}

export async function saveFile(id: string, file: Blob): Promise<void> {
  if (typeof indexedDB === "undefined") {
    memory.set(id, file);
    return;
  }

  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).put(file, id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("IndexedDB"));
  });
  db.close();
}

async function readFile(id: string): Promise<Blob | undefined> {
  if (typeof indexedDB === "undefined") return memory.get(id);

  const db = await open();
  const file = await new Promise<Blob | undefined>((resolve, reject) => {
    const request = db.transaction(STORE).objectStore(STORE).get(id);
    request.onsuccess = () => resolve(request.result as Blob | undefined);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB"));
  });
  db.close();

  return file;
}

export async function getFileUrl(id: string): Promise<string> {
  const known = urls.get(id);
  if (known) return known;

  const sample = SAMPLE_FILES[id];
  const file = (await readFile(id)) ?? (sample && new Blob([sample.text], { type: "text/plain" }));
  if (!file) throw new Error("This file is no longer available.");

  const url = URL.createObjectURL(file);
  urls.set(id, url);

  return url;
}
