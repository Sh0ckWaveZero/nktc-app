const greetingFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: 'numeric',
  hourCycle: 'h23',
  timeZone: 'Asia/Bangkok',
});

export const getGreeting = (date: Date): string => {
  const hour = Number(greetingFormatter.format(date).trim());

  if (hour < 12) {
    return 'สวัสดีตอนเช้า';
  }

  if (hour < 17) {
    return 'สวัสดีตอนบ่าย';
  }

  return 'สวัสดีตอนค่ำ';
};
