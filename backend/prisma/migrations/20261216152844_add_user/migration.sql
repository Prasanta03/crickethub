-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "phone" TEXT NOT NULL,
    "darkMode" BOOLEAN NOT NULL DEFAULT false,
    "language" TEXT NOT NULL DEFAULT 'en',
    "followedTeamIdsJson" TEXT NOT NULL DEFAULT '[]',
    "followedTournamentIdsJson" TEXT NOT NULL DEFAULT '[]',
    "notificationsJson" TEXT NOT NULL DEFAULT '{"matchStart":true,"tossUpdates":true,"wicketsMilestones":true,"finalResults":true}',
    "recentSearchesJson" TEXT NOT NULL DEFAULT '[]',
    "readNotificationIdsJson" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");
