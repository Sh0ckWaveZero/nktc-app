export const formatVisitDate = (value: string | Date | null) => {
  if (!value) return '-';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Bangkok',
  });
};

/** นางสาว comes before นาง, which it starts with. */
export const withoutNameTitle = (fullName: string) => fullName.trim().replace(/^(นางสาว|นาย|นาง)\s*/, '');

export const getNameInitials = (fullName: string) => {
  const segments = withoutNameTitle(fullName).split(/\s+/).filter(Boolean);
  if (segments.length === 0) return '?';
  return segments
    .slice(0, 2)
    .map((segment) => segment.charAt(0))
    .join('')
    .toUpperCase();
};

export const formatStudentAddress = (row?: {
  addressLine1?: string | null;
  subdistrict?: string | null;
  district?: string | null;
  province?: string | null;
  postcode?: string | null;
}) => {
  if (!row) return '-';
  const address = [row.addressLine1, row.subdistrict, row.district, row.province, row.postcode]
    .filter(Boolean)
    .join(' ')
    .trim();
  return address || '-';
};

const thaiLongDateFormatter = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'Asia/Bangkok',
});

export const formatThaiDate = (date: Date) => thaiLongDateFormatter.format(date);

export const getErrorMessage = (error: unknown) => {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  if (error instanceof Error) return error.message;
  return 'เกิดข้อผิดพลาดในการบันทึกข้อมูล';
};
