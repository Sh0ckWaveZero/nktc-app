import { readdirSync, readFileSync, statSync } from 'node:fs';
import process from 'node:process';
import { describe, expect, it } from 'vitest';

const sourceRoot = `${process.cwd()}/src`;
const protectedPath = /(?:\/form\/|date-picker|datepicker|\/student\/list\/)/;
const fixedRadius = /(?:borderRadius\s*:\s*['"]\s*\d+(?:\.\d+)?(?:px|rem|em)\s*['"]|border-radius\s*:\s*\d+(?:\.\d+)?(?:px|rem|em))/;
const fieldStylePaths = [
  '@core/components/form/index.ts',
  '@core/components/form/filter-fields.tsx',
  '@core/components/otp-input/otp-cell.tsx',
  '@core/theme/overrides/input.ts',
  '@core/theme/overrides/dateTimePicker.ts',
  'views/apps/admin/reports/check-in/CustomPickersDay.tsx',
  'views/apps/reports/goodness/TableHeader.tsx',
  'views/apps/student/add/StudentAddPage.tsx',
];

const getSourceFiles = (directory: string): string[] =>
  readdirSync(directory).flatMap((name) => {
    const path = `${directory}/${name}`;
    if (statSync(path).isDirectory()) return getSourceFiles(path);
    return /\.(?:ts|tsx|css|scss)$/.test(name) && !name.endsWith('.spec.tsx') && !protectedPath.test(path) ? [path] : [];
  });

describe('corner radius contract', () => {
  it('does not leave fixed CSS radii in non-field surfaces and controls', () => {
    const violations = getSourceFiles(sourceRoot).flatMap((path) =>
      readFileSync(path, 'utf8')
        .split('\n')
        .flatMap((line, index) => (fixedRadius.test(line) ? [`${path}:${index + 1}: ${line.trim()}`] : [])),
    );

    expect(violations).toEqual([]);
  });

  it('uses the user-selected control and surface tokens for fields and picker surfaces', () => {
    const fieldSources = fieldStylePaths.map((path) => readFileSync(`${sourceRoot}/${path}`, 'utf8'));
    const [form, filterFields, otp, inputs, pickers, weekPicker, reportFields, studentFields] = fieldSources;

    expect(form.match(/borderRadius: SHAPE_TOKENS\.control/g)).toHaveLength(2);
    expect(form).not.toContain('borderRadius: SHAPE_TOKENS.surface');
    expect(filterFields).toContain('borderRadius: SHAPE_TOKENS.surface');
    expect(filterFields).not.toContain('borderRadius: SHAPE_TOKENS.control');
    expect(otp).toContain('borderRadius: SHAPE_TOKENS.control');
    expect(inputs).toContain('borderRadius: SHAPE_TOKENS.control');
    expect(pickers).toContain('borderRadius: SHAPE_TOKENS.control');
    expect(pickers).toContain('borderRadius: SHAPE_TOKENS.surface');
    expect(weekPicker).toContain('borderRadius: SHAPE_TOKENS.control');
    expect(reportFields.match(/borderRadius: SHAPE_TOKENS\.control/g)).toHaveLength(2);
    expect(studentFields).toContain('borderRadius: SHAPE_TOKENS.control');
  });
});
