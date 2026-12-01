"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, Box, ChevronRight, CircleAlert, Search, Settings } from "lucide-react";

import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage,
  InputGroup, InputGroupAddon, InputGroupInput, NumberField, Progress, RadioGroup, RadioGroupItem, SegmentedControl, SegmentedControlItem,
  ActivityItem, ActivityList, Alert, AlertDescription, AlertDialog, AlertDialogAction,
  AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, AlertTitle, AppearanceControl,
  AttentionItem, AttentionList, Avatar, AvatarFallback, AvatarGroup, Badge, BrandIcon, BrandLockup, Eyebrow,
  BrandWordmark, Button, Card, CardContent, CardDescription, CardFooter, CardHeader,
  CardTitle, Checkbox, CodeBlock, Collapsible, CollapsibleContent, CollapsibleTrigger,
  ConsciaButton, DailyVolumeChart, DataPanel, DataPanelContent, DataPanelFooter, DataPanelHeader, DataTable,
  DateTimeField, DensityControl, Disclosure, Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FilterBar,
  FilterChip, FormSelect, IconButton, IdentityRow, Input, InventoryDesktop, InventoryMobile,
  InventorySurface, LabeledSwitch, LoadingButton, MetricCard, MetricTrend, NavigationTab,
  NavigationTabs, NavigationTabsList, PageHeader, PageToolbar, Popover, PopoverContent,
  PopoverDescription, PopoverTitle, PopoverTrigger, ProviderMark, ResourceRow,
  ResourceRowContent, ResourceRowDescription, ResourceRowIcon, ResourceRowMeta,
  ResourceRowTitle, SearchableSelect, MultiSelect, DatePicker, DateRangePicker, Separator, Sheet, SheetBody, SheetClose, SheetContent,
  SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger, ShortcutHint,
  SidebarNavigation, Skeleton, Spinner, StateView, Stepper, Switch, Table, TableBody, TableCaption,
  TableCell, TableFooter, TableHead, TableHeader, TableRow, Tabs, TabsContent, TabsList,
  TabsTrigger, Textarea, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
  ValueMeter, WorkbenchInspector, WorkbenchInspectorSection, WorkbenchMain, WorkbenchRail,
  WorkbenchSection, WorkbenchSectionHeader, WorkbenchShell,
  ContextMenu, ContextMenuContent, ContextMenuTrigger, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger, FileUpload,
  HoverCard, HoverCardContent, HoverCardTrigger, ScrollArea, Slider, TagInput, Timeline, TimelineItem,
  type SidebarNavigationEntry,
} from "@conscia-labs/design-system";

import { ChartsDemo } from "./charts-demo";

const surface = "rounded-[var(--ds-radius-surface)] border bg-surface p-[var(--ds-surface-padding)]";

const rows = [
  { id: "bedrock", name: "Amazon Bedrock", status: "Connected", resources: 18 },
  { id: "vertex", name: "Vertex AI", status: "Attention", resources: 7 },
  { id: "openai", name: "OpenAI", status: "Connected", resources: 12 },
];

const dailyVolume = Array.from({ length: 30 }, (_, index) => {
  const day = new Date(Date.UTC(2026, 8, 20 + index));
  const value = index === 11 ? 0 : 420 + ((index * 137) % 380) + (day.getUTCDay() % 6 === 0 ? -260 : 0);
  return { date: day.toISOString().slice(0, 10), value, unsuccessful: Math.round(value * (index % 9 === 4 ? 0.18 : 0.03)) };
});

