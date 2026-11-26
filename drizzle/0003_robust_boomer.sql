RENAME TABLE `user_roles` TO `userRoles`;--> statement-breakpoint
ALTER TABLE `bedrooms` RENAME COLUMN `bedRoomNumber` TO `bedroomNumber`;--> statement-breakpoint
ALTER TABLE `bedrooms` RENAME COLUMN `bedRoomType` TO `bedroomType`;--> statement-breakpoint
ALTER TABLE `userRoles` DROP INDEX `user_roles_name_unique`;--> statement-breakpoint
ALTER TABLE `users` DROP FOREIGN KEY `users_roleId_user_roles_id_fk`;
--> statement-breakpoint
ALTER TABLE `userRoles` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `userRoles` ADD PRIMARY KEY(`id`);--> statement-breakpoint
ALTER TABLE `userRoles` ADD CONSTRAINT `userRoles_name_unique` UNIQUE(`name`);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_roleId_userRoles_id_fk` FOREIGN KEY (`roleId`) REFERENCES `userRoles`(`id`) ON DELETE no action ON UPDATE no action;