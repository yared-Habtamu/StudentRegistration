create type public.app_role as enum ('applicant', 'registrar', 'admin');
create type public.application_status as enum ('draft', 'submitted', 'under_review', 'returned', 'approved', 'rejected', 'registered');
create type public.document_type as enum ('id_document', 'transcript', 'certificate', 'photo');
create type public.payment_status as enum ('pending', 'paid', 'failed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, update, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create index user_roles_user_id_idx on public.user_roles (user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role and active = true
  );
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read their own profile and staff read applicant profiles"
on public.profiles for select to authenticated
using (
  id = (select auth.uid())
  or (select public.has_role((select auth.uid()), 'registrar'))
  or (select public.has_role((select auth.uid()), 'admin'))
);
create policy "Users create their own profile"
on public.profiles for insert to authenticated
with check (id = (select auth.uid()));
create policy "Users update their own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Users read their roles and admins read all roles"
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins create roles"
on public.user_roles for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update roles"
on public.user_roles for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete roles"
on public.user_roles for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create table public.departments (
  code text primary key,
  name text not null,
  fee_amount numeric(12,2) not null default 750,
  currency text not null default 'ETB',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.departments to anon, authenticated;
grant insert, update, delete on public.departments to authenticated;
grant all on public.departments to service_role;
alter table public.departments enable row level security;
create policy "Anyone reads active departments"
on public.departments for select to anon
using (active = true);
create policy "Signed-in users read departments and admins read all"
on public.departments for select to authenticated
using (active = true or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins create departments"
on public.departments for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update departments"
on public.departments for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete departments"
on public.departments for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create table public.intakes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  opens_on date not null,
  closes_on date not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.intakes to anon, authenticated;
grant insert, update, delete on public.intakes to authenticated;
grant all on public.intakes to service_role;
alter table public.intakes enable row level security;
create policy "Anyone reads active intakes"
on public.intakes for select to anon
using (active = true);
create policy "Signed-in users read intakes and admins read all"
on public.intakes for select to authenticated
using (active = true or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins create intakes"
on public.intakes for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update intakes"
on public.intakes for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete intakes"
on public.intakes for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  application_number text not null unique default ('SRAS-' || upper(substr(gen_random_uuid()::text, 1, 8))),
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  intake_id uuid references public.intakes(id),
  department_code text references public.departments(code),
  status public.application_status not null default 'draft',
  full_name text,
  phone text,
  date_of_birth date,
  gender text,
  nationality text default 'Ethiopian',
  address text,
  previous_school text,
  certificate_number text,
  gpa numeric(4,2),
  reviewed_by uuid references public.profiles(id),
  submitted_at timestamptz,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (applicant_id, intake_id)
);
grant select, insert, update, delete on public.applications to authenticated;
grant all on public.applications to service_role;
alter table public.applications enable row level security;
create index applications_applicant_id_idx on public.applications (applicant_id, created_at desc);
create index applications_status_department_idx on public.applications (status, department_code, created_at desc);
create index applications_intake_id_idx on public.applications (intake_id);
create index applications_reviewed_by_idx on public.applications (reviewed_by);

create policy "Applicants read their applications and staff read all applications"
on public.applications for select to authenticated
using (
  applicant_id = (select auth.uid())
  or (select public.has_role((select auth.uid()), 'registrar'))
  or (select public.has_role((select auth.uid()), 'admin'))
);
create policy "Applicants create their own drafts"
on public.applications for insert to authenticated
with check (applicant_id = (select auth.uid()) and status = 'draft');
create policy "Applicants edit their drafts and returned applications"
on public.applications for update to authenticated
using (applicant_id = (select auth.uid()) and status in ('draft', 'returned'))
with check (applicant_id = (select auth.uid()) and status in ('draft', 'returned'));
create policy "Applicants delete their drafts"
on public.applications for delete to authenticated
using (applicant_id = (select auth.uid()) and status = 'draft');

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  type public.document_type not null,
  file_name text not null,
  storage_path text not null unique,
  mime_type text not null,
  size_bytes integer not null,
  created_at timestamptz not null default now(),
  unique (application_id, type)
);
grant select, insert, delete on public.documents to authenticated;
grant all on public.documents to service_role;
alter table public.documents enable row level security;
create index documents_application_id_idx on public.documents (application_id);
create index documents_owner_id_idx on public.documents (owner_id);
create policy "Owners and staff read document records"
on public.documents for select to authenticated
using (
  owner_id = (select auth.uid())
  or (select public.has_role((select auth.uid()), 'registrar'))
  or (select public.has_role((select auth.uid()), 'admin'))
);
create policy "Applicants add documents to editable applications"
on public.documents for insert to authenticated
with check (
  owner_id = (select auth.uid())
  and mime_type in ('application/pdf', 'image/jpeg', 'image/png')
  and size_bytes > 0 and size_bytes <= 5242880
  and storage_path like ((select auth.uid())::text || '/%')
  and exists (
    select 1 from public.applications a
    where a.id = application_id and a.applicant_id = (select auth.uid())
      and a.status in ('draft', 'returned')
  )
);
create policy "Applicants remove documents from editable applications"
on public.documents for delete to authenticated
using (
  owner_id = (select auth.uid())
  and exists (
    select 1 from public.applications a
    where a.id = application_id and a.status in ('draft', 'returned')
  )
);

create table public.transition_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  from_state public.application_status,
  to_state public.application_status not null,
  comment text,
  created_at timestamptz not null default now()
);
grant select on public.transition_history to authenticated;
grant all on public.transition_history to service_role;
alter table public.transition_history enable row level security;
create index transition_history_application_id_idx on public.transition_history (application_id, created_at desc);
create index transition_history_actor_id_idx on public.transition_history (actor_id);
create policy "Applicants read their history and staff read all history"
on public.transition_history for select to authenticated
using (
  (select public.has_role((select auth.uid()), 'registrar'))
  or (select public.has_role((select auth.uid()), 'admin'))
  or exists (
    select 1 from public.applications a
    where a.id = application_id and a.applicant_id = (select auth.uid())
  )
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  tx_ref text not null unique,
  application_id uuid not null references public.applications(id) on delete cascade,
  amount numeric(12,2) not null,
  currency text not null default 'ETB',
  status public.payment_status not null default 'pending',
  provider text not null default 'mock',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.payments to authenticated;
grant all on public.payments to service_role;
alter table public.payments enable row level security;
create index payments_application_id_idx on public.payments (application_id);
create unique index one_successful_payment_per_application on public.payments (application_id) where status = 'paid';
create policy "Applicants read their payments and staff read all payments"
on public.payments for select to authenticated
using (
  (select public.has_role((select auth.uid()), 'registrar'))
  or (select public.has_role((select auth.uid()), 'admin'))
  or exists (
    select 1 from public.applications a
    where a.id = application_id and a.applicant_id = (select auth.uid())
  )
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  application_id uuid references public.applications(id) on delete cascade,
  channel text not null default 'in_app',
  title text not null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
grant select on public.notifications to authenticated;
grant update(read_at) on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create index notifications_user_id_idx on public.notifications (user_id, created_at desc);
create index notifications_application_id_idx on public.notifications (application_id);
create policy "Users read their notifications"
on public.notifications for select to authenticated
using (user_id = (select auth.uid()));
create policy "Users mark their notifications read"
on public.notifications for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'phone'
  ) on conflict (id) do nothing;
  insert into public.user_roles (user_id, role)
  values (new.id, 'applicant') on conflict (user_id, role) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger applications_set_updated_at before update on public.applications
for each row execute function public.set_updated_at();
create trigger payments_set_updated_at before update on public.payments
for each row execute function public.set_updated_at();

create or replace function public.enforce_application_transition()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.applicant_id is distinct from old.applicant_id then
    raise exception 'Application ownership cannot change';
  end if;
  if new.status = old.status then
    if old.status not in ('draft', 'returned') then
      raise exception 'Application is locked in its current state';
    end if;
    return new;
  end if;
  if not (
    (old.status = 'draft' and new.status = 'submitted') or
    (old.status = 'returned' and new.status = 'submitted') or
    (old.status = 'submitted' and new.status = 'under_review') or
    (old.status = 'under_review' and new.status in ('approved', 'rejected', 'returned')) or
    (old.status = 'approved' and new.status = 'registered')
  ) then
    raise exception 'Invalid application transition from % to %', old.status, new.status;
  end if;
  return new;
end;
$$;
create trigger applications_enforce_transition before update on public.applications
for each row execute function public.enforce_application_transition();

create or replace function public.notify_on_transition()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  owner uuid;
  title_text text;
  message_text text;
begin
  select applicant_id into owner from public.applications where id = new.application_id;
  title_text := case new.to_state
    when 'submitted' then 'Application submitted'
    when 'under_review' then 'Review started'
    when 'approved' then 'Application approved'
    when 'rejected' then 'Application decision'
    when 'returned' then 'Changes requested'
    when 'registered' then 'Registration complete'
    else 'Application updated' end;
  message_text := case new.to_state
    when 'submitted' then 'Your application is in the registrar queue.'
    when 'under_review' then 'A registrar has started reviewing your application.'
    when 'approved' then 'Your application is approved. You can now complete the mock payment.'
    when 'rejected' then coalesce(new.comment, 'Your application was rejected.')
    when 'returned' then coalesce(new.comment, 'Please correct your application and resubmit.')
    when 'registered' then 'Your mock payment was verified and your registration is complete.'
    else 'Your application status changed.' end;
  insert into public.notifications (user_id, application_id, title, message)
  values (owner, new.application_id, title_text, message_text);
  return new;
end;
$$;
create trigger transition_history_notify after insert on public.transition_history
for each row execute function public.notify_on_transition();

create or replace function public.submit_application(app_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  app_record public.applications%rowtype;
  document_count integer;
begin
  select * into app_record from public.applications where id = app_id for update;
  if not found or app_record.applicant_id <> (select auth.uid()) then
    raise exception 'Application not found';
  end if;
  if app_record.status not in ('draft', 'returned') then
    raise exception 'Only draft or returned applications can be submitted';
  end if;
  if app_record.intake_id is null or app_record.department_code is null
    or nullif(trim(coalesce(app_record.full_name, '')), '') is null
    or nullif(trim(coalesce(app_record.phone, '')), '') is null
    or app_record.date_of_birth is null
    or nullif(trim(coalesce(app_record.address, '')), '') is null
    or nullif(trim(coalesce(app_record.previous_school, '')), '') is null
    or nullif(trim(coalesce(app_record.certificate_number, '')), '') is null
    or app_record.gpa is null then
    raise exception 'Complete all required application fields before submitting';
  end if;
  select count(distinct type) into document_count from public.documents where application_id = app_id;
  if document_count <> 4 then
    raise exception 'Upload all four required documents before submitting';
  end if;
  update public.applications
    set status = 'submitted', submitted_at = now(), decided_at = null
    where id = app_id;
  insert into public.transition_history (application_id, actor_id, from_state, to_state, comment)
  values (app_id, (select auth.uid()), app_record.status, 'submitted', 'Application submitted for review');
end;
$$;
revoke execute on function public.submit_application(uuid) from public, anon;
grant execute on function public.submit_application(uuid) to authenticated, service_role;

create or replace function public.review_application(app_id uuid, action text, decision_comment text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  app_record public.applications%rowtype;
  next_status public.application_status;
begin
  if not (select public.has_role((select auth.uid()), 'registrar'))
    and not (select public.has_role((select auth.uid()), 'admin')) then
    raise exception 'Registrar access required';
  end if;
  select * into app_record from public.applications where id = app_id for update;
  if not found then raise exception 'Application not found'; end if;
  if action = 'start_review' then
    if app_record.status <> 'submitted' then raise exception 'Application is not awaiting review'; end if;
    next_status := 'under_review';
  elsif action in ('approve', 'reject', 'return') then
    if app_record.status <> 'under_review' then raise exception 'Start the review before making a decision'; end if;
    if action in ('reject', 'return') and nullif(trim(coalesce(decision_comment, '')), '') is null then
      raise exception 'A comment is required for this decision';
    end if;
    next_status := case action when 'approve' then 'approved'::public.application_status
      when 'reject' then 'rejected'::public.application_status
      else 'returned'::public.application_status end;
  else
    raise exception 'Unknown review action';
  end if;
  update public.applications
    set status = next_status,
        reviewed_by = (select auth.uid()),
        decided_at = case when next_status in ('approved', 'rejected') then now() else decided_at end
    where id = app_id;
  insert into public.transition_history (application_id, actor_id, from_state, to_state, comment)
  values (app_id, (select auth.uid()), app_record.status, next_status, decision_comment);
end;
$$;
revoke execute on function public.review_application(uuid, text, text) from public, anon;
grant execute on function public.review_application(uuid, text, text) to authenticated, service_role;

create or replace function public.mock_pay_application(app_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  app_record public.applications%rowtype;
  existing_ref text;
  new_ref text;
  fee numeric(12,2);
  fee_currency text;
begin
  select * into app_record from public.applications where id = app_id for update;
  if not found or app_record.applicant_id <> (select auth.uid()) then
    raise exception 'Application not found';
  end if;
  select tx_ref into existing_ref from public.payments where application_id = app_id and status = 'paid';
  if found then return existing_ref; end if;
  if app_record.status <> 'approved' then raise exception 'Payment is available only after approval'; end if;
  select fee_amount, currency into fee, fee_currency from public.departments where code = app_record.department_code;
  new_ref := 'MOCK-' || upper(substr(gen_random_uuid()::text, 1, 12));
  insert into public.payments (tx_ref, application_id, amount, currency, status, provider)
  values (new_ref, app_id, fee, fee_currency, 'paid', 'mock');
  update public.applications set status = 'registered', decided_at = coalesce(decided_at, now()) where id = app_id;
  insert into public.transition_history (application_id, actor_id, from_state, to_state, comment)
  values (app_id, (select auth.uid()), 'approved', 'registered', 'Mock provider verified payment ' || new_ref);
  return new_ref;
end;
$$;
revoke execute on function public.mock_pay_application(uuid) from public, anon;
grant execute on function public.mock_pay_application(uuid) to authenticated, service_role;

create policy "Owners upload private application files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'application-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy "Owners and staff read private application files"
on storage.objects for select to authenticated
using (
  bucket_id = 'application-documents'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select public.has_role((select auth.uid()), 'registrar'))
    or (select public.has_role((select auth.uid()), 'admin'))
  )
);
create policy "Owners remove files from editable applications"
on storage.objects for delete to authenticated
using (
  bucket_id = 'application-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.documents d
    join public.applications a on a.id = d.application_id
    where d.storage_path = name and a.applicant_id = (select auth.uid())
      and a.status in ('draft', 'returned')
  )
);

insert into public.departments (code, name, fee_amount) values
  ('CSE', 'Software Engineering', 750),
  ('ECE', 'Electrical and Computer Engineering', 750),
  ('CE', 'Civil Engineering', 750),
  ('ME', 'Mechanical Engineering', 750),
  ('ARCH', 'Architecture', 750);
insert into public.intakes (id, name, opens_on, closes_on, active) values
  ('10000000-0000-0000-0000-000000000001', '2026/27 Second Semester', '2027-01-01', '2027-02-28', true),
  ('10000000-0000-0000-0000-000000000002', '2027/28 Regular Intake', '2027-06-01', '2027-08-31', false);
