CREATE TABLE "Reminder" (
 "id" TEXT PRIMARY KEY,
 "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "event" TEXT NOT NULL,
 "message" TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "readAt" TIMESTAMP(3)
);
CREATE UNIQUE INDEX "Reminder_userId_event_key" ON "Reminder"("userId","event");
CREATE INDEX "Reminder_userId_createdAt_idx" ON "Reminder"("userId","createdAt");
CREATE TABLE "PushDevice" (
 "endpoint" TEXT PRIMARY KEY,
 "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "p256dh" TEXT NOT NULL,
 "auth" TEXT NOT NULL
);
CREATE INDEX "PushDevice_userId_idx" ON "PushDevice"("userId");
