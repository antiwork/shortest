CREATE TABLE `pull_requests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`github_id` integer NOT NULL,
	`number` integer NOT NULL,
	`title` text(255) NOT NULL,
	`state` text(20) NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsec') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsec') * 1000 as integer)) NOT NULL,
	`owner` text(255) NOT NULL,
	`repo` text(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `repository_configs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`owner` text(255) NOT NULL,
	`repo` text(255) NOT NULL,
	`enabled` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsec') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsec') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`clerk_id` text(255) NOT NULL,
	`stripe_customer_id` text(255),
	`stripe_subscription_id` text(255),
	`stripe_product_id` text(255),
	`plan_name` text(100),
	`subscription_status` text(20),
	`name` text(100),
	`role` text(20) DEFAULT 'member' NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsec') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsec') * 1000 as integer)) NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_github_id_idx` ON `pull_requests` (`user_id`,`github_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_repo_idx` ON `repository_configs` (`user_id`,`owner`,`repo`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_clerk_id` ON `users` (`clerk_id`);