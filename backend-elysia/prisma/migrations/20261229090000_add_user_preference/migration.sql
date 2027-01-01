CREATE TABLE "user_preference" (
    "user_id" TEXT NOT NULL PRIMARY KEY,
    "appearance" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "user_preference_user_id_fkey" FOREIGN KEY ("user_id")
        REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
