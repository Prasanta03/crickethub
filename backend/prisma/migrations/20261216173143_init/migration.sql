-- CreateTable
CREATE TABLE `Tournament` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `format` VARCHAR(191) NOT NULL,
    `oversPerSide` INTEGER NOT NULL,
    `status` VARCHAR(191) NOT NULL,
    `dateRange` VARCHAR(191) NOT NULL,
    `startDate` VARCHAR(191) NOT NULL,
    `endDate` VARCHAR(191) NOT NULL,
    `maxTeams` INTEGER NOT NULL,
    `matchesPlayed` INTEGER NOT NULL DEFAULT 0,
    `totalMatches` INTEGER NOT NULL DEFAULT 0,
    `icon` VARCHAR(191) NOT NULL,
    `accentClass` VARCHAR(191) NOT NULL,
    `groundsJson` LONGTEXT NOT NULL,
    `rosterDeadline` VARCHAR(191) NOT NULL,
    `maxSquadSize` INTEGER NOT NULL,
    `scheduleGenerated` BOOLEAN NOT NULL DEFAULT false,
    `schedulePublished` BOOLEAN NOT NULL DEFAULT false,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Team` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `colorClass` VARCHAR(191) NOT NULL,
    `tournamentId` VARCHAR(191) NOT NULL,
    `homeGround` VARCHAR(191) NOT NULL,
    `managerContact` VARCHAR(191) NOT NULL,
    `groupName` VARCHAR(191) NOT NULL,
    `squadMax` INTEGER NOT NULL,
    `squadTarget` INTEGER NULL,
    `statusOverride` VARCHAR(191) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Player` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `jersey` INTEGER NOT NULL,
    `role` VARCHAR(191) NOT NULL,
    `battingStyle` VARCHAR(191) NOT NULL,
    `bowlingStyle` VARCHAR(191) NOT NULL,
    `teamId` VARCHAR(191) NOT NULL,
    `isCaptain` BOOLEAN NOT NULL DEFAULT false,
    `isViceCaptain` BOOLEAN NOT NULL DEFAULT false,
    `avatarUrl` VARCHAR(191) NULL,
    `avg` DOUBLE NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Ground` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `pitches` VARCHAR(191) NOT NULL,
    `availability` VARCHAR(191) NOT NULL,
    `availabilityBadgeClass` VARCHAR(191) NOT NULL,
    `enabled` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ScheduledFixture` (
    `id` VARCHAR(191) NOT NULL,
    `matchCode` VARCHAR(191) NOT NULL,
    `tournamentId` VARCHAR(191) NOT NULL,
    `stage` VARCHAR(191) NOT NULL,
    `teamAId` VARCHAR(191) NULL,
    `teamBId` VARCHAR(191) NULL,
    `title` VARCHAR(191) NOT NULL,
    `date` VARCHAR(191) NOT NULL,
    `dateLabel` VARCHAR(191) NOT NULL,
    `timeSlot` VARCHAR(191) NOT NULL,
    `ground` VARCHAR(191) NOT NULL,
    `umpires` VARCHAR(191) NOT NULL,
    `scorer` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MatchRecord` (
    `id` VARCHAR(191) NOT NULL,
    `matchNumber` VARCHAR(191) NOT NULL,
    `tournamentId` VARCHAR(191) NOT NULL,
    `tournamentName` VARCHAR(191) NOT NULL,
    `teamAId` VARCHAR(191) NOT NULL,
    `teamBId` VARCHAR(191) NOT NULL,
    `teamAName` VARCHAR(191) NOT NULL,
    `teamACode` VARCHAR(191) NOT NULL,
    `teamBName` VARCHAR(191) NOT NULL,
    `teamBCode` VARCHAR(191) NOT NULL,
    `ground` VARCHAR(191) NOT NULL,
    `scheduledTime` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL,
    `oversLimit` INTEGER NOT NULL,
    `currentInnings` INTEGER NOT NULL DEFAULT 1,
    `tossWinner` VARCHAR(191) NULL,
    `tossDecision` VARCHAR(191) NULL,
    `innings1Json` LONGTEXT NOT NULL,
    `innings2Json` LONGTEXT NOT NULL,
    `resultJson` LONGTEXT NULL,
    `summaryNote` TEXT NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PublicMatch` (
    `id` VARCHAR(191) NOT NULL,
    `tournamentId` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL,
    `shortTitle` VARCHAR(191) NOT NULL,
    `payloadJson` LONGTEXT NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PublicMatch_status_idx`(`status`),
    INDEX `PublicMatch_tournamentId_idx`(`tournamentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AdminConfig` (
    `id` VARCHAR(191) NOT NULL DEFAULT 'singleton',
    `initialized` BOOLEAN NOT NULL DEFAULT false,
    `selectedTournamentScope` VARCHAR(191) NOT NULL DEFAULT 'All Active Tournaments',
    `isAuthenticated` BOOLEAN NOT NULL DEFAULT true,
    `scheduleConfigJson` LONGTEXT NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `darkMode` BOOLEAN NOT NULL DEFAULT false,
    `language` VARCHAR(191) NOT NULL DEFAULT 'en',
    `followedTeamIdsJson` LONGTEXT NOT NULL,
    `followedTournamentIdsJson` LONGTEXT NOT NULL,
    `notificationsJson` LONGTEXT NOT NULL,
    `recentSearchesJson` LONGTEXT NOT NULL,
    `readNotificationIdsJson` LONGTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_phone_key`(`phone`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AdminUser` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL DEFAULT 'Scorer',
    `status` VARCHAR(191) NOT NULL DEFAULT 'Active',
    `passwordHash` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AdminUser_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
