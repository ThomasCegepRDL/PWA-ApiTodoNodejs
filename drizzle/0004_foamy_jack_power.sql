CREATE TABLE `reservations` (
	`id` varchar(36) NOT NULL,
	`bedroomId` varchar(36) NOT NULL,
	`userId` varchar(36) NOT NULL,
	`startDate` timestamp(3) NOT NULL,
	`endDate` timestamp(3) NOT NULL,
	`isCanceled` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp(3) NOT NULL DEFAULT (now()),
	`updatedAt` timestamp(3) NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reservations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_bedroomId_bedrooms_id_fk` FOREIGN KEY (`bedroomId`) REFERENCES `bedrooms`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;