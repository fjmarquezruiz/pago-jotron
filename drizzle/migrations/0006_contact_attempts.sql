CREATE TABLE `contact_attempts` (
	`contact_attempt_id` int AUTO_INCREMENT NOT NULL,
	`ip_hash` varchar(64) NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `contact_attempts_contact_attempt_id` PRIMARY KEY(`contact_attempt_id`)
);
--> statement-breakpoint
CREATE INDEX `ix_contact_attempts_ip` ON `contact_attempts` (`ip_hash`);