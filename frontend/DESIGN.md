# Design System

Auto-extracted from codebase. Source of truth: `src/@core/theme/`.

---

## Color

### Strategy: Restrained

One accent (primary blue) ≤10% of surface. Neutrals tinted toward cool purple-grey. Dark mode default.

### Palette

| Role                 | Light     | Dark      | Usage                                   |
| -------------------- | --------- | --------- | --------------------------------------- |
| primary              | `#0A6DB9` | `#16B1FF` | CTAs, active states, focus rings, links |
| primary.light        | `#0F73C0` | `#32BAFF` | Hover highlights, info chips            |
| primary.dark         | `#08599A` | `#139CE0` | Pressed state                           |
| primary.contrastText | `#FFF`    | `#1a1625` | Text and icons on primary fills         |
| secondary            | `#8A8D93` | `#8A8D93` | Muted actions, secondary buttons        |
| success              | `#56CA00` | `#56CA00` | Present/check-in, positive status       |
| error                | `#FF4C51` | `#FF4C51` | Validation errors, absent/alert status  |
| warning              | `#FFB400` | `#FFB400` | Late/partial attendance                 |
| purple (other)       | `#9155FD` | `#9155FD` | Used sparingly for special roles        |

The light-mode primary is dark enough to work as text on `background.paper`, `background.default` and the bordered skin, and under white text (≥ 4.5:1 on each). Dark mode keeps the bright blue because it is used as text on dark surfaces; anything drawn on a primary fill (contained buttons, the active menu item) uses `primary.contrastText`, never hard-coded white.

### User-chosen accent

Under ตั้งค่าบัญชี → รูปลักษณ์ each user can replace the accent with one of the seven presets in `src/@core/theme/appearance.ts` (`COLOR_PRESETS`); blue is the default and the one documented above. Every preset meets the same contrast rule (`__tests__/palette.spec.ts`), so components only ever use `primary.*` and never a hard-coded blue.

### Status colours used as text

`main` of success, error, warning, info, secondary and `other` is too pale for text in light mode, and `dark` too dim in dark mode. Anything that is text or a small icon in a status colour (figures in reports, chips and avatars with `skin='light'`) uses the `text` shade instead: `success.text` in `sx`, or `textShade(theme.palette, 'success')` in code. `primary.text` is `primary.main`, except for the blue preset in light mode. `palette.spec.ts` checks every `text` shade on `background.paper`, `background.default` and on a 12% tint of its own `main`; the report sent to the printer uses `PRINT_TEXT_SHADES`.

### Surfaces

| Token                      | Light     | Dark      | Use                                             |
| -------------------------- | --------- | --------- | ----------------------------------------------- |
| customColors.frameBg       | `#ECF0F5` | `#0B1118` | Side menu and the frame around the page         |
| background.default         | `#FAFBFD` | `#111923` | The page, a sheet with a border on the frame    |
| background.paper           | `#FFFFFF` | `#192432` | Cards, table rows, dialogs                      |
| customColors.tableHeaderBg | `#F1F4F8` | `#202D3C` | Table headers, dialog footers                   |
| divider                    | `#D5DCE5` | `#2E3B4A` | Borders between all of the above                |

### Text

| Role           | Light                  | Dark                      |
| -------------- | ---------------------- | ------------------------- |
| text.primary   | `rgba(58,53,65, 0.98)` | `rgba(231,227,252, 0.98)` |
| text.secondary | `rgba(58,53,65, 0.85)` | `rgba(231,227,252, 0.85)` |
| text.disabled  | `rgba(58,53,65, 0.50)` | `rgba(231,227,252, 0.50)` |
| headerText     | `#637381`              | —                         |

### Border on inputs (OutlinedInput)

The border is the only thing marking a field's bounds, so it must stay ≥ 3:1 against `background.paper` (WCAG 1.4.11).

- Default: `rgba(main, 0.6)` light / `rgba(main, 0.45)` dark
- Hover: `rgba(main, 0.7)` light / `rgba(main, 0.55)` dark
- Disabled: `text.disabled`

---

## Typography

### Font Stack

```
Kanit, 'Noto Sans Thai', Sarabun, sans-serif, -apple-system, BlinkMacSystemFont, ...
```

Kanit is primary. Thai glyph coverage via Noto Sans Thai fallback. `responsiveFontSizes: true`.

