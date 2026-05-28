-- CreateTable (only if not exists - for compatibility with existing Django DB)
CREATE TABLE IF NOT EXISTS "token_blacklist" (
    "id" SERIAL NOT NULL,
    "jti" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "token_blacklist_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "token_blacklist_jti_key" ON "token_blacklist"("jti");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "token_blacklist" ADD CONSTRAINT "token_blacklist_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "accounts_user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
