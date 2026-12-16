-- CreateTable
CREATE TABLE "Tournament" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "oversPerSide" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "dateRange" TEXT NOT NULL,
    "startDate" TEXT NOT NULL,
    "endDate" TEXT NOT NULL,
    "maxTeams" INTEGER NOT NULL,
    "matchesPlayed" INTEGER NOT NULL DEFAULT 0,
    "totalMatches" INTEGER NOT NULL DEFAULT 0,
    "icon" TEXT NOT NULL,
    "accentClass" TEXT NOT NULL,
    "groundsJson" TEXT NOT NULL,
    "rosterDeadline" TEXT NOT NULL,
    "maxSquadSize" INTEGER NOT NULL,
    "scheduleGenerated" BOOLEAN NOT NULL DEFAULT false,
    "schedulePublished" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "colorClass" TEXT NOT NULL,
    "tournamentId" TEXT NOT NULL,
    "homeGround" TEXT NOT NULL,
    "managerContact" TEXT NOT NULL,
    "groupName" TEXT NOT NULL,
    "squadMax" INTEGER NOT NULL,
    "squadTarget" INTEGER,
    "statusOverride" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Player" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "jersey" INTEGER NOT NULL,
    "role" TEXT NOT NULL,
    "battingStyle" TEXT NOT NULL,
    "bowlingStyle" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "isCaptain" BOOLEAN NOT NULL DEFAULT false,
    "isViceCaptain" BOOLEAN NOT NULL DEFAULT false,
    "avatarUrl" TEXT,
    "avg" REAL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Ground" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "pitches" TEXT NOT NULL,
    "availability" TEXT NOT NULL,
    "availabilityBadgeClass" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ScheduledFixture" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "matchCode" TEXT NOT NULL,
    "tournamentId" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "teamAId" TEXT,
    "teamBId" TEXT,
    "title" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "dateLabel" TEXT NOT NULL,
    "timeSlot" TEXT NOT NULL,
    "ground" TEXT NOT NULL,
    "umpires" TEXT NOT NULL,
    "scorer" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "MatchRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "matchNumber" TEXT NOT NULL,
    "tournamentId" TEXT NOT NULL,
    "tournamentName" TEXT NOT NULL,
    "teamAId" TEXT NOT NULL,
    "teamBId" TEXT NOT NULL,
    "teamAName" TEXT NOT NULL,
    "teamACode" TEXT NOT NULL,
    "teamBName" TEXT NOT NULL,
    "teamBCode" TEXT NOT NULL,
    "ground" TEXT NOT NULL,
    "scheduledTime" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "oversLimit" INTEGER NOT NULL,
    "currentInnings" INTEGER NOT NULL DEFAULT 1,
    "tossWinner" TEXT,
    "tossDecision" TEXT,
    "innings1Json" TEXT NOT NULL,
    "innings2Json" TEXT NOT NULL,
    "resultJson" TEXT,
    "summaryNote" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PublicMatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tournamentId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "shortTitle" TEXT NOT NULL,
    "payloadJson" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AdminConfig" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'singleton',
    "initialized" BOOLEAN NOT NULL DEFAULT false,
    "selectedTournamentScope" TEXT NOT NULL DEFAULT 'All Active Tournaments',
    "isAuthenticated" BOOLEAN NOT NULL DEFAULT true,
    "scheduleConfigJson" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "PublicMatch_status_idx" ON "PublicMatch"("status");

-- CreateIndex
CREATE INDEX "PublicMatch_tournamentId_idx" ON "PublicMatch"("tournamentId");