Users may switch the Thai family under Appearance → แบบอักษรภาษาไทย. Sarabun, Prompt, Noto Sans Thai, IBM Plex Sans Thai and Anuphan load from Google Fonts at runtime; OpenEkkamai ships with the app (`src/app/fonts/`, SIL OFL 1.1, Regular only).

### Scale

| Variant   | Weight | Letter Spacing | Notes                                   |
| --------- | ------ | -------------- | --------------------------------------- |
| h1        | 500    | -1.5px         |                                         |
| h2        | 500    | -0.5px         |                                         |
| h3        | 500    | 0              |                                         |
| h4        | 500    | 0.25px         |                                         |
| h5        | 500    | 0              |                                         |
| h6        | 400    | 0.15px         |                                         |
| subtitle1 | —      | 0.15px         | color: text.primary                     |
| subtitle2 | —      | 0.1px          | color: text.secondary — section labels  |
| body1     | —      | 0.15px         | color: text.primary                     |
| body2     | —      | 0.15px         | lineHeight 1.5, color: text.secondary   |
| caption   | —      | 0.4px          | color: text.secondary — metadata, dates |
| button    | 500    | 0.3px          |                                         |
| overline  | —      | 1px            | color: text.secondary                   |

### Patterns in use

- Section labels: `variant='subtitle2'` + `color='text.secondary'` + `fontWeight: 500`
- Dialog header: `variant='h6'` for title, `variant='caption'` for date subtitle
- InfoRow labels: `variant='caption'` stacked above value
- Status text: `variant='body2'`

---

## Spacing

Base unit: `0.25rem` (4px). All spacing uses MUI's `theme.spacing(n)` = `n × 0.25rem`.

| Factor | Value | Usage                                      |
| ------ | ----- | ------------------------------------------ |
| 0.5    | 2px   | Icon gaps, tight inline                    |
| 1      | 4px   | Small gaps                                 |
| 2      | 8px   | Compact padding                            |
| 2.5    | 10px  | Inner Grid spacing, dense sections         |
| 3      | 12px  | Section Grid spacing                       |
| 4      | 16px  | Standard padding                           |
| 5      | 20px  | Card/CardContent/CardHeader/Dialog padding |
| 6      | 24px  | Section gaps                               |

### Rhythm rule

Vary spacing between sections for visual rhythm. Never uniform padding top-to-bottom.

### Fixed values

Phones (`xs`) use one step less than larger screens, so a page keeps its proportions at every width.

| Element                                                                         | Phone                                                                | `sm` and up                                         |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------- |
| Page container                                                                  | `spacing={{ xs: 4, md: 6 }}`: 16px between the header and its blocks | 24px from `md` (992px)                              |
| `PageHeader`                                                                    | 16px between the title row and its stats                             | 20px                                                |
| Stats card, card list rows and filter rows inside a card: `p: { xs: 4, sm: 5 }` | 16px                                                                 | 20px                                                |
| `CardContent`                                                                   | 16px                                                                 | 20px                                                |
| `CardActions`                                                                   | 12px 16px                                                            | 16px 20px                                           |
| Toolbar directly above a grid (list pages)                                      | `px: 12px`, `pt: 16px`, `pb: 12px`                                   | `px: 16px` (20px from `lg`), `pt: 20px`, `pb: 16px` |

A page container never uses a fixed `spacing={6}`: on a phone that leaves 24px gutters where every other page has 16px.

---

## Shape

Source of truth: `src/@core/theme/tokens/shape.ts`.

| Token     |  Value | Usage                                                                       |
| --------- | -----: | --------------------------------------------------------------------------- |
| `compact` |    4px | Nested controls and dense menu items                                        |
| `control` |    6px | Button, Input, Select and pagination controls (list filters take `surface`) |
| `surface` |    8px | Card, Dialog, Alert, summary and data surfaces                              |
| `inset`   |    4px | Standard inset used by segmented controls                                   |
| `full`    | 9999px | Status chips and pill controls                                              |
| `circle`  |    50% | Avatar, status dot and circular progress                                    |

For concentric nested rectangles, calculate the inner radius from `R_inner = R_outer - inset`. Do not assign an unrelated radius to the inner element.

`control` and `surface` are not fixed: they follow the corner radius the user picks under ตั้งค่าบัญชี → รูปลักษณ์ (`CORNER_RADII`: small 4/3px, medium 8/6px, large 14/10px). `ThemeComponent` writes the choice to `--shape-control` and `--shape-surface`, and the tokens read those variables with the medium values as fallback, so the tokens keep working in a bare MUI theme.

