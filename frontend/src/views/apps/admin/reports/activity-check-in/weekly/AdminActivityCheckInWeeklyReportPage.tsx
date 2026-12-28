'use client';

import AttendanceReport from '../../check-in/attendance-report';

/** รายงานการเข้าร่วมกิจกรรมสำหรับ admin */
const AdminActivityCheckInWeeklyReportPage = () => <AttendanceReport period='weekly' isActivity />;

export default AdminActivityCheckInWeeklyReportPage;
