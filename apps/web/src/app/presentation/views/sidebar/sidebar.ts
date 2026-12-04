import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { SidebarStateService } from "@infra/services";

import { DocSidebarItem } from "./sidebar-item";

@Component({
    selector: "doc-sidebar",
    imports: [DocSidebarItem],
    templateUrl: "./sidebar.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocSidebar {
    protected state = inject(SidebarStateService);

    protected onQuery(event: Event): void {
        this.state.query.set((event.target as HTMLInputElement).value);
    }

    protected clearQuery(): void {
        this.state.query.set("");
    }
}