`theme.shape.borderRadius` resolves to `surface`. Feature migrations should use the semantic tokens directly; legacy component overrides remain unchanged until their owning screens are visually verified.

---

## Elevation

Source: `src/@core/theme/shadows/index.ts`. Shadow color: `rgba(58,53,65, …)` light / `rgba(19,17,32, …)` dark.

| Level | Usage                                                   |
| ----- | ------------------------------------------------------- |
| 0     | Bordered skin, flat                                     |
| 3     | Contained buttons                                       |
| 6     | Cards, Dialogs (`0px 2px 10px 0px rgba(58,53,65, 0.1)`) |

Dialogs do **not** have extra border in `default` skin — box-shadow only.

---

## Motion

View transitions: `200ms cubic-bezier(0.4, 0, 0.2, 1)`.

```css
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes fade-out {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-10px);
  }
}
```

`prefers-reduced-motion`: collapses all animations to `0.01ms`.

Do not animate layout properties. No bounce, no elastic.

---

## Components

### Button

```
root:      padding spacing(1.875, 3),  borderRadius 5, fontWeight 500
contained: padding spacing(1.875, 5.5), boxShadow[3]
outlined:  padding spacing(1.625, 5.25)
sizeSmall: padding spacing(1, 2.25)
sizeLarge: padding spacing(2.125, 5.5)
```

Loading state: `CircularProgress size={16} color='inherit'` as `startIcon`.

Secondary text actions (map, preview): `variant='text'` `size='small'` `color='secondary'` or `color='primary'`, `sx={{ fontSize:'0.72rem', px:1, minWidth:0 }}`.

### Card

- `boxShadow: shadows[6]`
- Padding: `spacing(5)` on CardHeader and CardContent (`spacing(4)` on a phone), `spacing(3, 4)` on CardActions on a phone and `spacing(4, 5)` from `sm` up
- Border only when `skin === 'bordered'`

### Dialog

- Header: `AppDialogTitle` (`src/@core/components/dialogs/`), never a bare `DialogTitle`. Title on the left, an optional grey `description` under it, and the close button in the corner. `media` holds an avatar.
- Body: `DialogContent` without its own padding. Field labels sit above the box; the theme does this for every field in a dialog. Use `spacing={4}` between fields.
- Footer: `DialogActions` without `sx`. The theme draws the line and the tint and aligns the buttons to the right (equal widths on a phone). Cancel comes first (`variant='outlined' color='inherit'`), the main action last (`contained`).
- Only the body scrolls, so the title and the buttons stay in view. A `form` may wrap the body and the footer.
- A panel from the right (`Drawer anchor='right'`) is built from the same three parts, with the footer at the bottom of the panel. Give `AppDialogTitle` an `id` there and point the paper's `aria-labelledby` at it.
- Confirmations use `ConfirmDialog`. Image previews are the exception and have no frame.

### TextField / OutlinedInput

- Label color: `text.secondary`
- Border: `rgba(main, 0.6)` light / `0.45` dark → hover `0.7` / `0.55` → focused `primary.main`
- Disabled: `text.disabled` border, `borderBottomStyle: solid` for standard variant
- `InputAdornment` + `IconButton` for end-of-input actions (clear, etc.)

### Chip

- Outlined default: `borderColor rgba(main, 0.22)`
- Delete icon: 18×18px

### DataGrid

Always use `AppDataGrid` (`src/@core/components/data-grid/AppDataGrid.tsx`), never `DataGrid` directly. It owns the frame, header, rows, sort icons, empty state and pager, so do not wrap it in a `Card`. Pass only what differs: any DataGrid prop, `slots` (merged with the defaults) or `sx` (applied on top). Search and filters go above it in `ListFilterBar` with `ListSearchField` and `FacetFilter`. `FacetFilter` picks several values by default, `single` allows one, and `required` is a single choice that cannot be cleared. Pass `onReset` to the bar only while a filter is active. Text sizes come from `TYPE_SCALE`, never from literals.

