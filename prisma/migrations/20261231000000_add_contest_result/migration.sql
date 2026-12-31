-- AlterTable
ALTER TABLE `contest` ADD COLUMN `selectedItemId` INTEGER NULL,
    ADD COLUMN `selectedType` ENUM('STATUE', 'SPECIAL_COAT') NULL;

-- AlterTable
ALTER TABLE `conteststatue` ADD COLUMN `place` INTEGER NULL,
    ADD COLUMN `resultPieces` INTEGER NULL;

-- AlterTable
ALTER TABLE `contestspecialcoat` ADD COLUMN `place` INTEGER NULL,
    ADD COLUMN `resultPieces` INTEGER NULL;

-- CreateTable
CREATE TABLE `contestpiecebooking` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `contestId` INTEGER NOT NULL,
    `userId` INTEGER NOT NULL,
    `type` ENUM('STATUE', 'SPECIAL_COAT') NOT NULL,
    `itemId` INTEGER NOT NULL,
    `pieces` INTEGER NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `contestPieceBooking_userId_idx`(`userId`),
    UNIQUE INDEX `contestPieceBooking_item_user_key`(`contestId`, `type`, `itemId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `contestpiecebooking` ADD CONSTRAINT `contestPieceBooking_contestId_fkey` FOREIGN KEY (`contestId`) REFERENCES `contest`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `contestpiecebooking` ADD CONSTRAINT `contestPieceBooking_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

