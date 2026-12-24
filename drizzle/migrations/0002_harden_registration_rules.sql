create or replace function public.validate_registration_data() returns trigger language plpgsql set search_path = public as $$ begin
if tg_table_name = 'departments' then
 if new.fee_amount < 0 or length(trim(new.name)) = 0 then raise exception 'Enter a department name and a non-negative fee'; end if;
elsif tg_table_name = 'intakes' then
 if new.closes_on < new.opens_on or length(trim(new.name)) = 0 then raise exception 'Intake closing date must be on or after its opening date'; end if;
elsif tg_table_name = 'applications' then
 if new.gpa is not null and (new.gpa < 0 or new.gpa > 4) then raise exception 'GPA must be between 0 and 4'; end if;
 if new.date_of_birth is not null and new.date_of_birth >= current_date then raise exception 'Date of birth must be in the past'; end if;
 if tg_op = 'UPDATE' then
  if new.application_number is distinct from old.application_number or new.created_at is distinct from old.created_at then raise exception 'Application identifiers cannot change'; end if;
  if new.intake_id is distinct from old.intake_id then raise exception 'Create a separate application for another intake'; end if;
 end if;
 if tg_op = 'INSERT' and not exists(select 1 from public.intakes where id = new.intake_id and active) then raise exception 'Choose an active intake'; end if;
end if;
return new; end; $$;
create trigger departments_validate before insert or update on public.departments for each row execute function public.validate_registration_data();
create trigger intakes_validate before insert or update on public.intakes for each row execute function public.validate_registration_data();
create trigger applications_validate before insert or update on public.applications for each row execute function public.validate_registration_data();

create or replace function public.validate_uploaded_document() returns trigger language plpgsql security definer set search_path = public, storage as $$ declare obj storage.objects%rowtype; begin
 select * into obj from storage.objects where bucket_id = 'application-documents' and name = new.storage_path;
 if not found or obj.owner_id <> new.owner_id::text then raise exception 'Upload the document before adding its record'; end if;
 if new.storage_path not like new.owner_id::text || '/' || new.application_id::text || '/%' then raise exception 'Document path must match this application'; end if;
 if coalesce((obj.metadata->>'size')::bigint,0) <> new.size_bytes or coalesce(obj.metadata->>'mimetype','') <> new.mime_type then raise exception 'Document metadata does not match the uploaded file'; end if;
 return new; end; $$;
create trigger documents_validate_upload before insert on public.documents for each row execute function public.validate_uploaded_document();

create or replace function public.review_application(app_id uuid, action text, decision_comment text default null)
returns void language plpgsql security definer set search_path = public as $$ declare app_record public.applications%rowtype; next_status public.application_status; begin
 if not (select public.has_role((select auth.uid()), 'registrar')) and not (select public.has_role((select auth.uid()), 'admin')) then raise exception 'Registrar access required'; end if;
 select * into app_record from public.applications where id = app_id for update;
 if not found then raise exception 'Application not found'; end if;
 if length(coalesce(decision_comment,'')) > 2000 then raise exception 'Comment must be 2000 characters or fewer'; end if;
 if action = 'start_review' then
  if app_record.status <> 'submitted' then raise exception 'Application is not awaiting review'; end if;
  next_status := 'under_review';
 elsif action in ('approve','reject','return') then
  if app_record.status <> 'under_review' then raise exception 'Start the review before making a decision'; end if;
  if app_record.reviewed_by <> (select auth.uid()) then raise exception 'Another registrar owns this review'; end if;
  if action in ('reject','return') and nullif(trim(coalesce(decision_comment,'')),'') is null then raise exception 'A comment is required for this decision'; end if;
  next_status := case action when 'approve' then 'approved'::public.application_status when 'reject' then 'rejected'::public.application_status else 'returned'::public.application_status end;
 else raise exception 'Unknown review action'; end if;
 update public.applications set status = next_status, reviewed_by = (select auth.uid()), decided_at = case when next_status in ('approved','rejected') then now() else decided_at end where id = app_id;
 insert into public.transition_history(application_id,actor_id,from_state,to_state,comment) values(app_id,(select auth.uid()),app_record.status,next_status,decision_comment);
end; $$;
revoke execute on function public.review_application(uuid,text,text) from public, anon;
grant execute on function public.review_application(uuid,text,text) to authenticated, service_role;

create or replace function public.notify_on_transition() returns trigger language plpgsql security definer set search_path = public as $$ declare owner uuid; begin
 select applicant_id into owner from public.applications where id = new.application_id;
 begin
 insert into public.notifications(user_id,application_id,title,message) values(owner,new.application_id,
 case new.to_state when 'submitted' then 'Application submitted' when 'under_review' then 'Review started' when 'approved' then 'Application approved' when 'rejected' then 'Application rejected' when 'returned' then 'Changes requested' when 'registered' then 'Registration complete' else 'Application updated' end,
 coalesce(nullif(new.comment,''), 'Your application status changed to ' || replace(new.to_state::text,'_',' ') || '.'));
 exception when others then raise warning 'Notification failed for transition %', new.id; end;
 return new; end; $$;

create or replace function public.report_summary() returns jsonb language sql stable security invoker set search_path = public as $$
select jsonb_build_object('total', count(*), 'registered', count(*) filter(where status = 'registered'), 'average_days', coalesce(round(avg(extract(epoch from (decided_at-submitted_at))/86400) filter(where decided_at is not null and submitted_at is not null),2),0), 'fees', (select coalesce(sum(amount),0) from public.payments where status='paid')) from public.applications;
$$;
revoke execute on function public.report_summary() from public, anon;
grant execute on function public.report_summary() to authenticated,service_role;