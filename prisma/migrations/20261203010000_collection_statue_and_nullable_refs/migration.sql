-- Bring the collection tables in line with schema.prisma.
-- Statue requirements (type STATUE + statueId) are used by CollectionForm and
-- CollectionService, and the reference columns must be optional: a STATUE row
-- has no animal/special coat/decoration, and a collection may have no reward coat.
-- No data is deleted or changed.

ALTER TABLE `collection`
  MODIFY `rewardSpecialCoatId` INTEGER NULL;

ALTER TABLE `collectionrequirement`
  ADD COLUMN `statueId` INTEGER NULL,
  MODIFY `type` ENUM('ANIMAL', 'DECORATION', 'STATUE') NOT NULL,
  MODIFY `animalId` INTEGER NULL,
  MODIFY `specialCoatId` INTEGER NULL,
  MODIFY `decorationId` INTEGER NULL;

CREATE INDEX `collectionRequirement_statueId_idx` ON `collectionrequirement`(`statueId`);