Every grid goes through `AppDataGrid` (`src/@core/components/data-grid/AppDataGrid.tsx`). Below the `md` breakpoint every row is its own card (`DataGridCards`): the name column is the title, one grey line under it holds up to two identifying columns, and the status sits on the right. Tapping a card opens `DetailPanel` from the right with every column as a labelled value and the `action`/`actions` column pinned at the bottom. Choose the fields with `card={{ title, subtitle, leading, trailing }}`; use `card={{ trailing: 'actions' }}` when the row action is the reason the user came to the page, and `card={{ inline: [...] }}` for columns that are worked with directly, such as the status checkboxes of a check-in: they stay on the card under a sticky header. `disableCards` keeps the table on a phone and is only for one that fits it, such as the status table of the home page. Ticked rows get a checkbox per card. No column is ever hidden off screen on a phone, so a grid must not be wrapped in its own horizontal scroll.

**Row actions.** Every table keeps all of a row's actions in one `•••` button in its last column, even when there is only one: `RowActionsMenu` + `RowActionMenuItem` from `src/@core/components/data-grid/row-actions`. A row never shows labelled or icon-only action buttons. The column always spreads `ROW_ACTIONS_COLUMN` (field `actions`, header "จัดการ", 88px, right aligned) and adds only `renderCell`, so it is the same in every table. In the menu the most used action comes first, each with an icon and its name; an action that opens a page takes `href` and is a real link; groups are separated by a `Divider`; the destructive option comes last with `destructive`; a disabled option always passes `disabledReason`, which shows as a tooltip and is read by screen readers. `label` is the name of the row's person or thing, so the button reads "ตัวเลือกของ…". The button is 36px, 44px on a phone. In the detail panel of a phone card the same actions are listed at the bottom without the `•••` step. The name of a student in any table is a link to their profile: wrap the cell in `StudentProfileLink` (`src/components/StudentProfileLink.tsx`) with `student.id`, mark the name with `data-student-name`, and pass `newTab` where leaving the page would lose unsaved work, such as taking attendance.

