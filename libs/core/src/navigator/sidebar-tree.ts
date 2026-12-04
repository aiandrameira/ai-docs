import type { SidebarItem } from "../types";

export type SidebarKind = "module" | "sub" | "group";

export interface TitleParts {
    before: string;
    match: string;
    after: string;
}

export function normalizeSearchText(text: string): string {
    return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function isSidebarGroup(item: SidebarItem): boolean {
    return !!item.children?.length;
}

export function countSidebarPages(item: SidebarItem): number {
    if (!isSidebarGroup(item)) return 1;
    return (item.children ?? []).reduce((total, child) => total + countSidebarPages(child), 0);
}

export function sidebarKind(item: SidebarItem, depth: number): SidebarKind {
    const onlyPages = item.children?.every(child => !isSidebarGroup(child)) ?? true;
    if (onlyPages) return "group";
    return depth === 0 ? "module" : "sub";
}

export function collectGroupHrefs(items: SidebarItem[]): string[] {
    return items.flatMap(item => (isSidebarGroup(item) ? [item.href, ...collectGroupHrefs(item.children ?? [])] : []));
}

export function activeGroupHrefs(items: SidebarItem[]): string[] {
    return items.flatMap(item => (isSidebarGroup(item) && item.active ? [item.href, ...activeGroupHrefs(item.children ?? [])] : []));
}

export function filterSidebar(items: SidebarItem[], query: string): SidebarItem[] {
    const term = normalizeSearchText(query);
    if (!term) return items;

    return items.flatMap(item => {
        if (normalizeSearchText(item.title).includes(term)) return [item];
        if (!isSidebarGroup(item)) return [];

        const children = filterSidebar(item.children ?? [], query);
        return children.length ? [{ ...item, children }] : [];
    });
}

export function splitTitle(title: string, query: string): TitleParts {
    const term = normalizeSearchText(query);
    const index = term ? normalizeSearchText(title).indexOf(term) : -1;
    if (index < 0 || normalizeSearchText(title).length !== title.length) return { before: title, match: "", after: "" };

    return { before: title.slice(0, index), match: title.slice(index, index + term.length), after: title.slice(index + term.length) };
}
