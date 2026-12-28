-- =============================================================================
-- Live-DB-Update für Branch bugfix/ui
-- Ziel: MariaDB 10.11 (Live-DB, Stand Export vom 01.12.2026)
--
-- Fasst die Migrationen dieses Branches zusammen, abgestimmt auf den Ist-Stand
-- der Live-DB:
--   * 20261203000000_specialcoatorigin_foreign_keys
--       -> NICHT nötig: Die Live-DB hat beide Foreign Keys bereits.
--          (Abschnitt 0 prüft das nur, ändert nichts.)
--   * 20261203010000_collection_statue_and_nullable_refs
--   * 20261203020000_collection_statue_by_animal
--       -> zusammengefasst in Abschnitt 1 + 2. Die Spalte statueId wird in der
--          ersten Migration angelegt und in der zweiten wieder gelöscht,
--          deshalb taucht sie hier gar nicht auf.
--
-- Das Skript kann gefahrlos mehrfach ausgeführt werden.
-- VORHER EIN BACKUP DER LIVE-DB ERSTELLEN.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 0) Prüfung (nur lesend): Foreign Keys auf specialcoatorigin vorhanden?
--    Erwartet: 2 Zeilen (specialCoatOrigin_originId_fkey,
--    specialCoatOrigin_specialCoatId_fkey). Fehlen sie, bitte melden.
-- -----------------------------------------------------------------------------
SELECT CONSTRAINT_NAME
FROM information_schema.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'specialcoatorigin'
  AND CONSTRAINT_TYPE = 'FOREIGN KEY';


-- -----------------------------------------------------------------------------
-- 1) Struktur: Sammelalben an schema.prisma anpassen
--    - Belohnungs-Farbvariante ist optional
--    - neuer Anforderungstyp STATUE
--    - Referenzspalten sind optional (eine Statue hat z. B. keine decorationId)
--    Es werden keine Daten gelöscht.
-- -----------------------------------------------------------------------------
ALTER TABLE `collection`
  MODIFY `rewardSpecialCoatId` INT(11) NULL;

ALTER TABLE `collectionrequirement`
  MODIFY `type` ENUM('ANIMAL', 'DECORATION', 'STATUE') NOT NULL,
  MODIFY `animalId` INT(11) NULL,
  MODIFY `specialCoatId` INT(11) NULL,
  MODIFY `decorationId` INT(11) NULL;


-- -----------------------------------------------------------------------------
-- 2) Daten: Statuen in Sammelalben bekommen den Typ STATUE
--    Bisher als DECORATION + animalId (ohne decorationId) gespeichert.
--    Laut Export vom 01.12.: 60 Zeilen.
-- -----------------------------------------------------------------------------
UPDATE `collectionrequirement`
SET `type` = 'STATUE'
WHERE `type` = 'DECORATION'
  AND `animalId` IS NOT NULL AND `animalId` <> 0
  AND (`decorationId` IS NULL OR `decorationId` = 0);


-- -----------------------------------------------------------------------------
-- 3) Kontrolle (nur lesend)
--    Erwartet ungefähr: ANIMAL 501, STATUE 60, DECORATION 7
-- -----------------------------------------------------------------------------
SELECT `type`, COUNT(*) AS anzahl
FROM `collectionrequirement`
GROUP BY `type`
ORDER BY `type`;
