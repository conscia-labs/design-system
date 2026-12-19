import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";

import { Button, buttonVariants } from "../primitives/button";
import { DropdownMenu, DropdownMenuTrigger } from "../primitives/dropdown-menu";
import { BrandIcon } from "../primitives/brand-icon";
import { BrandWordmark } from "../primitives/brand-wordmark";
import { Input } from "../primitives/input";
import { SearchableSelect } from "../primitives/searchable-select";
import { Textarea } from "../primitives/textarea";
import {
  AppHeader,
  AppHeaderActions,
  AppHeaderSearch,
  AppHeaderStart,
  AppShell,
  AppSidebar,
  AppSidebarContent,
  AppSidebarFooter,
  AppSidebarHeader,
  MainRegion,
  NavigationGroup,
  NavigationItem,
  NavigationSubItem,
  SidebarSearch,
  SidebarTrigger,
  TopBar,
  AppHeaderBrand,
  AppHeaderTitle,
} from "../patterns/app-shell";
import { SidebarNavigation } from "../patterns/sidebar-navigation";
import { AttentionItem, AttentionList } from "../patterns/attention-list";
import { ActivityItem } from "../patterns/activity-list";
import { DataPanel, DataPanelContent, DataPanelFooter, DataPanelHeader } from "../patterns/data-panel";
import { DataTable, type SortingState } from "../patterns/data-table";
import { MetricCard, MetricTrend } from "../patterns/metric-card";
import { ValueMeter } from "../patterns/value-meter";
import {
  IdentityRow,
  ResourceRow,
  ResourceRowContent,
  ResourceRowIcon,
  ResourceRowMeta,
  ResourceRowTitle,
  WorkbenchInspectorSection,
  WorkbenchMain,
  WorkbenchRail,
  WorkbenchSection,
  WorkbenchSectionHeader,
  WorkbenchShell,
} from "../patterns/workbench";

describe("Button", () => {
  it("does not submit a form unless explicitly requested", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());

    render(
      <form onSubmit={onSubmit}>
        <Button>Safe action</Button>
        <Button type="submit">Submit</Button>
      </form>,
    );

    expect(screen.getByRole("button", { name: "Safe action" }).getAttribute("type")).toBe(
      "button",
    );

    await user.click(screen.getByRole("button", { name: "Safe action" }));
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("keeps primary content on the semantic primary foreground", () => {
    render(
      <Button>
        <span data-testid="button-icon" aria-hidden="true" />
        Create connection
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Create connection" });
    expect(button.className).toContain("bg-action");
    expect(button.className).toContain("text-action-foreground");
    expect(button.className).toContain("focus-visible:ring");
  });

  it("stays identifiable as a button when a trigger renders it", () => {
    render(
      <>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button />}>Create policy</DropdownMenuTrigger>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button size="icon" aria-label="More actions" />}>
            <span aria-hidden="true" />
          </DropdownMenuTrigger>
        </DropdownMenu>
      </>,
    );

    const trigger = screen.getByRole("button", { name: "Create policy" });
    expect(trigger.getAttribute("data-slot")).toBe("dropdown-menu-trigger");
    expect(trigger.getAttribute("data-button-size")).toBe("default");
    expect(screen.getByRole("button", { name: "More actions" }).getAttribute("data-button-size")).toBe("icon");
  });

  it("keeps every variant on an explicit semantic foreground", () => {
    expect(buttonVariants({ variant: "default" })).toContain("text-action-foreground");
    expect(buttonVariants({ variant: "destructive" })).toContain("text-danger-solid-foreground");
    expect(buttonVariants({ variant: "destructive" })).toContain("bg-danger-solid");
    expect(buttonVariants({ variant: "outline" })).toContain("text-text-primary");
    expect(buttonVariants({ variant: "secondary" })).toContain("text-text-inverse");
    expect(buttonVariants({ variant: "ghost" })).toContain("text-text-primary");
    expect(buttonVariants({ variant: "link" })).toContain("text-text-link");
  });
});

