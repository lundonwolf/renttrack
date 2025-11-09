-- CreateEnum for BackupType
CREATE TYPE "BackupType" AS ENUM ('DATABASE', 'SETTINGS');

-- CreateEnum for BackupStatus
CREATE TYPE "BackupStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED');

-- CreateTable for Settings
CREATE TABLE "settings" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable for Backups
CREATE TABLE "backups" (
    "id" TEXT NOT NULL,
    "type" "BackupType" NOT NULL,
    "fileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "status" "BackupStatus" NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "backups_pkey" PRIMARY KEY ("id")
);

-- CreateIndex for Settings
CREATE UNIQUE INDEX "settings_key_key" ON "settings"("key");
CREATE INDEX "settings_category_idx" ON "settings"("category");

-- CreateIndex for Backups
CREATE INDEX "backups_type_idx" ON "backups"("type");
CREATE INDEX "backups_status_idx" ON "backups"("status");

-- Insert default settings
INSERT INTO "settings" ("id", "key", "value", "category", "createdAt", "updatedAt") VALUES
  (gen_random_uuid(), 'llm.provider', '"lmstudio"', 'llm', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'llm.lmstudio.endpoint', '"http://host.docker.internal:1234"', 'llm', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'llm.lmstudio.model', '"local-model"', 'llm', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'llm.ollama.endpoint', '"http://host.docker.internal:11434"', 'llm', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'llm.ollama.model', '"llama2"', 'llm', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'llm.openai.apiKey', '""', 'llm', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'llm.openai.model', '"gpt-3.5-turbo"', 'llm', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'theme.mode', '"light"', 'theme', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'theme.primaryColor', '"blue"', 'theme', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'currency.code', '"USD"', 'currency', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'currency.symbol', '"$"', 'currency', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'currency.position', '"before"', 'currency', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'currency.decimals', '2', 'currency', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'backup.autoBackup', 'false', 'backup', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'backup.frequency', '"weekly"', 'backup', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'backup.retention', '30', 'backup', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'general.appName', '"RentTracker"', 'general', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'general.timezone', '"America/Los_Angeles"', 'general', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