function ComponentDemo({ slug }: { slug: string }) {
  const [searchValue, setSearchValue] = useState("bedrock");
  const [filters, setFilters] = useState(["Status"]);

  switch (slug) {
    case "alert":
      return <div className="grid gap-3"><Alert variant="information"><AlertTitle>Provider catalog updated</AlertTitle><AlertDescription>Three new models are available for evaluation.</AlertDescription></Alert><Alert variant="warning"><AlertTitle>Credential expires soon</AlertTitle><AlertDescription>Rotate the production credential within seven days.</AlertDescription></Alert><Alert variant="success"><AlertTitle>Connection restored</AlertTitle><AlertDescription>Health checks are passing again.</AlertDescription></Alert><Alert dismissible><AlertTitle>Usage export is ready</AlertTitle><AlertDescription>Dismissible alerts remove themselves when closed.</AlertDescription></Alert></div>;
    case "alert-dialog":
      return <AlertDialog><AlertDialogTrigger render={<Button variant="destructive" />}>Disconnect provider</AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Disconnect provider?</AlertDialogTitle><AlertDialogDescription>Applications will lose access until the provider is reconnected.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel render={<Button variant="outline" />}>Cancel</AlertDialogCancel><AlertDialogAction render={<Button variant="destructive" />}>Disconnect</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>;
    case "avatar":
      return <div className={`${surface} flex items-center gap-6`}><Avatar><AvatarFallback>RC</AvatarFallback></Avatar><AvatarGroup max={3} total={6} aria-label="Six workspace members"><Avatar><AvatarFallback>AK</AvatarFallback></Avatar><Avatar><AvatarFallback>JL</AvatarFallback></Avatar><Avatar><AvatarFallback>MN</AvatarFallback></Avatar><Avatar><AvatarFallback>ST</AvatarFallback></Avatar></AvatarGroup><IdentityRow initials="CS" name="Conscia Support" detail="Service account" /></div>;
    case "badge":
      return <div className={`${surface} flex flex-wrap gap-2`}><Badge variant="accent">Featured</Badge><Badge variant="outline">Draft</Badge><Badge variant="information">Syncing</Badge><Badge variant="success">Available</Badge><Badge variant="warning">Limited</Badge><Badge variant="danger">Unavailable</Badge><Badge variant="neutral">Archived</Badge></div>;
    case "brand":
      return <div className="grid gap-4"><div className={`${surface} flex flex-wrap items-center gap-8`}><BrandIcon className="size-12 text-brand dark:text-white" aria-label="Conscia" /><BrandWordmark className="h-9 w-auto text-brand dark:text-white" aria-label="Conscia" /></div><div className={`${surface} grid gap-5`}>{(["sm", "md", "lg"] as const).map((size) => <BrandLockup key={size} product="Beacon" size={size} />)}</div><div className="grid gap-3 md:grid-cols-3">{(["light", "dark", "brand"] as const).map((variant) => <div key={variant} data-sidebar-variant={variant} className="flex h-14 min-w-0 items-center rounded-[var(--ds-radius-surface)] border border-sidebar-border bg-sidebar-header px-3"><BrandLockup product="AI Gateway" size="sm" /></div>)}</div></div>;
    case "button":
      return <div className={`${surface} flex flex-wrap items-center gap-2`}><Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button><Button variant="destructive">Delete</Button><Button disabled>Save rule</Button><LoadingButton pending pendingLabel="Saving…">Save</LoadingButton><IconButton aria-label="Settings"><Settings /></IconButton></div>;
    case "card":
      return <div className="grid gap-4 md:grid-cols-3"><Card><CardHeader><CardTitle>Default</CardTitle><CardDescription>General content surface.</CardDescription></CardHeader><CardContent className="text-sm">Connected resources: 18</CardContent><CardFooter><Button size="sm" variant="outline">View</Button></CardFooter></Card><Card variant="muted"><CardContent className="p-5">Muted supporting surface</CardContent></Card><Card variant="elevated"><CardContent className="p-5">Elevated layered surface</CardContent></Card></div>;
    case "form-controls":
      return <div className={`${surface} max-w-2xl`}><FieldGroup><Field><FieldLabel htmlFor="docs-name">Connection name</FieldLabel><Input id="docs-name" defaultValue="Production gateway" /><FieldDescription>Shown to workspace members. Focus a field to see the accent border and its faint halo.</FieldDescription></Field><Field><FieldLabel htmlFor="docs-provider">Provider</FieldLabel><FormSelect id="docs-provider" value="bedrock" onValueChange={() => undefined} options={[{ value: "bedrock", label: "Amazon Bedrock" }, { value: "vertex", label: "Vertex AI" }]} /></Field><Field><FieldLabel htmlFor="docs-search-provider">Searchable provider</FieldLabel><SearchableSelect id="docs-search-provider" value={searchValue} onValueChange={setSearchValue} options={[{ value: "bedrock", label: "Amazon Bedrock" }, { value: "vertex", label: "Vertex AI" }]} /></Field><Field><FieldLabel htmlFor="docs-renewal">Renewal date</FieldLabel><DatePicker id="docs-renewal" defaultValue={new Date(2026, 11, 31)} /></Field><Field><FieldLabel htmlFor="docs-period">Reporting period</FieldLabel><DateRangePicker id="docs-period" defaultValue={{ from: new Date(2026, 10, 2), to: new Date(2026, 10, 15) }} /></Field><Field><FieldLabel>Fallback providers</FieldLabel><MultiSelect defaultValue={["bedrock", "vertex"]} options={[{ value: "bedrock", label: "Amazon Bedrock" }, { value: "vertex", label: "Vertex AI" }, { value: "azure", label: "Azure OpenAI" }, { value: "anthropic", label: "Anthropic" }]} /></Field><Field><FieldLabel>Labels</FieldLabel><TagInput defaultValue={["production", "eu-west"]} /><FieldDescription>Press Enter or comma to add a label.</FieldDescription></Field><Slider label="Traffic share" showValue defaultValue={40} format={{ style: "unit", unit: "percent" }} /><Slider label="Latency window (ms)" showValue defaultValue={[200, 800]} max={1000} step={50} thumbLabels={["Minimum latency", "Maximum latency"]} /><FileUpload label="Drop a pricing sheet here or browse" description="CSV, up to 5 MB" accept=".csv" /><Field data-invalid><FieldLabel htmlFor="docs-alias">Alias</FieldLabel><Input id="docs-alias" aria-invalid defaultValue="model:auto" /><FieldError>This alias is already in use.</FieldError></Field><Field><FieldLabel htmlFor="docs-expiry">Expires</FieldLabel><DateTimeField id="docs-expiry" timeZone="UTC" defaultValue="2026-12-31T17:00" /><FieldDescription>Entered and enforced in UTC.</FieldDescription></Field><Field><FieldLabel>Monthly budget</FieldLabel><InputGroup><InputGroupAddon>EUR</InputGroupAddon><InputGroupInput inputMode="decimal" defaultValue="2500" /><InputGroupAddon>per month</InputGroupAddon></InputGroup><FieldDescription>Label and help text are connected without ids.</FieldDescription></Field><Field><FieldLabel>Replicas</FieldLabel><NumberField defaultValue={2} min={1} max={8} /></Field><Field><FieldLabel>Routing</FieldLabel><RadioGroup defaultValue="latency" aria-label="Routing"><label className="flex items-center gap-2 text-sm"><RadioGroupItem value="latency" aria-labelledby="docs-routing-latency" /><span id="docs-routing-latency">Lowest latency</span></label><label className="flex items-center gap-2 text-sm"><RadioGroupItem value="cost" aria-labelledby="docs-routing-cost" /><span id="docs-routing-cost">Lowest cost</span></label><label className="flex items-center gap-2 text-sm"><RadioGroupItem value="pinned" disabled aria-labelledby="docs-routing-pinned" /><span id="docs-routing-pinned">Pinned provider</span></label></RadioGroup></Field><div className="grid gap-[var(--ds-field-label-gap)]"><span id="docs-result-view-label" className="ds-type-label">Result view</span><SegmentedControl aria-labelledby="docs-result-view-label" defaultValue="table"><SegmentedControlItem value="table">Table</SegmentedControlItem><SegmentedControlItem value="list">List</SegmentedControlItem><SegmentedControlItem value="json">JSON</SegmentedControlItem></SegmentedControl></div><Field><FieldLabel htmlFor="docs-notes">Notes</FieldLabel><Textarea id="docs-notes" placeholder="Optional context" /></Field><label className="flex items-center gap-2 text-sm"><Checkbox aria-labelledby="docs-preferred-provider-label" defaultChecked /><span id="docs-preferred-provider-label">Use as preferred provider</span></label><label className="flex items-center justify-between gap-4 text-sm"><span id="docs-health-checks-label">Automatic health checks</span><Switch aria-labelledby="docs-health-checks-label" defaultChecked /></label><label className="flex items-center justify-between gap-4 text-sm"><span id="docs-connection-label">Connection</span><LabeledSwitch aria-labelledby="docs-connection-label" defaultChecked onLabel="ON" offLabel="OFF" /></label></FieldGroup></div>;
    case "disclosure":
      return <div className="grid gap-5"><div className={surface}><Disclosure summary="Advanced settings" count={3}><p className="text-sm text-text-supporting">Retry, timeout, and fallback configuration.</p></Disclosure></div><Accordion defaultValue={["limits"]}><AccordionItem value="limits"><AccordionTrigger>Rate limits</AccordionTrigger><AccordionContent>600 requests per minute for each API key.</AccordionContent></AccordionItem><AccordionItem value="retries"><AccordionTrigger>Retries</AccordionTrigger><AccordionContent>Failed requests retry twice with backoff.</AccordionContent></AccordionItem><AccordionItem value="fallback"><AccordionTrigger>Fallback</AccordionTrigger><AccordionContent>Requests fall back to the next provider in the route.</AccordionContent></AccordionItem></Accordion><Collapsible className={surface}><CollapsibleTrigger className="font-medium">Show advanced settings</CollapsibleTrigger><CollapsibleContent className="pt-3 text-sm text-text-supporting">Advanced retry and timeout configuration.</CollapsibleContent></Collapsible><Tabs defaultValue="overview"><TabsList><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="usage">Usage</TabsTrigger></TabsList><TabsContent value="overview" className="pt-3 text-sm"><Tabs variant="nested" defaultValue="rules"><TabsList aria-label="Overview sections"><TabsTrigger value="rules">Rules</TabsTrigger><TabsTrigger value="history">History</TabsTrigger></TabsList><TabsContent value="rules" className="pt-3 text-sm text-text-supporting">Nested tabs stay quieter than page tabs.</TabsContent><TabsContent value="history" className="pt-3 text-sm text-text-supporting">Rule history.</TabsContent></Tabs></TabsContent><TabsContent value="usage" className="pt-3 text-sm">Usage content</TabsContent></Tabs><NavigationTabs><NavigationTabsList><NavigationTab href="#overview" active>Overview</NavigationTab><NavigationTab href="#credentials">Credentials</NavigationTab><NavigationTab href="#activity">Activity</NavigationTab></NavigationTabsList></NavigationTabs></div>;
    case "menus-and-overlays":
      return <TooltipProvider><div className={`${surface} flex flex-wrap gap-2`}><Sheet><SheetTrigger render={<Button variant="outline" />}>Open sheet</SheetTrigger><SheetContent><SheetHeader><SheetTitle>Connection settings</SheetTitle><SheetDescription>Edit supporting configuration.</SheetDescription></SheetHeader><SheetBody>Sheet content</SheetBody><SheetFooter><SheetClose render={<Button variant="outline" />}>Close</SheetClose><Button>Save</Button></SheetFooter></SheetContent></Sheet><Popover><PopoverTrigger render={<Button variant="outline" />}>Open popover</PopoverTrigger><PopoverContent><PopoverTitle>Provider status</PopoverTitle><PopoverDescription>All health checks are passing.</PopoverDescription></PopoverContent></Popover><Tooltip><TooltipTrigger render={<IconButton aria-label="More information"><CircleAlert /></IconButton>} /><TooltipContent>Credential rotation guidance</TooltipContent></Tooltip><DropdownMenu><DropdownMenuTrigger render={<Button variant="outline" />}>View options</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuLabel inset>Columns</DropdownMenuLabel><DropdownMenuCheckboxItem defaultChecked>Status</DropdownMenuCheckboxItem><DropdownMenuCheckboxItem>Region</DropdownMenuCheckboxItem><DropdownMenuSeparator /><DropdownMenuLabel inset>Sort by</DropdownMenuLabel><DropdownMenuRadioGroup defaultValue="name"><DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem><DropdownMenuRadioItem value="updated">Last updated</DropdownMenuRadioItem></DropdownMenuRadioGroup></DropdownMenuContent></DropdownMenu><span className="self-center text-sm">Owned by <HoverCard><HoverCardTrigger href="#platform-team" className="font-medium text-text-link underline underline-offset-4">Platform team</HoverCardTrigger><HoverCardContent><p className="font-semibold">Platform team</p><p className="mt-1 text-text-supporting">Owns gateway routing and provider credentials. 12 members.</p></HoverCardContent></HoverCard></span><ContextMenu><ContextMenuTrigger className="flex h-9 items-center rounded-md border border-dashed border-control-border px-3 text-sm text-text-supporting">Right-click this area</ContextMenuTrigger><ContextMenuContent><DropdownMenuItem>Rename</DropdownMenuItem><DropdownMenuItem>Duplicate</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem variant="danger">Delete</DropdownMenuItem></ContextMenuContent></ContextMenu></div></TooltipProvider>;
    case "table":
      return <div className="overflow-hidden rounded-[var(--ds-radius-surface)] border bg-surface"><Table><TableCaption>Provider connections</TableCaption><TableHeader><TableRow><TableHead>Provider</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Resources</TableHead></TableRow></TableHeader><TableBody>{rows.map((row) => <TableRow key={row.id} data-selected={row.id === "bedrock" ? "true" : undefined}><TableCell className="font-medium">{row.name}</TableCell><TableCell>{row.status}</TableCell><TableCell className="text-right">{row.resources}</TableCell></TableRow>)}</TableBody><TableFooter><TableRow><TableCell colSpan={2}>Total resources</TableCell><TableCell className="text-right">37</TableCell></TableRow></TableFooter></Table></div>;
    case "stepper":
      return <div className={`${surface} grid gap-8`}><Stepper aria-label="Create API key" currentStep={1} steps={[{ id: "details", label: "Details" }, { id: "scope", label: "Scope" }, { id: "review", label: "Review" }]} /><Stepper aria-label="Pricing editor" orientation="vertical" currentStep={1} steps={[{ id: "rates", label: "Rates", description: "Input and output prices" }, { id: "review", label: "Review", description: "Check the immutable draft" }, { id: "publish", label: "Publish" }]} /></div>;
    case "supporting-primitives":
      return <div className={`${surface} grid gap-5`}><Breadcrumb><BreadcrumbItem><BreadcrumbLink href="#">Workspace</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbLink href="#">AI Models</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Claude Sonnet 4</BreadcrumbPage></BreadcrumbItem></Breadcrumb><div className="grid max-w-md gap-4"><Progress label="Importing models" value={64} showValue /><Progress label="Checking credentials" size="sm" /></div><Separator /><div className="flex flex-wrap items-center gap-4"><Spinner size="sm" label="Loading" /><Spinner label="Loading" /><Spinner size="lg" label="Loading" /><ShortcutHint label="Command K">⌘K</ShortcutHint><FilterChip label="Provider" value="Bedrock" onRemove={() => undefined} /></div><Separator /><div className="grid gap-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></div><Separator /><ScrollArea className="h-32 max-w-md rounded-md border" aria-label="Recent requests"><ul className="grid gap-2 p-3 text-sm">{Array.from({ length: 12 }, (_, index) => <li key={index}>Request {index + 1} routed to Amazon Bedrock</li>)}</ul></ScrollArea></div>;
    case "application-shell":
      return <div className="overflow-hidden rounded-[var(--ds-radius-surface)] border bg-canvas"><div className="flex h-12 items-center gap-3 border-b bg-surface px-4"><BrandIcon className="size-5 text-brand dark:text-white" /><span className="font-semibold">Integrated header</span><div className="ml-auto h-7 w-40 rounded border bg-surface-control" /></div><div className="grid min-h-64 grid-cols-[12rem_1fr]"><div className="border-r bg-surface-muted p-3"><div className="ds-type-eyebrow text-text-supporting">Workspace</div><div className="mt-3 rounded-md bg-selection-background px-3 py-2 text-sm font-semibold text-selection-foreground">Overview</div></div><div className="p-5"><div className="ds-type-section-title">Main region</div><p className="mt-2 text-sm text-text-supporting">The real shell also owns collapse, drawer, inspector, and responsive geometry.</p><Button render={<Link href="/shell-navigation" />} variant="outline" size="sm" className="mt-4">Open shell reference</Button></div></div></div>;
    case "sidebar-navigation": {
      const entries: SidebarNavigationEntry[] = [{ type: "group", id: "delivery", label: "Delivery", items: [{ id: "overview", label: "Overview", icon: <Activity />, active: true }, { id: "services", label: "Services", icon: <Box /> }] }, { type: "submenu", id: "settings", label: "Settings", icon: <Settings />, items: [{ id: "members", label: "Members" }, { id: "access", label: "Access control" }] }];
      return <div className="max-w-64 rounded-[var(--ds-radius-surface)] border bg-sidebar-canvas p-3 text-sidebar-primary-text"><SidebarNavigation entries={entries} renderLink={(item, props) => <a href={`#${item.id}`} {...props} />} /></div>;
    }
    case "page-composition":
      return <div className="overflow-hidden rounded-[var(--ds-radius-surface)] border bg-surface"><PageHeader title="Provider connection" description="Configure routing and credentials." actions={<Button size="sm">Save changes</Button>} /><PageToolbar aria-label="Connection tools"><Button variant="outline" size="sm">Test connection</Button></PageToolbar><div className="grid gap-2 p-5 text-sm"><div className="flex justify-between"><span className="text-text-supporting">Status</span><Badge variant="success">Connected</Badge></div><div className="flex justify-between"><span className="text-text-supporting">Region</span><span>eu-west-1</span></div></div></div>;
    case "inventory-and-tables":
      return <InventorySurface><InventoryDesktop><DataTable data={rows} columns={[{ id: "name", header: "Provider", cell: (row) => <strong>{row.name}</strong>, accessor: (row) => row.name, sortable: true }, { id: "status", header: "Status", cell: (row) => <Badge variant={row.status === "Connected" ? "success" : "warning"}>{row.status}</Badge> }, { id: "resources", header: "Resources", cell: (row) => row.resources, accessor: (row) => row.resources, sortable: true }]} getRowId={(row) => row.id} /></InventoryDesktop><InventoryMobile>{rows.map((row) => <div key={row.id} className="flex items-center justify-between p-4"><div><div className="font-medium">{row.name}</div><div className="text-sm text-text-supporting">{row.resources} resources</div></div><Badge variant={row.status === "Connected" ? "success" : "warning"}>{row.status}</Badge></div>)}</InventoryMobile></InventorySurface>;
    case "metrics-and-data-panels":
      return <div className="grid gap-4 lg:grid-cols-2"><div className={`${surface} lg:col-span-2`}><DailyVolumeChart title="Daily requests" summaryLabel="Daily requests" unit="requests" start="2026-09-20" end="2026-10-19" data={dailyVolume} /></div><MetricCard label="Deployment frequency" description="Production deploys per week" value="4.4" unit="/ week" trend={<MetricTrend direction="up" sentiment="positive" value="43%" accessibleLabel="Up 43 percent, positive" />} visualization={<div className="h-full bg-[linear-gradient(135deg,transparent_45%,var(--chart-series-1)_46%,var(--chart-series-1)_49%,transparent_50%)] opacity-70" />} visualizationSummary="Deployment frequency rises across the period." /><DataPanel><DataPanelHeader title="Reliability" status={<Badge variant="success">Healthy</Badge>} /><DataPanelContent><div className="divide-y">{[["Success rate", "99.4%"], ["Mean recovery", "39 min"], ["Availability", "99.98%"]].map(([label, value]) => <div key={label} className="flex justify-between p-4"><span>{label}</span><strong>{value}</strong></div>)}</div></DataPanelContent><DataPanelFooter>Updated 2 minutes ago</DataPanelFooter></DataPanel><ValueMeter label="Monthly budget" value={68} /></div>;
    case "charts":
      return <ChartsDemo />;
    case "activity-and-attention":
      return <div className="grid gap-6 lg:grid-cols-2"><AttentionList><AttentionItem tone="danger" title="Job success rate below SLO" description="99.2% against a 99.5% target" /><AttentionItem tone="warning" title="Recovery time increased" description="Up 54% for 13 days" /></AttentionList><ActivityList><ActivityItem leading={<span className="mt-1 block size-2 rounded-full bg-success" />} title="checkout-api" description="Deployed by r.chen" metadata="12 minutes ago" trailing={<code>a3f9b21</code>} layout="compact" /><ActivityItem leading={<span className="mt-1 block size-2 rounded-full bg-danger" />} title="workers" description="Deployment failed" metadata="2 hours ago" trailing={<Badge variant="danger">Failed</Badge>} layout="compact" /></ActivityList><Timeline className="lg:col-span-2"><TimelineItem tone="success" title="Deployment succeeded" description="checkout-api a3f9b21 is live in production." time="12:40" /><TimelineItem tone="warning" title="Health check slow" description="p95 latency above 800 ms for four minutes." time="12:31" /><TimelineItem title="Deployment started" description="Triggered by r.chen." time="12:28" /></Timeline></div>;
    case "state-and-feedback":
      return <div className="grid gap-4 lg:grid-cols-2"><StateView className="rounded-[var(--ds-radius-surface)] border bg-surface" icon={<Search />} title="No matching resources" description="Adjust your filters or try another search term." action={<Button variant="outline">Clear search</Button>} /><StateView size="compact" className="rounded-[var(--ds-radius-surface)] border bg-surface" icon={<Search />} title="No alerts" description="Compact empty states fit inside sections and tabs." /></div>;
    case "filters-and-preferences":
      return <div className={`${surface} grid gap-5`}><FilterBar onClearAll={() => setFilters([])}>{filters.includes("Status") ? <FilterChip label="Status" value="Connected" onRemove={() => setFilters([])} /> : null}</FilterBar><Separator /><div className="flex flex-wrap gap-6"><AppearanceControl /><DensityControl /></div></div>;
    case "workbench":
      return <WorkbenchShell className="grid min-h-72 overflow-hidden rounded-[var(--ds-radius-surface)] border bg-surface md:grid-cols-[4rem_13rem_minmax(0,1fr)_13rem]"><WorkbenchRail variant="global" className="border-r bg-brand p-3 text-brand-foreground"><BrandIcon className="size-6 text-brand-foreground dark:text-brand-foreground" /></WorkbenchRail><WorkbenchRail variant="secondary" className="border-r p-3"><WorkbenchSection><WorkbenchSectionHeader title="Resources" metadata="3" /><ResourceRow selected className="mt-3"><ResourceRowIcon><Box /></ResourceRowIcon><ResourceRowContent><ResourceRowTitle>AI models</ResourceRowTitle><ResourceRowMeta>5 available</ResourceRowMeta></ResourceRowContent></ResourceRow></WorkbenchSection></WorkbenchRail><WorkbenchMain className="p-5"><h3 className="ds-type-section-title">Primary work area</h3><p className="mt-2 text-sm text-text-supporting">Focused tools and content.</p></WorkbenchMain><WorkbenchInspector className="border-l p-4"><WorkbenchInspectorSection label="Details"><ResourceRowDescription>Contextual metadata.</ResourceRowDescription></WorkbenchInspectorSection></WorkbenchInspector></WorkbenchShell>;
    case "content-helpers": {
      const requestSnippets = [
        {
          value: "typescript",
          label: "TypeScript",
          code: 'const response = await fetch("/api/models", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "example-model", prompt: "Summarize the current deployment status." }) });',
        },
        {
          value: "python",
          label: "Python",
          code: 'response = requests.post("/api/models", headers={"Content-Type": "application/json"}, json={"model": "example-model", "prompt": "Summarize the current deployment status."})',
        },
        {
          value: "environment",
          label: "Environment",
          code: "MODEL_NAME=example-model\nREQUEST_TIMEOUT_SECONDS=30\nCLIENT_REGION=eu-west-1",
        },
      ];

      return (
        <div className="grid gap-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className={surface}>
              <ProviderMark
                name="Amazon Bedrock"
                shortName="AB"
                description="Connected and ready"
              />
              <div className="mt-4 border-t border-border-subtle pt-4">
                <Eyebrow category="Press release" meta="October 8, 2026" dateTime="2026-10-08" />
                <p className="ds-type-card-title mt-1">Conscia appoints a new managing director</p>
              </div>
            </div>
            <CodeBlock
              snippets={[
                {
                  value: "tsx",
                  label: "React",
                  code: 'import { ProviderMark } from "@conscia-labs/design-system";\n\n<ProviderMark name="Amazon Bedrock" />',
                },
              ]}
            />
          </div>
          <section className="grid gap-2">
            <h3 className="ds-type-ui font-semibold">Constrained container</h3>
            <p className="ds-type-metadata text-text-supporting">
              A narrow card or desktop rail keeps the format choices and copy action
              available.
            </p>
            <div
              data-testid="code-block-constrained-container"
              className="w-full max-w-[15.5rem]"
            >
              <CodeBlock
                selectorLabel="Request example"
                copyLabel="Copy complete request with environment details"
                snippets={requestSnippets}
              />
            </div>
          </section>
        </div>
      );
    }
    case "conscia-aliases":
      return <div className="grid gap-4"><Alert variant="warning"><AlertTitle>Compatibility only</AlertTitle><AlertDescription>Use canonical component names in all new code.</AlertDescription></Alert><div className={`${surface} flex items-center gap-3`}><ConsciaButton>Legacy alias</ConsciaButton><ChevronRight className="text-text-supporting" /><Button>Button</Button></div></div>;
    default:
      return <div className={surface}>Component preview unavailable.</div>;
  }
}

export { ComponentDemo };
