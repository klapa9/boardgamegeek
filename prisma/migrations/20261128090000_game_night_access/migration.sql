ALTER TABLE "Player" ADD COLUMN "guestTokenHash" TEXT, ADD COLUMN "recoveryHash" TEXT, ADD COLUMN "recoveryExpiresAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "Player_guestTokenHash_key" ON "Player"("guestTokenHash");
CREATE UNIQUE INDEX "Player_recoveryHash_key" ON "Player"("recoveryHash");
CREATE TABLE "SessionInvitation" (
  "id" TEXT PRIMARY KEY,
  "sessionId" TEXT NOT NULL REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "tokenHash" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3)
);
CREATE UNIQUE INDEX "SessionInvitation_tokenHash_key" ON "SessionInvitation"("tokenHash");
CREATE INDEX "SessionInvitation_sessionId_idx" ON "SessionInvitation"("sessionId");
