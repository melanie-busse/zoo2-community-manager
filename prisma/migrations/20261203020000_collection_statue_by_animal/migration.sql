-- A statue in a collection is "the statue of animal X" and is identified by animalId.
-- Until now these rows were stored as type DECORATION + animalId (decorationId empty).
-- They get their own type STATUE. statueId (-> conteststatue) is dropped: every animal
-- has several contest statues (one per contest), so it can't identify the statue, and
-- it was never filled.

UPDATE `collectionrequirement`
SET `type` = 'STATUE'
WHERE `type` = 'DECORATION'
  AND `animalId` IS NOT NULL AND `animalId` <> 0
  AND (`decorationId` IS NULL OR `decorationId` = 0);

DROP INDEX `collectionRequirement_statueId_idx` ON `collectionrequirement`;

ALTER TABLE `collectionrequirement` DROP COLUMN `statueId`;
