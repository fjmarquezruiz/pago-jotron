CREATE TABLE `password_reset_tokens` (
	`password_reset_token_id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`expires_at` datetime NOT NULL,
	`used_at` datetime,
	CONSTRAINT `password_reset_tokens_password_reset_token_id` PRIMARY KEY(`password_reset_token_id`),
	CONSTRAINT `uq_password_reset_tokens_hash` UNIQUE(`token_hash`)
);
--> statement-breakpoint
ALTER TABLE `password_reset_tokens` ADD CONSTRAINT `fk_passwordresettokens_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE cascade ON UPDATE cascade;