import { NgClass, NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { SidebarStateService } from "@infra/services";
import { countSidebarPages, isSidebarGroup, sidebarKind, splitTitle } from "@libs/core/navigator";

import type { SidebarItem } from "@libs/core";

@Component({
    selector: "doc-sidebar-item",
    imports: [NgClass, NgTemplateOutlet, DocSidebarItem],
    templateUrl: "./sidebar-item.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocSidebarItem {
    #state = inject(SidebarStateService);

    item = input.required<SidebarItem>();
    depth = input(0);

    protected readonly activeClass = "bg-ghost text-primary font-semibold border-l-2 border-primary rounded-sm";

    protected isGroup = computed(() => isSidebarGroup(this.item()));
    protected kind = computed(() => sidebarKind(this.item(), this.depth()));
    protected open = computed(() => this.#state.isOpen(this.item().href));
    protected count = computed(() => countSidebarPages(this.item()));
    protected showCount = computed(() => this.kind() !== "group");
    protected parts = computed(() => splitTitle(this.item().title, this.#state.query()));
    protected current = computed(() => this.item().href === this.#state.currentHref);
    protected titleClass = computed(() => {
        switch (this.kind()) {
            case "module":
                return "font-title text-sm font-bold text-primary";
            case "sub":
                return "font-text text-sm font-semibold text-primary/75";
            default:
                return "font-title text-[10px] font-bold uppercase tracking-wider text-muted-foreground";
        }
    });

    protected toggle(): void {
        this.#state.toggle(this.item().href);
    }
}
