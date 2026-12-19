# Database Backup & Recovery Strategy

## Local SQLite Mode (`./data/cpp_mastery.db`)
- **Automated Snapshot**: Copy the WAL-checkpointed DB file daily via Task Scheduler / cron:
  ```bash
  node -e "const { DatabaseSync } = require('node:sqlite'); const db = new DatabaseSync('./data/cpp_mastery.db'); db.exec('VACUUM INTO \"./data/backups/cpp_mastery_' + new Date().toISOString().slice(0,10) + '.db\"');"
  ```
- **Retention**: Keep 7 daily, 4 weekly, and 3 monthly snapshots off-machine (encrypted cloud bucket).
- **Restore**: Stop server, replace `./data/cpp_mastery.db` with verified snapshot, restart.

## Production PostgreSQL / Supabase Mode
- **Supabase Automated Backups**: Free tier includes manual `pg_dump`; Pro includes daily PITR backups.
- **Zero-Cost Scheduled `pg_dump` (GitHub Actions / cron)**:
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --no-owner --no-privileges \
    -f "backup_$(date +%Y%m%d_%H%M%S).dump"
  ```
- **Restore & Disaster Recovery Drill**:
  ```bash
  pg_restore --clean --if-exists --dbname="$TARGET_DATABASE_URL" backup_file.dump
  ```
- **RPO Target**: ≤ 24 hours (free tier) / ≤ 5 minutes (PITR).
- **RTO Target**: < 30 minutes to restore into a fresh Supabase project and update `DATABASE_URL`.
- **Verification**: Restore quarterly to a staging database and run `SELECT COUNT(*) FROM questions; SELECT COUNT(*) FROM users;`.
