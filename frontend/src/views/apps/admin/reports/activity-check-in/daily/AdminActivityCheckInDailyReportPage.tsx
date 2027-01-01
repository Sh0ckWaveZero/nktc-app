'use client';

import AttendanceReport from '../../check-in/attendance-report';

/** รายงานการเข้าร่วมกิจกรรมสำหรับ admin */
const AdminActivityCheckInDailyReportPage = () => <AttendanceReport period='daily' isActivity />;

export default AdminActivityCheckInDailyReportPage;
