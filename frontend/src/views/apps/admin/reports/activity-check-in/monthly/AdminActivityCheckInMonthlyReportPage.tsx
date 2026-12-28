'use client';

import AttendanceReport from '../../check-in/attendance-report';

/** รายงานการเข้าร่วมกิจกรรมสำหรับ admin */
const AdminActivityCheckInMonthlyReportPage = () => <AttendanceReport period='monthly' isActivity />;

export default AdminActivityCheckInMonthlyReportPage;
