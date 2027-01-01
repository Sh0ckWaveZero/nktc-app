'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Badge, Box, Button, Divider, IconButton, ListItemButton, Popover, Skeleton, Typography } from '@mui/material';
import { Bell } from 'lucide-react';
import { toast } from 'react-toastify';
import httpClient from '@/@core/utils/http';
import { apiConfig } from '@/configs/api';
import { useAuth } from '@/hooks/useAuth';

interface Reminder {
  id: string;
  event: string;
  message: string;
  createdAt: string;
  readAt: string | null;
}
interface Inbox {
  publicKey?: string;
  items: Reminder[];
  unread: number;
}

const url = apiConfig.endpoint('/notifications');
const reminderTime = new Intl.DateTimeFormat('th-TH', {
  timeZone: 'Asia/Bangkok',
  dateStyle: 'medium',
  timeStyle: 'short',
});
const deviceOwner = 'nktc-push-owner';
const supported = (): boolean => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const togglePush = async (enabled: boolean, key: string, owner: string): Promise<void> => {
  if (!enabled && (await window.Notification.requestPermission()) !== 'granted') {
    throw new Error('กรุณาอนุญาตการแจ้งเตือนในการตั้งค่าเบราว์เซอร์');
  }
  await navigator.serviceWorker.register('/notifications-sw.js');
  const { pushManager } = await navigator.serviceWorker.ready;
  const previous = await pushManager.getSubscription();
  if (previous) {
    await httpClient.post(url + '/unsubscribe', { endpoint: previous.endpoint });
    await previous.unsubscribe();
  }
  localStorage.removeItem(deviceOwner);
  if (enabled) return;
  const subscription = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  try {
    await httpClient.post(url + '/subscribe', { endpoint: subscription.endpoint, ...subscription.toJSON().keys });
    localStorage.setItem(deviceOwner, owner);
  } catch (error) {
    await subscription.unsubscribe();
    throw error;
  }
};

const NotificationBell = () => {
  const { user } = useAuth();
  const owner = user?.username;
  const router = useRouter();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const inbox = useQuery({
    queryKey: ['notifications', owner],
    enabled: Boolean(owner),
    refetchInterval: 60000,
    queryFn: async () => (await httpClient.get<Inbox>(url)).data,
  });
  const push = useQuery({
    queryKey: ['push-device', owner],
    enabled: Boolean(anchor),
    queryFn: async () => {
      if (!supported()) return 'unsupported';
      const registration = await navigator.serviceWorker.getRegistration('/');
      const subscription = await registration?.pushManager.getSubscription();
      return subscription && localStorage.getItem(deviceOwner) === owner && window.Notification.permission === 'granted'
        ? 'on'
        : 'off';
    },
  });
  const enabled = push.data === 'on';
  const action = useMutation({
    mutationFn: async ({ kind, item }: { kind: 'read' | 'test' | 'push'; item?: Reminder }) => {
      if (kind === 'push') {
        if (owner) await togglePush(enabled, inbox.data?.publicKey || '', owner);
        return;
      }
      await httpClient.post(url + '/' + kind, { id: item?.id });
      if (item?.event.startsWith('attendance:')) {
        setAnchor(null);
        router.push('/apps/reports/check-in');
      }
    },
    onSuccess: async () => {
      await Promise.all([inbox.refetch(), push.refetch()]);
    },
    onError: () => toast.error('ดำเนินการไม่สำเร็จ กรุณาตรวจสอบสิทธิ์แจ้งเตือนและลองอีกครั้ง'),
  });
  if (!owner) return null;
  return (
    <>
      <IconButton aria-label='การแจ้งเตือน' onClick={(event) => setAnchor(event.currentTarget)}>
        <Badge badgeContent={inbox.data?.unread} color='error'>
          <Bell size={21} />
        </Badge>
      </IconButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ width: 'min(370px, calc(100vw - 32px))' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
            <Typography variant='h6'>การแจ้งเตือน</Typography>
            <Button disabled={!inbox.data?.unread || action.isPending} onClick={() => action.mutate({ kind: 'read' })}>
              อ่านทั้งหมด
            </Button>
          </Box>
          <Divider />
          <Box sx={{ maxHeight: '45vh', overflowY: 'auto' }}>
            {inbox.isLoading && (
              <Box role='status' aria-label='โหลดการแจ้งเตือน' sx={{ p: 3 }}>
                <Skeleton />
                <Skeleton />
              </Box>
            )}
            {inbox.isError && <Button onClick={() => inbox.refetch()}>โหลดไม่สำเร็จ ลองอีกครั้ง</Button>}
            {inbox.data?.items.length === 0 && (
              <Typography sx={{ p: 5, textAlign: 'center' }}>ยังไม่มีการแจ้งเตือน</Typography>
            )}
            {inbox.data?.items.map((item) => (
              <ListItemButton
                key={item.id}
                disabled={action.isPending}
                selected={!item.readAt}
                onClick={() => action.mutate({ kind: 'read', item })}
                sx={{ display: 'block', p: 3 }}
              >
                <Typography sx={{ fontWeight: item.readAt ? 400 : 600 }}>{item.message}</Typography>
                <Typography variant='caption'>{reminderTime.format(new Date(item.createdAt))}</Typography>
              </ListItemButton>
            ))}
          </Box>
          <Divider />
          <Box sx={{ p: 3 }}>
            {push.data === 'unsupported' ? (
              <Typography variant='body2'>
                อุปกรณ์นี้ยังไม่รองรับ Web Push หากใช้ iPhone ให้เพิ่มเว็บไปยังหน้าจอโฮมแล้วเปิดจากไอคอน
              </Typography>
            ) : inbox.data && !inbox.data.publicKey && !enabled ? (
              <Typography variant='body2'>ระบบยังไม่ได้ตั้งค่า Web Push</Typography>
            ) : (
              <Button
                disabled={!push.data || !inbox.data || action.isPending}
                onClick={() => action.mutate({ kind: 'push' })}
              >
                {enabled ? 'ปิด' : 'เปิด'}แจ้งเตือนบนเครื่องนี้
              </Button>
            )}
            <Button disabled={action.isPending} onClick={() => action.mutate({ kind: 'test' })}>
              ทดสอบแจ้งเตือน
            </Button>
            <Typography variant='caption' sx={{ display: 'block' }}>
              ทดสอบได้ 1 ครั้งต่อนาที
            </Typography>
          </Box>
        </Box>
      </Popover>
    </>
  );
};

export default NotificationBell;
