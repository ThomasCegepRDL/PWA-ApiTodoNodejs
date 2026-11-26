CREATE TABLE `bedrooms` (
	`id` varchar(36) NOT NULL,
	`bedRoomNumber` int NOT NULL,
	`bedRoomType` varchar(50) NOT NULL,
	`description` varchar(500) NOT NULL,
	`nbMaxClients` int NOT NULL,
	`sizeInMeterSquare` decimal(10,2) NOT NULL,
	`nbBeds` int NOT NULL,
	`bed1` varchar(50) NOT NULL,
	`bed2` varchar(50),
	`price` decimal(10,2) NOT NULL,
	`hotelName` varchar(50) NOT NULL,
	`createdAt` timestamp(3) NOT NULL DEFAULT (now()),
	`updatedAt` timestamp(3) NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bedrooms_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bedtypes` (
	`id` varchar(36) NOT NULL,
	`description` varchar(50) NOT NULL,
	`createdAt` timestamp(3) NOT NULL DEFAULT (now()),
	`updatedAt` timestamp(3) NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bedtypes_id` PRIMARY KEY(`id`),
	CONSTRAINT `bedtypes_description_unique` UNIQUE(`description`)
);
--> statement-breakpoint
CREATE TABLE `user_roles` (
	`id` varchar(36) NOT NULL,
	`name` varchar(50) NOT NULL,
	`createdAt` timestamp(3) NOT NULL DEFAULT (now()),
	`updatedAt` timestamp(3) NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_roles_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_roles_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
ALTER TABLE `todos` RENAME COLUMN `created_at` TO `createdAt`;--> statement-breakpoint
ALTER TABLE `todos` RENAME COLUMN `updated_at` TO `updatedAt`;--> statement-breakpoint
ALTER TABLE `users` RENAME COLUMN `username` TO `email`;--> statement-breakpoint
ALTER TABLE `users` RENAME COLUMN `password_hash` TO `password`;--> statement-breakpoint
ALTER TABLE `users` RENAME COLUMN `created_at` TO `firstName`;--> statement-breakpoint
ALTER TABLE `users` RENAME COLUMN `is_admin` TO `lastName`;--> statement-breakpoint
ALTER TABLE `users` RENAME COLUMN `updated_at` TO `roleId`;--> statement-breakpoint
ALTER TABLE `users` DROP INDEX `users_username_unique`;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `lastName` varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `firstName` varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `roleId` varchar(36) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `createdAt` timestamp(3) DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `updatedAt` timestamp(3) DEFAULT (now()) NOT NULL ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_email_unique` UNIQUE(`email`);--> statement-breakpoint
ALTER TABLE `bedrooms` ADD CONSTRAINT `bedrooms_bed1_bedtypes_id_fk` FOREIGN KEY (`bed1`) REFERENCES `bedtypes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bedrooms` ADD CONSTRAINT `bedrooms_bed2_bedtypes_id_fk` FOREIGN KEY (`bed2`) REFERENCES `bedtypes`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_roleId_user_roles_id_fk` FOREIGN KEY (`roleId`) REFERENCES `user_roles`(`id`) ON DELETE no action ON UPDATE no action;