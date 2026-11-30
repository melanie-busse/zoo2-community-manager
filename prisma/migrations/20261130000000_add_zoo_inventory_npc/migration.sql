CREATE TABLE `zooinventorynpc` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userid` INT NOT NULL,
  `npcId` INT NOT NULL,
  `owned` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `zooinventorynpc_userid_npcId_key` (`userid`, `npcId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
