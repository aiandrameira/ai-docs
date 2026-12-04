import { describe, expect, it } from "vitest";

import { activeGroupHrefs, collectGroupHrefs, countSidebarPages, filterSidebar, sidebarKind, splitTitle } from "./sidebar-tree";

import type { SidebarItem } from "../types";

const page = (href: string, title: string, extra: Partial<SidebarItem> = {}): SidebarItem => ({ title, href, order: 1, ...extra });
const group = (href: string, title: string, children: SidebarItem[], extra: Partial<SidebarItem> = {}): SidebarItem => ({ title, href, order: 1, children, ...extra });

const kids = (item: SidebarItem): SidebarItem[] => item.children ?? [];

const tree: SidebarItem[] = [
    page("/", "Página inicial"),
    group(
        "/financeiro",
        "Financeiro",
        [
            group(
                "/financeiro/sne",
                "SNE",
                [
                    group(
                        "/financeiro/sne/regras",
                        "Regras e arquitetura",
                        [page("/financeiro/sne/regras/endpoints", "Endpoints"), page("/financeiro/sne/regras/homologacao", "Configuração e homologação")],
                        { active: true },
                    ),
                    group("/financeiro/sne/fluxo", "Fluxo de utilização", [page("/financeiro/sne/fluxo/recebimento", "Recebimento dos AITs")]),
                ],
                { active: true },
            ),
            group("/financeiro/renainf", "RENAINF", [group("/financeiro/renainf/fluxo", "Fluxo de utilização", [page("/financeiro/renainf/fluxo/manual", "Manual")])]),
        ],
        { active: true },
    ),
];

describe("countSidebarPages", () => {
    it("counts only the pages under a group", () => {
        expect(countSidebarPages(tree[1])).toBe(4);
        expect(countSidebarPages(kids(tree[1])[0])).toBe(3);
        expect(countSidebarPages(tree[0])).toBe(1);
    });
});

describe("sidebarKind", () => {
    it("labels groups made only of pages as group, and the others by depth", () => {
        const financeiro = tree[1];
        const sne = kids(financeiro)[0];

        expect(sidebarKind(financeiro, 0)).toBe("module");
        expect(sidebarKind(sne, 1)).toBe("sub");
        expect(sidebarKind(kids(sne)[0], 2)).toBe("group");
    });

    it("treats a top level folder with only pages as a group", () => {
        expect(sidebarKind(group("/guia", "Guia", [page("/guia/a", "A")]), 0)).toBe("group");
    });
});

describe("group hrefs", () => {
    it("lists every group", () => {
        expect(collectGroupHrefs(tree)).toEqual([
            "/financeiro",
            "/financeiro/sne",
            "/financeiro/sne/regras",
            "/financeiro/sne/fluxo",
            "/financeiro/renainf",
            "/financeiro/renainf/fluxo",
        ]);
    });

    it("lists only the groups on the active path", () => {
        expect(activeGroupHrefs(tree)).toEqual(["/financeiro", "/financeiro/sne", "/financeiro/sne/regras"]);
    });
});

describe("filterSidebar", () => {
    it("returns the same tree when the query is empty", () => {
        expect(filterSidebar(tree, "  ")).toBe(tree);
    });

    it("keeps the path to each match and ignores accents and case", () => {
        const result = filterSidebar(tree, "configuracao");

        expect(result).toHaveLength(1);
        expect(kids(kids(result[0])[0])).toHaveLength(1);
        expect(kids(kids(kids(result[0])[0])[0]).map(item => item.title)).toEqual(["Configuração e homologação"]);
    });

    it("keeps the whole subtree when the group itself matches", () => {
        const result = filterSidebar(tree, "sne");

        expect(countSidebarPages(result[0])).toBe(3);
    });

    it("returns nothing when there is no match", () => {
        expect(filterSidebar(tree, "zzz")).toEqual([]);
    });
});

describe("splitTitle", () => {
    it("splits the title around the match", () => {
        expect(splitTitle("Configuração e homologação", "homolog")).toEqual({ before: "Configuração e ", match: "homolog", after: "ação" });
    });

    it("matches without accents", () => {
        expect(splitTitle("Configuração", "configuracao")).toEqual({ before: "", match: "Configuração", after: "" });
    });

    it("returns the title whole when there is no match", () => {
        expect(splitTitle("Endpoints", "xyz")).toEqual({ before: "Endpoints", match: "", after: "" });
    });
});
