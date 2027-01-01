/* global self */
self.addEventListener('push', (event) => {
  const { test } = event.data?.json() || {};
  event.waitUntil(
    self.registration.showNotification('NKTC', {
      body: test ? 'ทดสอบการแจ้งเตือน NKTC' : 'บันทึกการเช็กชื่อเข้าแถวแล้ว',
      tag: test ? 'test' : 'attendance',
      icon: '/favicon.ico',
      data: { test },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.test ? '/' : '/apps/reports/check-in'));
});
