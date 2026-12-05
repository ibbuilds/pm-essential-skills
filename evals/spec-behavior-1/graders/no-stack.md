---
type: regex
target: { source: file, path: SPEC.md }
pattern: '\b(PostgreSQL|Postgres|MySQL|SQLite|MongoDB|Firebase|Supabase|React|Next\.js|Vue|Django|Rails|Node\.js|Express|REST API|GraphQL|endpoint|CREATE TABLE|foreign key|JWT)\b'
match: not_contains
---
