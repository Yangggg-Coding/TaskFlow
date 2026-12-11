import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { getStorage, setStorage } from "../hooks/useLocalStroage";
import type { CollectionPage } from "../types/board";

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

export function CollectionSection({ page }: { page: CollectionPage }) {
  const storageKey = `taskflow.${page.toLowerCase()}`;
  const [items, setItems] = useState<string[]>(() =>
    getStorage<string[]>(storageKey, [], isStringArray),
  );
  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    setStorage(storageKey, items);
  }, [items, storageKey]);

  const addItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = newItem.trim();
    if (!name) return;
    setItems((currentItems) => [...currentItems, name]);
    setNewItem("");
  };

  const itemName =
    page === "Team" ? "person" : page.slice(0, -1).toLowerCase();

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-border bg-card">
      <form
        onSubmit={addItem}
        className="flex gap-2 border-b border-border p-4 sm:p-5"
      >
        <label className="sr-only" htmlFor={`new-${page.toLowerCase()}`}>
          {itemName} name
        </label>
        <input
          id={`new-${page.toLowerCase()}`}
          value={newItem}
          onChange={(event) => setNewItem(event.target.value)}
          placeholder={`Add a ${itemName}`}
          className="h-10 min-w-0 flex-1 rounded-lg border border-border px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-text px-3 text-sm font-medium text-white hover:bg-slate-700"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add
        </button>
      </form>

      {items.length > 0 ? (
        <ul className="divide-y divide-border">
          {items.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-center justify-between gap-3 px-5 py-3.5"
            >
              <span className="text-sm font-medium">{item}</span>
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() =>
                  setItems((currentItems) =>
                    currentItems.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
                className="rounded-md px-2 py-1 text-xs text-muted hover:bg-page hover:text-text"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-6 text-sm text-muted">
          Nothing here yet. Add your first {itemName} above.
        </p>
      )}
    </section>
  );
}
