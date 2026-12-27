# NKTC corner radius audit

Appearance settings provide three live corner choices through `--shape-surface` and `--shape-control`:

| Choice | Surface | Control |
| --- | ---: | ---: |
| เหลี่ยม | 4px | 3px |
| ปกติ | 8px | 6px |
| มน | 14px | 10px |

## Coverage

The source audit covered the frontend routes in `NKTC-chronicle-route-checklist.md`, including navigation, account settings, reports, student and teacher screens, visit workflows, dialogs, drawers, authentication and branding. Surface containers use the surface token; buttons, navigation actions, menus and compact UI use the control token. CSS-backed components use the same root custom properties, so a settings rerender updates them without a page reload.

`frontend/src/@core/theme/__tests__/cornerRadiusContract.spec.ts` guards against fixed px/rem/em radii in frontend source outside field and date picker ownership. `ThemeComponent.spec.tsx` checks each of the three values and switches them on one mounted component.

## Intentional exceptions and ownership boundaries

- Circles and full pills keep `50%` or `999` radii for avatars, indicators and caret shapes.
- Zero radii stay on joined edges, connectors and borderless shell edges.
- Scrollbar thumbs and tracks remain pill-shaped for usability.
- `global-error` replaces the root layout and has no `ThemeProvider`; `StatusPage` follows the token when mounted under the app theme and uses the medium radius fallback in that root error boundary.
- Artwork itself keeps its source shape; its containing preview surface follows the selected radius.
- Shared text fields, selects, autocomplete controls, search fields, buttons and OTP cells use the live control token. Autocomplete menus and date picker popups use the live surface token. Native outlined and filled fields inherit the same control token from the theme.
- MUI X picker fields use 36px compact, 40px regular and 44px mobile heights. Week report filters use compact density; student filter heights remain unchanged.
- The week picker exposes its Monday-to-Friday range in the visible and accessible input value while keeping the selected date as the calendar value and preserving its day slots.

## Field fixture measurements

The temporary fixture rendered the real weekly picker with the app theme and fixed local dates. At a 1280px viewport, the compact week and compact Thai date fields measured 36px; the regular Thai date field measured 40px. At 390px, all three measured 44px. The selected control radius measured 3/6/10px and the calendar popup surface measured 4/8/14px for เหลี่ยม/ปกติ/มน. The popup measured 320×336px at both widths. The week input exposed `21/12/2569 - 25/12/2569` in its accessible textbox and retained the calendar day selection callback.

## Verification boundary

The field regression test checks semantic radius-token wiring. A temporary local picker fixture is used to measure the week field and popup at desktop and mobile sizes with each corner choice; it uses fixed example dates and no account or student data.
