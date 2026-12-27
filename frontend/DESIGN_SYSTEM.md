# NKTC design tokens

The shared source for visual decisions lives in `src/@core/theme/tokens/`.

- **Semantic colors and surfaces:** edit `tokens/colors.ts` (`DESIGN_COLORS`). It defines light and dark canvases, cards, borders, text, and status text colors. MUI gets these through `theme/palette/index.ts`, so components should use `theme.palette` names such as `background.default`, `background.paper`, `divider`, `text.secondary`, and `success.text`.
- **Accent presets:** edit `tokens/colors.ts` (`COLOR_PRESETS`). The seven selectable accents keep their light and dark shades together in the same color source, and the account appearance settings select one preset.
- **Fonts and type:** edit `tokens/typography.ts`. `FONT_FAMILIES` lists the six published Thai font choices, `FONT_WEIGHTS` names supported weights, `TYPE_SCALE` defines named roles, and `CONTROL_DENSITY` defines field/button heights. `ThemeComponent` resolves the published choice into `--font-app`; MUI, global CSS, charts, dialogs, toasts and login read that variable. Fields are 40px regular / 36px compact (including search and filters) on desktop and 44px on mobile, with 16px mobile input text to avoid browser zoom. `theme/typography/index.ts` maps MUI variants to these roles. Keep user text scaling in `settings.fontScale`; it is an accessibility preference and should not be replaced with fixed page-level sizes.

## Checking propagation

After changing a token, run the frontend tests and lint/type checks. Theme palette tests exercise all accent presets in both modes. `createAppTheme.font.spec.ts` checks that every MUI type role uses one runtime font variable; `ThemeComponent.spec.tsx` checks that changing the published font updates that variable. Check a light and dark screen, form labels and inputs, a table/report, and the branding font preview. The branding preview should still offer all six choices and a user's text-size setting should survive a reload.
