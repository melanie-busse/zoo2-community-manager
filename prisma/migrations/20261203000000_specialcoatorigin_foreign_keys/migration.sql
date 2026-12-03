-- The schema declares cascading relations from specialcoatorigin to origin and
-- specialcoat, but the database had no foreign keys for this table. Deleting an
-- origin therefore left dangling links, which made prisma.specialCoat.findMany()
-- with an origin include fail ("Field origin is required to return data, got null").

-- 1) Remove links that point to an origin that no longer exists
DELETE sco FROM `specialcoatorigin` sco
LEFT JOIN `origin` o ON o.`id` = sco.`originId`
WHERE o.`id` IS NULL;

-- 2) Remove links that point to a special coat that no longer exists
DELETE sco FROM `specialcoatorigin` sco
LEFT JOIN `specialcoat` sc ON sc.`id` = sco.`specialCoatId`
WHERE sc.`id` IS NULL;

-- 3) Add the foreign keys declared in schema.prisma
ALTER TABLE `specialcoatorigin`
  ADD CONSTRAINT `specialCoatOrigin_specialCoatId_fkey`
    FOREIGN KEY (`specialCoatId`) REFERENCES `specialcoat`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `specialCoatOrigin_originId_fkey`
    FOREIGN KEY (`originId`) REFERENCES `origin`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
