import { redirect } from 'next/navigation';

/** เส้นทางเดิมย้ายไปที่ /apps/org-chart แล้ว */
export default function LegacySettingsOrgChartPage() {
  redirect('/apps/org-chart');
}
