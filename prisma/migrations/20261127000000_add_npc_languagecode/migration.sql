-- Create npc table
CREATE TABLE `npc` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `identifier` VARCHAR(191) NOT NULL,
  `optainedFrom` VARCHAR(191) NOT NULL,
  `popularity` INT NOT NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create npctext table
CREATE TABLE `npctext` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `npcId` INT NOT NULL,
  `languageCode` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` VARCHAR(191) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `npctext_npcId_languageCode_key` (`npcId`, `languageCode`),
  CONSTRAINT `npctext_npcId_fkey` FOREIGN KEY (`npcId`) REFERENCES `npc`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
