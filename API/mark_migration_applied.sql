-- Mark the migration as applied in the PostgreSQL database
INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
VALUES ('20250820081156_InitialPostgreSQLMigration', '9.0.8')
ON CONFLICT ("MigrationId") DO NOTHING;
