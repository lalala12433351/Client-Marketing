/**
 * Token catalogue for the /design-system reference. Values are read from the live CSS at runtime,
 * so this file only names tokens and says what each one is for. Keep it in step with globals.css.
 */

export type ColorToken = { name: string; use: string };
export type ColorGroup = { title: string; description: string; tokens: ColorToken[] };

export const colorGroups: ColorGroup[] = [
  {
    title: "Surfaces",
    description: "Grey canvas, white cards. The chrome (sidebar, top bar) shares one grey so it reads as a frame.",
    tokens: [
      { name: "canvas", use: "Page background" },
      { name: "surface", use: "Cards, inputs, popovers" },
      { name: "surface-hover", use: "Row and menu item hover" },
      { name: "surface-subdued", use: "Table head, selected row, expanded panel" },
      { name: "sidebar", use: "Navigation sidebar" },
      { name: "nav-hover", use: "Nav item hover" },
      { name: "nav-active", use: "Current nav item" },
      { name: "topbar", use: "Top bar, translucent over content" },
      { name: "tooltip", use: "Tooltip background" },
      { name: "overlay", use: "Modal and drawer backdrop" },
      { name: "fill-hover", use: "Hover wash on transparent controls" },
      { name: "fill-pressed", use: "Pressed wash on transparent controls" },
    ],
  },
  {
    title: "Text",
    description: "Two greys do almost all the work: primary for content, secondary for everything supporting it.",
    tokens: [
      { name: "fg", use: "Body text, titles, values" },
      { name: "fg-secondary", use: "Captions, labels, meta" },
      { name: "fg-disabled", use: "Placeholders, disabled text" },
      { name: "link", use: "Inline links" },
      { name: "link-hover", use: "Link hover" },
    ],
  },
  {
    title: "Borders and focus",
    description: "Hairlines separate; they never decorate.",
    tokens: [
      { name: "border", use: "Dividers, card sections, table rows" },
      { name: "border-strong", use: "Hover borders, off switches" },
      { name: "border-input", use: "Form control outline" },
      { name: "focus", use: "Focus ring" },
    ],
  },
  {
    title: "Actions",
    description: "Primary is near-black, not blue. Selected states are grey.",
    tokens: [
      { name: "primary", use: "Primary button, checked controls" },
      { name: "primary-hover", use: "Primary button hover" },
      { name: "brand-soft", use: "Selected segmented item" },
      { name: "critical-hover", use: "Destructive button hover" },
    ],
  },
  {
    title: "Status",
    description: "Green, amber and red mean status or change, nothing else. Text tone, callout background and bar fill.",
    tokens: [
      { name: "success", use: "Good change, active" },
      { name: "success-bg", use: "Success banner" },
      { name: "warning", use: "Needs attention, learning" },
      { name: "warning-bg", use: "Warning banner" },
      { name: "warning-fill", use: "Amber progress bar or ring" },
      { name: "critical", use: "Bad change, errors" },
      { name: "critical-bg", use: "Error banner, invalid field" },
      { name: "info", use: "Informational icon" },
      { name: "info-bg", use: "Info banner" },
      { name: "neutral-bg", use: "Count pills, tracks, skeletons" },
    ],
  },
  {
    title: "Data",
    description: "One blue for every series; grey for the comparison period. Breakdowns use tints of the blue, darkest first.",
    tokens: [
      { name: "chart-line", use: "Every series, sparklines, progress" },
      { name: "chart-1", use: "Breakdown 1" },
      { name: "chart-2", use: "Breakdown 2" },
      { name: "chart-3", use: "Breakdown 3" },
      { name: "chart-4", use: "Breakdown 4" },
      { name: "chart-5", use: "Breakdown 5 / other" },
      { name: "chart-6", use: "Breakdown 6 / other" },
      { name: "chart-previous", use: "Previous period" },
      { name: "chart-grid", use: "Gridlines, empty donut track" },
    ],
  },
  {
    title: "Identity",
    description: "Avatars only, picked from the name so a workspace keeps its colour. Never for data or status.",
    tokens: Array.from({ length: 8 }, (_, i) => ({ name: `avatar-${i + 1}`, use: "Avatar background" })),
  },
];

export const typeScale = [
  { name: "2xs", use: "Notification counts" },
  { name: "xs", use: "Chart axes, kbd hints, count pills" },
  { name: "sm", use: "Captions, table heads, badges, help text" },
  { name: "base", use: "Body, controls, table cells (default)" },
  { name: "lg", use: "Card and section titles" },
  { name: "xl", use: "Page title, donut totals" },
  { name: "2xl", use: "Headline metric" },
];

export const typeRoles = [
  { cls: "heading-page", sample: "Overview", use: "One per page, in Page" },
  { cls: "heading-section", sample: "Finances breakdown", use: "Between groups of cards, SectionTitle" },
  { cls: "heading-card", sample: "Daily ad spend", use: "CardHeader, Modal title" },
  { cls: "heading-sub", sample: "Request a call", use: "List rows, form groups, StatCard" },
  { cls: "metric", sample: "₹1,32,480", use: "KPI and stat card value" },
  { cls: "metric-sm", sample: "4,812", use: "Stat in a row of secondary numbers" },
  { cls: "caption", sample: "vs previous 30 days", use: "Anything that supports a title or number" },
];

export const spacing = [1, 2, 3, 4, 5, 6, 8, 10];

export const layoutTokens = [
  { name: "--spacing-topbar", use: "Top bar height" },
  { name: "--spacing-sidebar", use: "Sidebar width" },
  { name: "--container-page", use: "Max content width (max-w-page)" },
  { name: "--spacing-icon", use: "Nav and toolbar icons (size-icon)" },
];

export const radii = [
  { name: "xs", use: "Checkbox" },
  { name: "sm", use: "Small chips" },
  { name: "md", use: "Buttons, inputs, menu items" },
  { name: "lg", use: "Cards, popovers, banners" },
  { name: "xl", use: "Modals" },
];

export const shadows = [
  { name: "card", use: "Every card" },
  { name: "button", use: "Base button edge" },
  { name: "button-secondary", use: "Secondary button" },
  { name: "button-primary", use: "Primary and critical buttons" },
  { name: "nav-active", use: "Current nav item" },
  { name: "popover", use: "Popovers, menus, tooltips" },
  { name: "modal", use: "Modals, mobile drawer" },
];

export const motion = [
  { name: "pop-in", cls: "animate-pop-in", use: "Popovers, modals: 160ms" },
  { name: "fade-in", cls: "animate-fade-in", use: "Tooltips, backdrops: 160ms" },
  { name: "slide-in", cls: "animate-slide-in", use: "Mobile drawer: 200ms" },
  { name: "slide-in-right", cls: "animate-slide-in-right", use: "Side drawer from the right (Drawer): 200ms" },
];
