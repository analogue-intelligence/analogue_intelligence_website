-- -----------------------------------------------------------------------------
-- 005_events.sql: things on the calendar, for the timeline page (?mode=timeline).
--
--   lab.events   a titled stretch of days: a deadline, a conference, a trip,
--                someone away. Optionally tied to a project, whose colour it
--                takes unless it has its own.
--
-- Days, not times: one-day events have starts_on = ends_on. Deleting a project
-- keeps its events, just without the project.
--
-- Additive only, one transaction, safe to run again. Needs 004_live.sql (the
-- change counter) to have been run first.
--
--   psql -h 192.168.137.1 -U postgres -f db/005_events.sql
-- -----------------------------------------------------------------------------

\set ON_ERROR_STOP on
begin;

create table if not exists lab.events (
  id          bigint generated always as identity primary key,
  title       text        not null check (length(btrim(title)) between 1 and 200),
  notes       text        not null default '',
  starts_on   date        not null,
  ends_on     date        not null,
  project_id  bigint      references lab.projects(id) on delete set null,
  color       text        check (color ~ '^#[0-9a-fA-F]{6}$'),     -- null: the project's, or the default
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint events_order check (ends_on >= starts_on)
);
create index if not exists events_days_idx    on lab.events (starts_on, ends_on);
create index if not exists events_project_idx on lab.events (project_id);

drop trigger if exists events_touch on lab.events;
create trigger events_touch before update on lab.events
  for each row execute function lab.touch_updated_at();

-- open pages follow edits live (see 004_live.sql)
drop trigger if exists events_changed on lab.events;
create trigger events_changed after insert or update or delete on lab.events
  for each statement execute function lab.bump_version();
drop trigger if exists events_truncated on lab.events;
create trigger events_truncated after truncate on lab.events
  for each statement execute function lab.bump_version();

grant select, insert, update, delete on lab.events to web_anon;

commit;

notify pgrst, 'reload schema';