**List toolbar.** A list page's primary action is the page's CTA and sits in the `PageHeader` `actions` slot as a `ListAddButton` (contained, `size='small'`; 36px tall from `sm`, 44px and full width on a phone): top right on the title row, never inside the list card and never repeated below it. The list card opens directly with the search and filter row (`ListToolbar`, `src/@core/components/toolbar/`), which ends, on pages that have bulk tools, in one `ListToolsMenu` (outlined, labelled "จัดการข้อมูล") whose menu lists every tool with an icon and its name (`RowActionMenuItem`s): spreadsheet tools first, a `Divider`, then destructive tools last with `destructive`. A page with neither filters nor tools renders no toolbar row (the visit list has only the filter row — a visit is recorded from a student's row). Tools are never a row of separate buttons and never icon-only buttons. A disabled tool keeps its id and passes `disabledReason`. The filter row — its fields and the `ListToolsMenu` button — is 44px at every width.

**Checkboxes.** The theme draws them (`src/@core/theme/overrides/checkbox.tsx`): a 16px box with a 1px border and the compact radius, filled with the `color` and a thin tick when checked. Use a plain `Checkbox`; do not pass `icon` or `checkedIcon`.

**Filter fields.** The filters above a list grid use the shared components in `src/@core/components/form/filter-fields.tsx` (`AppFilterTextField`, `AppFilterSelect`, `AppFilterFormControl`, `AppFilterAutocomplete`). A filter is 44px tall at every breakpoint with 16px text, and it is the one field that takes the `surface` corner radius instead of `control` (the corner-radius contract spec encodes that exception). It has no floating label: the prompt sits inside the box in the secondary grey (a real `text.secondary` colour, never opacity) and the label is visually hidden but stays the field's accessible name. The border is the regular input border (at least 3:1 on paper) — a thin line that darkens on hover and turns primary on focus — and the outline notch is closed so the top border is never broken. A Select or Autocomplete shows a solid chevron and no ×: reset it by choosing its "ทุก…" option (give a picker that has no "all" option a synthetic one); Escape also clears an Autocomplete. A text filter keeps its clear button. A Select with an empty value shows its `placeholder` in the secondary grey. The prompt is always visible while the field is empty — the hidden label is kept shrunk, because MUI blanks the placeholder while a label is unshrunk — and it names the field ("รหัสนักเรียน", "ห้องเรียน/แผนก/ภาค"), short enough to fit the narrowest layout of that row.

---

## Layout

- **Layout**: Vertical nav
- **Skin**: `default` (no border, shadow only)
- **Mode default**: `dark`
- **ContentWidth**: `boxed`
- **Nav width**: 260px (collapsed: 68px)
- **AppBar**: fixed, blur enabled; it shows the current page's Thai title (`getAppBarTitle` in `src/layouts/components/vertical/`) — the route's own title, or its menu title prefixed with the group title for a page nested in a menu group ("บันทึกความดี · รายบุคคล"); a record page shows the entity title, and a raw id or path segment is never shown
- **Footer**: static

### Page header pattern

Every page opens with `PageHeader` (`src/@core/components/page-header`): the page icon in a coloured rounded avatar, one `h1`, optional `facts` under the title and optional `actions` (top right on wide screens, full width on phones). A page that shows totals passes them as `stats`, rendered with `StatItem` (`src/@core/components/stat-item`): coloured rounded icon, label, tabular number. A page has exactly one `h1`.

Three optional props serve a record page. `breadcrumb` draws the path above the title row; the parent item links back to the list, so a record page has no separate back button. `avatar` replaces the icon tile with the record's photo (72px, 56px on a phone) and falls back to neutral initials when there is none. `chip` puts the record's status next to the title.

### Detail page pattern

A page that shows one record (`/apps/student/view/[id]`) does not use tabs. It passes its sections to `DetailLayout` (`src/@core/components/detail-page`): a section navigation on the left and the record's sections stacked on the right.

```
PageHeader (breadcrumb · avatar · h1 · chip · facts · actions · stats)
DetailLayout groups=[…]
  ├─ DetailNav        sticky; anchor per section, aria-current follows the section in view
  └─ DetailSection id='…-section' (one per nav item)
       ├─ header      40px light-tint icon tile · h2 · body2 description
       ├─ body        DetailFields (dl, stacked label over value, two columns from sm)
       └─ footer      only when the section has its own action, right-aligned
```

- The navigation is a sticky 200px column with group labels from `lg`; below `lg` it is a sticky horizontal row under the app bar, 44px tall items, that keeps the app bar's height as its own top padding so nothing scrolls between the two.
- The active item is a paper tile with a `divider` border and a `primary` icon; the others are `text.secondary` and take `action.hover` with `text.primary` on hover and focus.
- A page-level action (แก้ไขข้อมูล) belongs in the `PageHeader` actions and is not repeated in a section footer. A section footer holds only what that section owns, such as the certificate download.
- A missing value is `-`. A list that is loading shows `Skeleton` lines inside its section with `aria-busy`; a list that failed to load says so in one line in the `error.text` shade; an empty list says so in one centred line.

### Dialog layout pattern

```
DialogTitle
  └─ Stack direction='row' alignItems='flex-start' justifyContent='space-between'
       ├─ Box (left: title + subtitle text)
       └─ IconButton (close ×)
DialogContent id='…-dialog-content'
  └─ Grid container spacing={3}  ← section-level
       └─ Grid size={12} (each section)
            └─ Grid container spacing={2.5}  ← field-level inner
DialogActions
  └─ Button outlined (cancel) + Button contained (save)
```

Section label pattern:

```tsx
<Typography variant='subtitle2' color='text.secondary' sx={{ fontWeight: 500, mb: 1 }}>
  ชื่อ Section
</Typography>
```

---

## Accessibility

WCAG 2.1 AA:

- Body text contrast ≥ 4.5:1
- UI components / large text ≥ 3:1
- Text on primary fills uses `primary.contrastText` (white text on `#16B1FF` is only 2.4:1)
- Text in a status colour uses its `text` shade, never `main` or `dark` (see Color)
- An icon button that shows a caption (the tool buttons of the teacher list on a phone) keeps the caption as a whole word of its `aria-label`: axe compares words, and Thai has no spaces inside a phrase
- Every `Typography variant='subtitle2'` in a table cell or list item has `component='span'`; the variant alone renders an `h6` and breaks the heading order. Section titles are `variant='h6' component='h2'`, numbers `component='p'`
- Keyboard navigation on all interactive elements
- Dark mode supported (primary mode)
- Every interactive element **must** have an `id` prop (kebab-case)

---

## Conventions

- Styling: MUI `sx` prop only. No custom CSS files.
- No styled-components. No raw `<div style={…}>`.
- Grid: MUI v9 `<Grid size={n}>` (not `xs/sm/md`).
- Icons: use named `lucide-react` imports; keep one consistent outline icon style.
- Toast: `react-hot-toast`, position `top-right`.
- Date display: Thai Buddhist calendar via `Intl.DateTimeFormat('th-TH-u-ca-buddhist')`.
- No comments explaining what code does. Comment only non-obvious WHY.