describe("BrandIcon", () => {
  it("renders the Conscia symbol with semantic light and dark fills", () => {
    const { container } = render(<BrandIcon aria-label="Conscia" />);
    const icon = screen.getByRole("img", { name: "Conscia" });

    expect(icon.getAttribute("data-slot")).toBe("brand-icon");
    expect(icon.getAttribute("viewBox")).toBe("0 0 240 240");
    expect(icon.getAttribute("class")).toContain("text-text-primary");
    expect(icon.getAttribute("class")).toContain("dark:text-white");
    expect(icon.querySelector("path")?.getAttribute("fill")).toBe("currentColor");
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it("is decorative by default", () => {
    const { container } = render(<BrandIcon />);

    expect(container.querySelector('[data-slot="brand-icon"]')?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });
});

describe("BrandWordmark", () => {
  it("renders the Conscia wordmark with semantic light and dark fills", () => {
    const { container } = render(<BrandWordmark aria-label="Conscia" />);
    const wordmark = screen.getByRole("img", { name: "Conscia" });

    expect(wordmark.getAttribute("data-slot")).toBe("brand-wordmark");
    expect(wordmark.getAttribute("viewBox")).toBe("0 0 496 113");
    expect(wordmark.getAttribute("class")).toContain("text-text-primary");
    expect(wordmark.getAttribute("class")).toContain("dark:text-white");
    expect(wordmark.querySelector("path")?.getAttribute("fill")).toBe("currentColor");
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it("is decorative by default", () => {
    const { container } = render(<BrandWordmark />);

    expect(
      container.querySelector('[data-slot="brand-wordmark"]')?.getAttribute("aria-hidden"),
    ).toBe("true");
  });
});

describe("form control typography", () => {
  it("keeps normal input and textarea text aligned with placeholders", () => {
    render(
      <>
        <Input placeholder="Search connections" />
        <Textarea placeholder="Add a note" />
      </>,
    );

    const input = screen.getByPlaceholderText("Search connections");
    const textarea = screen.getByPlaceholderText("Add a note");

    for (const control of [input, textarea]) {
      expect(control.className).toContain("ds-type-control");
      expect(control.className).not.toContain("placeholder:text-sm");
      expect(control.className).toContain("bg-surface-control");
    }
  });
});

describe("ValueMeter", () => {
  it("clamps progress values and exposes a programmatic label", async () => {
    const { container } = render(
      <ValueMeter
        label={<span>Deployment health</span>}
        value={125}
        maximum={100}
      />,
    );
    const meter = screen.getByRole("meter", {
      name: "Deployment health",
    });

    expect(meter.getAttribute("aria-valuenow")).toBe("100");
    expect(screen.getByText("100 of 100")).toBeTruthy();
    expect((meter.firstElementChild as HTMLElement).style.width).toBe("100%");
    expect((meter.firstElementChild as HTMLElement).className).toContain("from-brand-accent");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});

describe("DataTable", () => {
  it("announces and updates column sorting without submitting a parent form", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());

    function Example() {
      const [sorting, setSorting] = React.useState<SortingState>([]);

      return (
        <form onSubmit={onSubmit}>
          <DataTable
            data={[{ id: "2", name: "Beta" }, { id: "1", name: "Alpha" }]}
            columns={[
              {
                id: "name",
                header: "Name",
                accessor: (item) => item.name,
                cell: (item) => item.name,
                sortable: true,
              },
            ]}
            getRowId={(item) => item.id}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </form>
      );
    }

    render(<Example />);

    const columnHeader = screen.getByRole("columnheader", { name: /Name/ });
    expect(columnHeader.getAttribute("aria-sort")).toBe("none");

    await user.click(screen.getByRole("button", { name: "Sort by Name" }));
    expect(columnHeader.getAttribute("aria-sort")).toBe("ascending");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("exposes caption and semantic selection state", () => {
    render(
      <DataTable
        data={[{ id: "1", name: "Alpha" }, { id: "2", name: "Beta" }]}
        columns={[{
          id: "name",
          header: "Name",
          cell: (item) => item.name,
        }]}
        getRowId={(item) => item.id}
        selectedIds={new Set(["1"])}
        onSelectionChange={() => undefined}
        caption="Example records"
      />,
    );

    expect(screen.getByText("Example records")).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Select all rows on this page" })
      .hasAttribute("data-indeterminate")).toBe(true);
    expect(screen.getAllByRole("row")[1]?.getAttribute("aria-selected")).toBe("true");
  });
});

describe("Workbench patterns", () => {
  it("provides a reusable shell, resource row, and inspector structure", () => {
    const { container } = render(
      <WorkbenchShell data-density="operational">
        <WorkbenchRail variant="global" aria-label="Global navigation" />
        <WorkbenchRail variant="secondary" aria-label="Workspace navigation">
          <IdentityRow initials="AK" name="Alex Kim" detail="Owner" compact />
        </WorkbenchRail>
        <WorkbenchMain>
          <WorkbenchSection>
            <WorkbenchSectionHeader title="Recent conversations" metadata="3" />
            <ResourceRow as="a" href="/chat/1" selected>
              <ResourceRowIcon aria-hidden="true" />
              <ResourceRowContent>
                <ResourceRowTitle>Project brief</ResourceRowTitle>
                <ResourceRowMeta>Updated just now</ResourceRowMeta>
              </ResourceRowContent>
            </ResourceRow>
          </WorkbenchSection>
        </WorkbenchMain>
        <aside>
          <WorkbenchInspectorSection label="Details" action={<button type="button">Edit</button>}>
            <p>Workspace metadata</p>
          </WorkbenchInspectorSection>
        </aside>
      </WorkbenchShell>,
    );

    expect(container.querySelector('[data-slot="workbench-shell"]')?.getAttribute("data-density")).toBe(
      "operational",
    );
    expect(container.querySelectorAll('[data-slot="workbench-rail"]')).toHaveLength(2);
    expect(container.querySelector('[data-slot="workbench-section-header"] h2')?.textContent).toBe(
      "Recent conversations",
    );
    expect(container.querySelector('[data-slot="resource-row"]')?.getAttribute("data-selected")).toBe(
      "true",
    );
    expect(container.querySelector('[data-slot="identity-row"]')?.getAttribute("data-compact")).toBe(
      "true",
    );
    expect(container.querySelector('[data-slot="workbench-inspector-section"] h3')?.textContent).toBe(
      "Details",
    );
  });
});

describe("SearchableSelect", () => {
  it("selects the highlighted option and searches option keywords", async () => {
    const user = userEvent.setup();
    function Example() {
      const [value, setValue] = React.useState("");
      return <SearchableSelect aria-label="Provider" value={value} onValueChange={setValue}
        options={[
          { value: "bedrock", label: "Amazon Bedrock", keywords: ["AWS"] },
          { value: "vertex", label: "Vertex AI", keywords: ["Google"] },
        ]} />;
    }
    render(<Example />);
    const combobox = screen.getByRole("combobox", { name: "Provider" });
    await user.click(combobox);
    const firstOption = screen.getByRole("option", { name: "Amazon Bedrock" });
    await user.keyboard("{ArrowDown}");
    await waitFor(() => expect(combobox.getAttribute("aria-activedescendant")).toBe(firstOption.id));
    await user.keyboard("{Enter}");
    expect((combobox as HTMLInputElement).value).toBe("Amazon Bedrock");

    await user.click(combobox);
    expect(screen.getByRole("option", { name: "Vertex AI" })).toBeTruthy();
    await user.clear(combobox);
    await user.type(combobox, "google");
    expect(screen.queryByRole("option", { name: "Amazon Bedrock" })).toBeNull();
    await user.keyboard("{Enter}");
    expect((combobox as HTMLInputElement).value).toBe("Vertex AI");
  });

  it("connects validation and help text to the combobox", () => {
    render(<><p id="provider-error">Select an available provider.</p>
      <SearchableSelect aria-label="Provider" aria-invalid aria-describedby="provider-error"
        options={[]} onValueChange={() => undefined} /></>);
    const combobox = screen.getByRole("combobox", { name: "Provider" });
    expect(combobox.getAttribute("aria-invalid")).toBe("true");
    expect(combobox.getAttribute("aria-describedby")).toBe("provider-error");
  });

  it("supports keyboard selection, prevents disabled selection, and integrates with forms", async () => {
    const user = userEvent.setup();

    function Example() {
      const [value, setValue] = React.useState("");

      return (
        <SearchableSelect
          aria-label="Environment"
          name="environment"
          value={value}
          onValueChange={setValue}
          options={[
            { value: "dev", label: "Development" },
            { value: "stage", label: "Staging", disabled: true },
            { value: "prod", label: "Production" },
          ]}
        />
      );
    }

    const { container } = render(<Example />);
    const combobox = screen.getByRole("combobox", { name: "Environment" });

    await user.click(combobox);
    expect(combobox.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("option", { name: "Staging" }).getAttribute("aria-disabled")).toBe(
      "true",
    );

    await user.keyboard("{ArrowDown}{ArrowDown}");
    await waitFor(() => expect(combobox.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Staging" }).id));
    await user.keyboard("{Enter}");
    expect((combobox as HTMLInputElement).value).toBe("");
    await user.keyboard("{ArrowDown}");
    await waitFor(() => expect(combobox.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Production" }).id));
    await user.keyboard("{Enter}");
    expect((combobox as HTMLInputElement).value).toBe("Production");
    expect((container.querySelector('input[name="environment"]') as HTMLInputElement).value).toBe("prod");

    await user.click(combobox);
    await user.keyboard("{Escape}");
    expect(combobox.getAttribute("aria-expanded")).toBe("false");

    await user.click(combobox);
    expect(combobox.getAttribute("aria-expanded")).toBe("true");
  });
});

describe("shared sidebar", () => {
  it("supports the integrated full-width application header anatomy", () => {
    const { container } = render(
      <AppShell headerLayout="integrated">
        <AppHeader>
          <AppHeaderStart>Identity</AppHeaderStart>
          <AppHeaderSearch mobileTrigger={<button type="button">Mobile search</button>}>
            Desktop search
          </AppHeaderSearch>
          <AppHeaderActions>Account</AppHeaderActions>
        </AppHeader>
        <AppSidebar><AppSidebarContent>Navigation</AppSidebarContent></AppSidebar>
      </AppShell>,
    );

    expect(container.querySelector('[data-slot="app-shell"]')?.getAttribute("data-header-layout")).toBe("integrated");
    expect(container.querySelector('[data-slot="app-header"]')?.className).toContain("fixed");
    expect(container.querySelector('[data-slot="app-sidebar"]')?.className).toContain("group-data-[header-layout=integrated]/shell:top-[calc(var(--ds-topbar-height)+var(--ds-app-sidebar-inset))]");
    expect(screen.getByRole("button", { name: "Mobile search" })).toBeTruthy();
  });

  it("lets AppHeader follow the shell, mark the scrolled state, and swap in the page title", async () => {
    const { container } = render(
      <AppShell headerLayout="auto">
        <AppSidebar><AppSidebarContent>Navigation</AppSidebarContent></AppSidebar>
        <MainRegion>
          <AppHeader>
            <AppHeaderStart>
              <AppHeaderBrand>Conscia</AppHeaderBrand>
              <AppHeaderTitle title="Sources"><a href="#build">Build</a></AppHeaderTitle>
            </AppHeaderStart>
          </AppHeader>
          <h1>Sources</h1>
        </MainRegion>
      </AppShell>,
    );
    const header = container.querySelector('[data-slot="app-header"]');
    const title = container.querySelector('[data-slot="app-header-title"]');
    const heading = screen.getByRole("heading", { name: "Sources" });

    expect(container.querySelector('[data-slot="app-shell"]')?.getAttribute("data-header-layout")).toBe("auto");
    expect(header?.getAttribute("data-variant")).toBe("auto");
    expect(container.querySelector('[data-slot="app-header-brand"]')?.textContent).toBe("Conscia");

    vi.spyOn(header!, "getBoundingClientRect").mockReturnValue({ bottom: 64 } as DOMRect);
    const headingRect = vi.spyOn(heading, "getBoundingClientRect").mockReturnValue({ bottom: 160 } as DOMRect);
    window.dispatchEvent(new Event("resize"));
    await waitFor(() => expect(title?.hasAttribute("data-title-visible")).toBe(false));
    expect(screen.getByRole("link", { name: "Build" })).toBeTruthy();

    headingRect.mockReturnValue({ bottom: 40 } as DOMRect);
    Object.defineProperty(window, "scrollY", { configurable: true, value: 120 });
    window.dispatchEvent(new Event("scroll"));
    await waitFor(() => expect(header?.getAttribute("data-scrolled")).toBe("true"));
    await waitFor(() => expect(title?.getAttribute("data-title-visible")).toBe("true"));
    // The breadcrumbs leave the tab order while the title stands in for them.
    expect(screen.queryByRole("link", { name: "Build" })).toBeNull();

    Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
    window.dispatchEvent(new Event("scroll"));
    await waitFor(() => expect(header?.hasAttribute("data-scrolled")).toBe(false));
  });

  it("offers a plain top bar for split shells whose brand lives in the sidebar", () => {
    const { container, rerender } = render(<AppShell><TopBar>Bar</TopBar></AppShell>);
    const bar = () => container.querySelector('[data-slot="top-bar"]');

    expect(bar()?.getAttribute("data-variant")).toBe("bar");
    expect(bar()?.className).toContain("border-b");

    rerender(<AppShell><TopBar variant="plain">Bar</TopBar></AppShell>);
    expect(bar()?.getAttribute("data-variant")).toBe("plain");
    expect(bar()?.className).not.toContain("border-b");
    expect(bar()?.className).not.toContain("backdrop-blur");
    expect(bar()?.className).toContain("px-[var(--ds-frame-padding-x)]");
  });

  it("lets each application set sidebar layout and active style independently of the mood", () => {
    const { container, rerender } = render(
      <AppShell>
        <AppSidebar><AppSidebarContent>Navigation</AppSidebarContent></AppSidebar>
      </AppShell>,
    );
    const shell = () => container.querySelector('[data-slot="app-shell"]');
    const sidebar = () => container.querySelector('[data-slot="app-sidebar"]');

    expect(shell()?.getAttribute("data-sidebar-layout")).toBe("auto");
    expect(sidebar()?.getAttribute("data-sidebar-active")).toBe("auto");
    expect(sidebar()?.className).toContain("rounded-[var(--ds-app-sidebar-radius)]");

    rerender(
      <AppShell sidebarLayout="floating">
        <AppSidebar variant="light" activeStyle="solid"><AppSidebarContent>Navigation</AppSidebarContent></AppSidebar>
      </AppShell>,
    );
    expect(shell()?.getAttribute("data-sidebar-layout")).toBe("floating");
    expect(sidebar()?.getAttribute("data-sidebar-variant")).toBe("light");
    expect(sidebar()?.getAttribute("data-sidebar-active")).toBe("solid");
  });

  it("renders explicit static groups as accessible flat destinations", () => {
    const renderLink = (item: { id: string }, props: Record<string, unknown>) => <a href={item.id} {...props} />;
    const { container } = render(
      <AppShell defaultSidebarOpen={false}>
        <SidebarNavigation
          entries={[{
            type: "group",
            id: "delivery",
            label: "Delivery metrics",
            items: [{ id: "/dashboard", label: "Dashboard", collapsedLabel: "D", active: true }],
          }]}
          renderLink={renderLink}
        />
      </AppShell>,
    );

    const group = container.querySelector('[data-slot="navigation-group"]');
    const groupLabel = screen.getByText("Delivery metrics");
    const dashboard = screen.getByRole("link", { name: "Dashboard" });
    expect(group?.getAttribute("aria-labelledby")).toBe(groupLabel.id);
    expect(dashboard.getAttribute("aria-current")).toBe("page");
    expect(dashboard.className).not.toContain("inset_3px");
    expect(screen.getByText("D").className).toContain("group-data-[sidebar-state=collapsed]/shell:inline");
    expect(container.querySelector('[data-slot="sidebar-collapsible-content"]')).toBeNull();
  });

  it("keeps explicit submenus closed by default and opens for an active child", () => {
    const renderLink = (item: { id: string }, props: Record<string, unknown>) => <a href={item.id} {...props} />;
    render(
      <AppShell>
        <SidebarNavigation
          entries={[{
            type: "submenu",
            id: "advanced",
            label: "Advanced",
            items: [{ id: "/audit", label: "Audit logs", active: true }],
          }]}
          renderLink={renderLink}
        />
      </AppShell>,
    );

    expect(screen.getByRole("button", { name: "Advanced" }).getAttribute("data-active")).toBeNull();
    expect(screen.getByRole("link", { name: "Audit logs" }).getAttribute("aria-current")).toBe("page");
  });

  it("uses the appearance-aware sidebar variant by default", () => {
    const { container } = render(
      <AppShell>
        <AppSidebar>
          <AppSidebarContent>Navigation</AppSidebarContent>
        </AppSidebar>
      </AppShell>,
    );

    expect(container.querySelector('[data-slot="app-sidebar"]')?.getAttribute("data-sidebar-variant"))
      .toBe("auto");
  });

  it("supports ref-safe render composition without nested interactive elements", () => {
    render(
      <AppShell>
        <NavigationItem active render={<a href="/overview">Overview</a>} />
        <NavigationSubItem render={<a href="/details">Details</a>} />
      </AppShell>,
    );

    const overview = screen.getByRole("link", { name: "Overview" });
    const details = screen.getByRole("link", { name: "Details" });

    expect(overview.getAttribute("href")).toBe("/overview");
    expect(overview.getAttribute("data-active")).toBe("true");
    expect(overview.querySelector("button")).toBeNull();
    expect(details.getAttribute("href")).toBe("/details");
  });

  it("renders navigation badges and counts with optional accessible metadata", () => {
    const renderLink = (item: { label: string }, props: Record<string, unknown>) => (
      <a href={`/${item.label.toLowerCase()}`} {...props} />
    );

    render(
      <AppShell>
        <SidebarNavigation
          entries={[
            {
              id: "/overview",
              label: "Overview",
              badge: "New",
              badgeLabel: "new",
              count: 3,
              countLabel: "3 updates",
            },
          ]}
          renderLink={renderLink}
        />
      </AppShell>,
    );

    expect(screen.getByRole("link", { name: "Overview, new, 3 updates" })).toBeTruthy();
    expect(screen.getByText("New")).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
  });

  it("keeps explicit light semantic sidebar styling available", () => {
    const { container } = render(
      <AppShell>
        <AppSidebar variant="light">
          <AppSidebarHeader>Brand</AppSidebarHeader>
          <AppSidebarContent>Navigation</AppSidebarContent>
          <AppSidebarFooter>Account</AppSidebarFooter>
        </AppSidebar>
      </AppShell>,
    );

    const sidebar = container.querySelector('[data-slot="app-sidebar"]');
    const header = container.querySelector('[data-slot="app-sidebar-header"]');
    const content = container.querySelector('[data-slot="app-sidebar-content"]');
    const footer = container.querySelector('[data-slot="app-sidebar-footer"]');

    expect(sidebar?.getAttribute("data-sidebar-variant")).toBe("light");
    expect(sidebar?.className).toContain("bg-sidebar-canvas");
    expect(header?.className).toContain("bg-sidebar-header");
    expect(content?.className).toContain("bg-sidebar-content");
    expect(footer?.className).toContain("bg-sidebar-footer");
  });

  it("keeps active, disabled, focusable, and pointer states semantic", async () => {
    const user = userEvent.setup();

    render(
      <AppShell defaultSidebarOpen={false}>
        <AppSidebar>
          <AppSidebarContent>
            <NavigationGroup label="Workspace" count={3}>
              <NavigationItem active tooltip="Overview">
                Overview
              </NavigationItem>
              <NavigationItem disabled>Disabled destination</NavigationItem>
            </NavigationGroup>
          </AppSidebarContent>
        </AppSidebar>
      </AppShell>,
    );

    const groupLabel = screen.getByText("Workspace");
    const activeItem = screen.getByRole("button", { name: "Overview" });
    const disabledItem = screen.getByRole("button", {
      name: "Disabled destination",
    });

    expect(groupLabel.closest('[data-slot="navigation-group-label"]')).toBeTruthy();
    expect(groupLabel.closest('[data-slot="navigation-group-label"]')?.className).toContain(
      "font-normal",
    );
    expect(groupLabel.closest('[data-slot="navigation-group-label"]')?.className).toContain(
      "tracking-[0.04em]",
    );
    expect(screen.getByText("3")).toBeTruthy();
    expect(activeItem.getAttribute("data-active")).toBe("true");
    expect(activeItem.className).toContain("bg-sidebar-active-background");
    expect(activeItem.className).toContain("focus-visible:ring-sidebar-focus-ring");
    expect(activeItem.className).toContain("cursor-pointer");
    expect(disabledItem.hasAttribute("disabled")).toBe(true);

    await user.tab();
    expect(document.activeElement).toBe(activeItem);
  });

  it("supports keyboard group expansion and collapsed navigation flyouts", async () => {
    const user = userEvent.setup();
    const renderLink = (item: { label: string }, props: Record<string, unknown>) => (
      <a href={`/${item.label.toLowerCase()}`} {...props} />
    );

    const { unmount } = render(
      <AppShell>
        <AppSidebar>
          <AppSidebarContent>
            <SidebarNavigation
              entries={[
                {
                  id: "library",
                  label: "Library",
                  items: [{ id: "overview", label: "Overview" }],
                },
              ]}
              renderLink={renderLink}
            />
          </AppSidebarContent>
        </AppSidebar>
      </AppShell>,
    );

    const groupTrigger = screen.getByRole("button", { name: "Library" });
    expect(groupTrigger).toBeTruthy();
    groupTrigger.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("link", { name: "Overview" })).toBeTruthy();

    unmount();
    render(
      <AppShell defaultSidebarOpen={false}>
        <AppSidebar>
          <AppSidebarContent>
            <SidebarNavigation
              entries={[
                {
                  id: "library",
                  label: "Library",
                  items: [{ id: "overview", label: "Overview" }],
                },
              ]}
              renderLink={renderLink}
            />
          </AppSidebarContent>
        </AppSidebar>
      </AppShell>,
    );

    expect(
      screen.getByRole("button", { name: "Library menu" }).getAttribute("aria-label"),
    ).toBe("Library menu");
  });

  it("opens and closes the shared search field while preserving accessible focus", async () => {
    const user = userEvent.setup();

    render(
      <AppShell>
        <AppSidebar>
          <AppSidebarContent>
            <SidebarSearch aria-label="Search navigation" shortcut="⌘K" />
          </AppSidebarContent>
        </AppSidebar>
      </AppShell>,
    );

    const trigger = screen.getByRole("button", { name: "Search navigation" });
    await user.click(trigger);
    const input = screen.getByRole("searchbox", { name: "Search navigation" });
    expect(document.activeElement).toBe(input);
    expect(screen.getByRole("button", { name: "Close search" })).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Search navigation" }),
    );
  });

  it("reports expanded state and uses the mobile drawer when the viewport is narrow", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query === "(max-width: 1023px)",
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }));

    render(
      <AppShell>
        <AppSidebar>
          <AppSidebarContent>Mobile navigation</AppSidebarContent>
        </AppSidebar>
        <SidebarTrigger />
      </AppShell>,
    );

    const trigger = screen.getByRole("button", { name: "Toggle navigation" });
    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByRole("dialog").textContent).toContain("Mobile navigation");

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps the sidebar trigger in the topbar so it remains available when collapsed", () => {
    const { container } = render(
      <AppShell>
        <AppSidebar>
          <AppSidebarHeader>Brand</AppSidebarHeader>
          <AppSidebarContent>Navigation</AppSidebarContent>
        </AppSidebar>
        <div>
          <TopBar>
            <SidebarTrigger />
          </TopBar>
        </div>
      </AppShell>,
    );

    const topbar = container.querySelector('[data-slot="top-bar"]');
    const sidebar = container.querySelector('[data-slot="app-sidebar"]');
    const trigger = screen.getByRole("button", { name: "Toggle navigation" });

    expect(topbar?.querySelector('[data-slot="sidebar-trigger"]')).toBe(trigger);
    expect(sidebar?.querySelector('[data-slot="sidebar-trigger"]')).toBeNull();
    expect(topbar?.className).toContain("h-[var(--ds-topbar-height)]");
    expect(topbar?.className).toContain("min-h-[var(--ds-topbar-height)]");
    expect(topbar?.className).toContain("px-[var(--ds-topbar-padding-x)]");
    expect(trigger.className).toContain("text-text-supporting");
    expect(trigger.className).toContain("hover:bg-surface-muted");
    expect(trigger.className).toContain("focus-visible:ring-focus-ring");
    expect(
      container
        .querySelector('[data-slot="app-sidebar-header"]')
        ?.className,
    ).toContain("min-h-[var(--ds-topbar-height)]");
  });
});

describe("dashboard patterns", () => {
  it("separates metric direction from sentiment and describes visualizations", async () => {
    const { container } = render(
      <MetricCard
        label="Lead time"
        value="18.6"
        unit="hours"
        trend={<MetricTrend direction="down" sentiment="positive" value="22%" accessibleLabel="Down 22 percent, a positive change" />}
        visualization={<svg aria-hidden="true" />}
        visualizationSummary="Lead time trends downward."
      />,
    );

    const trend = container.querySelector('[data-slot="metric-trend"]');
    expect(trend?.getAttribute("data-direction")).toBe("down");
    expect(trend?.getAttribute("data-sentiment")).toBe("positive");
    expect(screen.getByText("Lead time trends downward.")).toBeTruthy();
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("counts numeric metric values up while announcing only the final value", async () => {
    const { container, rerender } = render(<MetricCard label="Deploys" value={4.4} countUp />);
    expect(container.querySelector(".sr-only")?.textContent).toBe("4.4");
    await waitFor(() => {
      expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe("4.4");
    });

    rerender(<MetricCard label="Deploys" value={12480} countUp={{ format: { maximumFractionDigits: 0 } }} />);
    expect(container.querySelector(".sr-only")?.textContent).toBe("12,480");

    rerender(<MetricCard label="Deploys" value="n/a" countUp />);
    expect(screen.getByText("n/a")).toBeTruthy();
    expect(container.querySelector(".sr-only")).toBeNull();
  });

  it("renders trends as tinted badges with readable negative text", () => {
    const { container, rerender } = render(<MetricTrend direction="up" sentiment="positive" value="4%" accessibleLabel="Up 4 percent" />);
    const trend = () => container.querySelector('[data-slot="metric-trend"]')!;
    expect(trend().className).toContain("bg-trend-positive-background");
    rerender(<MetricTrend direction="up" sentiment="negative" value="4%" accessibleLabel="Up 4 percent, a negative change" />);
    expect(trend().className).toContain("bg-trend-negative-background");
    expect(trend().className).toContain("text-danger-foreground");
  });

  it("provides flush and padded data panel anatomy", () => {
    const { container } = render(
      <DataPanel>
        <DataPanelHeader title="Deployments" description="Recent activity" actions={<button type="button">View all</button>} />
        <DataPanelContent padded>Rows</DataPanelContent>
        <DataPanelFooter>Updated now</DataPanelFooter>
      </DataPanel>,
    );
    expect(container.querySelector('[data-slot="data-panel-content"]')?.getAttribute("data-padded")).toBe("true");
    expect(screen.getByRole("heading", { name: "Deployments" })).toBeTruthy();
  });

  it("keeps attention findings non-live and activity layout conditional", async () => {
    const { container } = render(
      <>
        <AttentionList><AttentionItem tone="warning" title="Recovery time increased" /></AttentionList>
        <ActivityItem title="Policy updated" />
        <ActivityItem title="Deployment completed" leading={<span>•</span>} trailing={<span>2m</span>} layout="compact" />
      </>,
    );
    expect(container.querySelector('[data-slot="attention-item"]')?.getAttribute("role")).toBeNull();
    expect(screen.getByText(/Warning:/)).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="activity-item-leading"]')).toHaveLength(1);
    expect(container.querySelector('[data-slot="activity-item"][data-layout="compact"]')).toBeTruthy();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});

describe("sidebar contrast contract", () => {
  function relativeLuminance([red, green, blue]: [number, number, number]) {
    const channel = (value: number) => {
      const normalized = value / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    };

    return (
      0.2126 * channel(red) +
      0.7152 * channel(green) +
      0.0722 * channel(blue)
    );
  }

  function contrastRatio(
    foreground: [number, number, number],
    background: [number, number, number],
  ) {
    const foregroundLuminance = relativeLuminance(foreground);
    const backgroundLuminance = relativeLuminance(background);
    return (
      (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
      (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
    );
  }

  it("keeps light and dark primary, metadata, and active roles above WCAG AA", () => {
    const lightCanvas = [243, 244, 245] as [number, number, number];
    const lightActive = [238, 240, 255] as [number, number, number];
    const lightPrimary = [20, 12, 21] as [number, number, number];
    const lightMetadata = [95, 98, 112] as [number, number, number];
    const lightActiveForeground = [36, 42, 68] as [number, number, number];
    const darkCanvas = [21, 17, 22] as [number, number, number];
    const darkActive = [42, 38, 43] as [number, number, number];
    const darkPrimary = [255, 255, 255] as [number, number, number];
    const darkMetadata = [166, 165, 166] as [number, number, number];

    expect(contrastRatio(lightPrimary, lightCanvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(lightMetadata, lightCanvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(lightActiveForeground, lightActive)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkPrimary, darkCanvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkMetadata, darkCanvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkPrimary, darkActive)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps the dark foundation calm, layered, and readable", () => {
    const darkCanvas = [23, 25, 28] as [number, number, number];
    const darkSurface = [29, 32, 36] as [number, number, number];
    const darkRaised = [36, 39, 44] as [number, number, number];
    const darkMuted = [40, 43, 49] as [number, number, number];
    const darkFloating = [44, 47, 54] as [number, number, number];
    const darkOverlay = [49, 52, 58] as [number, number, number];
    const darkPrimary = [239, 241, 244] as [number, number, number];
    const darkSecondary = [212, 216, 223] as [number, number, number];
    const darkSupporting = [179, 186, 197] as [number, number, number];
    const darkMetadata = [146, 154, 167] as [number, number, number];
    const surfaces = [
      darkCanvas,
      darkSurface,
      darkRaised,
      darkMuted,
      darkFloating,
      darkOverlay,
    ];

    expect(darkCanvas).not.toEqual([0, 0, 0]);
    expect(new Set(surfaces.map((surface) => surface.join(","))).size).toBe(surfaces.length);
    for (let index = 1; index < surfaces.length; index += 1) {
      expect(relativeLuminance(surfaces[index]) - relativeLuminance(surfaces[index - 1])).toBeGreaterThanOrEqual(0.0035);
    }

    expect(contrastRatio(darkPrimary, darkCanvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkSecondary, darkCanvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkSupporting, darkCanvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkMetadata, darkCanvas)).toBeGreaterThanOrEqual(4.5);
  });
});
