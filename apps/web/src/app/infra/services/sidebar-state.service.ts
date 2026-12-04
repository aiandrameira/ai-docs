import { afterNextRender, computed, inject, Injectable, signal } from "@angular/core";
import { DOC_PAGE_CONTEXT } from "@infra/tokens";
import { activeGroupHrefs, collectGroupHrefs, filterSidebar, isSidebarGroup, normalizeSearchText } from "@libs/core/navigator";

import type { SidebarItem } from "@libs/core";

const STORAGE_KEY = "ai-docs:sidebar-open";

@Injectable({
    providedIn: "root",
})
export class SidebarStateService {
    #ctx = inject(DOC_PAGE_CONTEXT, { optional: true });
    #open = signal<ReadonlySet<string>>(new Set<string>());

    readonly items: SidebarItem[] = this.#ctx?.sidebar ?? [];
    readonly currentHref = `/${this.#ctx?.page.slug ?? ""}`;
    readonly hasGroups = this.items.some(item => isSidebarGroup(item));
    readonly query = signal("");
    readonly searching = computed(() => !!normalizeSearchText(this.query()));
    readonly visibleItems = computed(() => filterSidebar(this.items, this.query()));

    constructor() {
        this.#open.set(new Set(activeGroupHrefs(this.items)));

        afterNextRender(() => {
            const saved = this._readSaved();
            if (saved.length) this.#open.update(open => new Set([...open, ...saved]));
        });
    }

    isOpen(href: string): boolean {
        return this.searching() || this.#open().has(href);
    }

    toggle(href: string): void {
        this._setOpen(open => {
            const next = new Set(open);
            if (next.has(href)) next.delete(href);
            else next.add(href);
            return next;
        });
    }

    expandAll(): void {
        this._setOpen(() => new Set(collectGroupHrefs(this.items)));
    }

    collapseAll(): void {
        this._setOpen(() => new Set(activeGroupHrefs(this.items)));
    }

    private _setOpen(update: (open: ReadonlySet<string>) => ReadonlySet<string>): void {
        this.#open.update(update);
        this._save();
    }

    private _readSaved(): string[] {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
            return Array.isArray(saved) ? saved.filter((href): href is string => typeof href === "string") : [];
        } catch {
            return [];
        }
    }

    private _save(): void {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.#open()]));
        } catch {
            return;
        }
    }
}
