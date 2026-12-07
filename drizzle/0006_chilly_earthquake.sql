CREATE TABLE `bedroomsTypes` (
	`id` varchar(36) NOT NULL,
	`description` varchar(50) NOT NULL,
	`createdAt` timestamp(3) NOT NULL DEFAULT (now()),
	`updatedAt` timestamp(3) NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bedroomsTypes_id` PRIMARY KEY(`id`),
	CONSTRAINT `bedroomsTypes_description_unique` UNIQUE(`description`)
);
