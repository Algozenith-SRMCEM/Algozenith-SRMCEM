-- Existing events keep their original venue until a lead selects a mode.
begin;
alter table public.events add column event_mode text
  check (event_mode in ('Offline','Online','Hybrid'));

-- Run before review_changes. Both triggers use the same old revision, even
-- when a single edit changes the schedule and format together.
create function public.event_mode_review() returns trigger
language plpgsql set search_path='' as $$
begin
  if new.event_mode is distinct from old.event_mode then
    new.status := 'draft';
    new.revision := old.revision + 1;
    new.submitted := false;
  end if;
  return new;
end $$;
revoke all on function public.event_mode_review() from public, anon, authenticated;
create trigger event_mode_review before update of event_mode on public.events
  for each row execute function public.event_mode_review();
commit;
