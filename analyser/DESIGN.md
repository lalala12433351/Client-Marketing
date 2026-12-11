# Arcle design system

The living reference is **`/design-system`** (public, no sign-in). Every specimen there is the real component, and the
token values it shows are read from the CSS at runtime, so the page can't drift from the code. This file is the short
written version: principles, where things live, and the rules for changing them.

| What | Where |
| --- | --- |
| Tokens (colour, type, radius, shadow, spacing, motion) and type-role utilities | `app/globals.css` |
| Token catalogue for the reference page (names and intent only) | `app/design-system/tokens.ts` |
| Primitives | `components/ui/*` |
| Charts | `components/charts/*` |
| Data components (KPI, breakdown, summary, timeline, date range, conversation, client and change cards) | `components/data/*` |
| App shell (top bar, sidebar, `Page`, `SectionTitle`) | `components/shell/*` |
| Team-only screens (client list, workspace, billing, inbox) and their editors | `components/admin/*`, routes under `app/admin` |
| Class merging (knows the custom font sizes) | `lib/cn.ts` |
| Number formatting | `lib/format.ts` |

## Principles

1. **The interface is grey; the data is blue.** Chrome, cards and controls are neutral. Every series is the one data
   blue (`chart-line`); the comparison period is grey (`chart-compare`). No colour per metric, channel or tag.
2. **Green, amber and red only mean something:** status, or whether a change is good or bad. Never decoration, never a
   category.
3. **No dots, swatches or bullet markers** in legends, tabs, badges, chart titles, tooltips or timelines. Put colour on
   the data itself.
4. **No decoration.** No gradients, rainbow strips or icon tiles on KPI cards. A KPI card is label, value, change.
5. **Say it once.** No category label above a number that already says it.
6. **Tokens, not values.** No raw hex, `[arbitrary]` sizes or `black/[…]` washes in components.

## Tokens

### Colour

Semantic names only, so a dark theme can swap values without touching components.

| Group | Tokens | Use |
| --- | --- | --- |
| Surfaces | `canvas`, `surface`, `surface-subdued`, `surface-hover`, `topbar` | Page background, cards, subdued sections, row hover |
| Text | `fg`, `fg-secondary`, `fg-disabled` | Body, captions and labels, disabled |
| Borders and focus | `border`, `border-strong`, `focus` | Hairlines, inputs, focus ring |
| Fills | `fill-hover`, `fill-pressed` | Hover and press washes on transparent controls |
| Actions | `primary`, `primary-hover`, … | Primary button only |
| Status | `success`, `warning`, `critical`, `info` (+ `-bg`, `-fill`, `critical-hover`) | `*` is text and icons, `*-bg` a tinted background, `*-fill` a solid bar or ring |
| Data | `chart-line`, `chart-compare`, `chart-1…` | Series and comparison; categorical only where the shape demands it (donut) |
| Identity | `avatar-1…8`, `avatar-fg` | Avatar backgrounds picked from the name |

### Typography

Manrope, tabular figures for numbers, base 14px. Reach for a **role** before a size.

| Role | Size / weight | Use |
| --- | --- | --- |
| `heading-page` | xl / 700 | Page title (`Page`) |
| `heading-section` | lg / 600 | Group of cards (`SectionTitle`) |
| `heading-card` | lg / 700 | Card and modal titles |
| `heading-sub` | base / 600 | Titles inside a card, list rows, form sections |
| `metric` | 2xl / 700, tabular | Headline numbers (KPI, StatCard) |
| `metric-sm` | lg / 600, tabular | Secondary numbers (`Stat`) |
| `caption` | sm, `fg-secondary` | Descriptions, meta, timestamps |
| `tabular` | — | Any number in a column or updating live |

Scale: `text-2xs` (10px, avatar initials, count pips) · `xs` · `sm` · `base` · `lg` · `xl` · `2xl`.

### Spacing, shape, elevation, motion

- **Spacing:** Tailwind's 4px scale. Cards pad 16px (20px from `sm`) and sit 16px apart. Layout tokens:
  `--spacing-topbar`, `--spacing-sidebar`, `--container-page` (`max-w-page`), `--spacing-icon` (`size-icon`, 18px).
- **Icons:** lucide-react. `size-4` inline, `size-icon` in nav and toolbars, `size-5` in banners and empty states.
- **Radius:** `xs` (checkbox) · `sm` · `md` (buttons, inputs) · `lg` (cards) · `xl` (modals).
- **Shadows:** `card`, `button`, `button-secondary`, `button-primary`, `nav-active`, `popover`, `modal`. Only floating
  things cast a real shadow; the rest is a 1px edge.
- **Motion:** `animate-pop-in` (popovers, tooltips), `animate-fade-in` (backdrops), `animate-slide-in` (mobile nav drawer), `animate-slide-in-right` (`Drawer`).
  Ease-out, 100–200ms, disabled under `prefers-reduced-motion`.

## Components

| Need | Use |
| --- | --- |
| Action | `Button` (primary · secondary · tertiary · critical · plain), `LinkButton`, `TextLink` |
| Status / change | `Badge`, `CountBadge`, `Delta` (`goodWhen`: up · down · neutral) |
| Form | `Input`, `SearchInput`, `PasswordInput`, `DateInput`, `Textarea`, `Select`, `Checkbox`, `Switch`, `FormSection` |
| Switch views | `Tabs`, `SegmentedControl`, `ChartTypeSwitch` |
| Container | `Card`, `CardHeader`, `CardSection`, `CardFooter` |
| Rows | `List`, `ListItem` (selectable, expands), `FileLink`, `Table` + `CellStack` |
| Small pieces | `Divider` (horizontal, vertical, labelled), `Stat`, `Avatar` |
| Feedback | `Banner`, `EmptyState`, `Skeleton`, `Toast` (`ToastProvider` + `useToast`, confirmations only) |
| Overlays | `Tooltip`, `Term`, `Popover` + `MenuItem`, `Modal`, `Drawer` (a record to read beside the page) |
| Data | `KpiCard`, `StatCard`, `BreakdownCard`, `BarTrend`, `Sparkline`, `ProgressBar`, `ProgressRing`, `AiSummary`, `Timeline`, `DateRangePicker`, `Conversation` |
| Page | `AppShell` (`homeHref` for the team view), `Page` (`description` under the title), `SectionTitle` |
| Team view | `ClientCard`, `ChangeCard`, `ConnectionRow`, `TagEditor`, `BudgetEditor` |

### Team view

The Arcle team uses the same dashboard views as clients, for any client. Views read their numbers from
`ClientDataProvider` (`lib/data/context.tsx`); `AdminActionsProvider` switches on the team-only controls inside them
(Send update, account changes, tag and budget editors). In the client app it is absent, so those controls never render;
`ReadOnly` turns them off again for "View as client". Add a team-only control the same way: read `useAdminActions()`
and render nothing when it is `null`.

## Changing the system

- Need a value that doesn't exist? Add a token to `app/globals.css` (and to `tokens.ts` so the reference page shows
  it), then use it. Don't inline it.
- Need the same markup in two views? Make it a primitive in `components/ui` and add a specimen to
  `app/design-system/showcase.tsx`.
- Adding a font size? Add it to the `font-size` group in `lib/cn.ts` too, or `cn()` will drop it in merges.
- Before merging, this should find nothing in `components/`:
  `rg "#[0-9a-fA-F]{6}|\[[0-9.]+px\]|black/\[" components`
