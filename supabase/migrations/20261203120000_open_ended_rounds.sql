-- A round can stay open with no closing date (e.g. volunteers). The existing
-- check (closes_at > opens_at) passes when closes_at is empty.
alter table public.application_rounds alter column closes_at drop not null;
