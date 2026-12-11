"""Initial schema with row-level security.

Revision ID: 0001
Revises:
"""

import os

from alembic import op

revision = "0001"
down_revision = None

TENANT_TABLES = ("documents", "movements", "f29_returns")


def upgrade() -> None:
    app_password = os.environ.get("APP_DB_PASSWORD", "tesorero_app_dev").replace("'", "''")
    op.execute(
        f"""
        do $$ begin
          if not exists (select from pg_roles where rolname = 'tesorero_app') then
            create role tesorero_app login password '{app_password}'
              nosuperuser nobypassrls nocreatedb nocreaterole;
          end if;
        end $$;
        """
    )

    op.execute(
        """
        create table firms (
          id uuid primary key,
          name varchar(200) not null
        );
        create table tenants (
          id uuid primary key,
          legal_name varchar(200) not null,
          rut varchar(12) not null unique,
          giro varchar(200) not null,
          regimen varchar(40) not null,
          ppm_rate_bp integer not null check (ppm_rate_bp between 0 and 2000),
          plan varchar(40) not null,
          is_synthetic boolean not null default true,
          created_at timestamptz not null default now()
        );
        create table users (
          id uuid primary key,
          email varchar(200) not null unique,
          full_name varchar(200) not null,
          kind varchar(20) not null check (kind in ('client','accountant','admin')),
          firm_id uuid references firms(id),
          is_lead boolean not null default false,
          created_at timestamptz not null default now()
        );
        create table memberships (
          user_id uuid not null references users(id),
          tenant_id uuid not null references tenants(id),
          role varchar(20) not null check (role in ('client_owner','client_member')),
          primary key (user_id, tenant_id)
        );
        create table firm_assignments (
          user_id uuid not null references users(id),
          tenant_id uuid not null references tenants(id),
          firm_id uuid not null references firms(id),
          primary key (user_id, tenant_id)
        );
        create table documents (
          id uuid primary key,
          tenant_id uuid not null references tenants(id),
          filename varchar(255) not null,
          content_type varchar(100) not null,
          size_bytes integer not null,
          sha256 varchar(64) not null,
          storage_key varchar(300) not null,
          category varchar(40) not null,
          period varchar(7) not null,
          status varchar(20) not null default 'recibido',
          uploaded_by uuid not null references users(id),
          created_at timestamptz not null default now()
        );
        create index on documents (tenant_id, period);
        create table movements (
          id uuid primary key,
          tenant_id uuid not null references tenants(id),
          kind varchar(10) not null check (kind in ('income','expense')),
          doc_type varchar(30) not null,
          folio varchar(30),
          counterparty_name varchar(200) not null,
          counterparty_rut varchar(12),
          description varchar(300) not null default '',
          category varchar(40) not null,
          issue_date date not null,
          period varchar(7) not null,
          net_amount bigint not null default 0,
          exempt_amount bigint not null default 0,
          iva_amount bigint not null default 0,
          total_amount bigint not null,
          source varchar(20) not null default 'manual',
          document_id uuid references documents(id),
          created_at timestamptz not null default now()
        );
        create index on movements (tenant_id, period);
        create unique index movements_source_folio on movements (tenant_id, source, doc_type, folio)
          where folio is not null;
        create table f29_returns (
          id uuid primary key,
          tenant_id uuid not null references tenants(id),
          period varchar(7) not null,
          status varchar(20) not null
            check (status in ('borrador','en_revision','aprobado','declarado')),
          rule_version varchar(20) not null,
          input_hash varchar(64) not null,
          lines jsonb not null,
          total_to_pay bigint not null,
          carryover_out bigint not null default 0,
          reviewer_comment text,
          approved_by uuid references users(id),
          approved_at timestamptz,
          filed_folio varchar(40),
          updated_at timestamptz not null default now(),
          unique (tenant_id, period)
        );
        create table audit_log (
          id uuid primary key,
          tenant_id uuid,
          actor_id uuid,
          actor_label varchar(200) not null,
          action varchar(60) not null,
          entity varchar(40) not null,
          entity_id varchar(64),
          data jsonb not null default '{}'::jsonb,
          created_at timestamptz not null default now()
        );
        create index on audit_log (tenant_id, created_at desc);
        """
    )

    # --- Access predicate --------------------------------------------------------------
    # SECURITY DEFINER so it can read memberships/assignments without recursing into their
    # own RLS policies. It only ever answers "may the current request see tenant t?".
    # Platform admins deliberately get NO access to client books here: they manage
    # tenants and users, they do not read accounting data.
    op.execute(
        """
        create function app_ctx(name text) returns text
        language sql stable as $$
          select coalesce(current_setting('app.' || name, true), '')
        $$;

        create function app_can_access(t uuid) returns boolean
        language sql stable security definer set search_path = public as $$
          select case app_ctx('role')
            when 'client' then
              (app_ctx('tenant_id') = '' or t::text = app_ctx('tenant_id'))
              and exists (select 1 from memberships m
                          where m.tenant_id = t and m.user_id::text = app_ctx('user_id'))
            when 'accountant' then
              (app_ctx('tenant_id') = '' or t::text = app_ctx('tenant_id'))
              and exists (select 1 from firm_assignments fa
                          where fa.tenant_id = t and fa.user_id::text = app_ctx('user_id'))
            else false
          end
        $$;
        """
    )

    # --- RLS ---------------------------------------------------------------------------
    for table in TENANT_TABLES:
        op.execute(
            f"""
            alter table {table} enable row level security;
            alter table {table} force row level security;
            create policy {table}_isolation on {table}
              using (app_can_access(tenant_id))
              with check (app_can_access(tenant_id));
            """
        )

    op.execute(
        """
        alter table tenants enable row level security;
        alter table tenants force row level security;
        create policy tenants_read on tenants for select
          using (app_can_access(id) or app_ctx('role') = 'admin');
        create policy tenants_admin_update on tenants for update
          using (app_ctx('role') = 'admin') with check (app_ctx('role') = 'admin');

        alter table memberships enable row level security;
        alter table memberships force row level security;
        create policy memberships_read on memberships for select
          using (user_id::text = app_ctx('user_id') or app_ctx('role') = 'admin'
                 or app_can_access(tenant_id));

        alter table firm_assignments enable row level security;
        alter table firm_assignments force row level security;
        create policy assignments_read on firm_assignments for select
          using (user_id::text = app_ctx('user_id') or app_ctx('role') = 'admin'
                 or app_can_access(tenant_id));
        create policy assignments_admin_write on firm_assignments for insert
          with check (app_ctx('role') = 'admin');
        create policy assignments_admin_delete on firm_assignments for delete
          using (app_ctx('role') = 'admin');

        -- Append-only audit log: anyone authenticated may append; reading is scoped.
        alter table audit_log enable row level security;
        alter table audit_log force row level security;
        create policy audit_append on audit_log for insert
          with check (app_ctx('user_id') <> '' and actor_id::text = app_ctx('user_id'));
        create policy audit_read on audit_log for select
          using (app_ctx('role') = 'admin'
                 or (tenant_id is not null and app_can_access(tenant_id)));
        """
    )

    # --- Public self-registration ---------------------------------------------------------
    # The only way an anonymous visitor can create data. Narrow, validated, audited.
    op.execute(
        """
        create function app_register_company(
          p_tenant_id uuid, p_user_id uuid, p_legal_name text, p_rut text, p_giro text,
          p_plan text, p_email text, p_full_name text
        ) returns uuid
        language plpgsql security definer set search_path = public as $$
        declare v_firm uuid; v_lead uuid;
        begin
          if p_plan not in ('esencial','pyme','pyme_plus') then
            raise exception 'invalid plan';
          end if;
          insert into tenants (id, legal_name, rut, giro, regimen, ppm_rate_bp, plan)
            values (p_tenant_id, p_legal_name, p_rut, p_giro, 'pro_pyme_general', 25, p_plan);
          insert into users (id, email, full_name, kind)
            values (p_user_id, lower(p_email), p_full_name, 'client');
          insert into memberships (user_id, tenant_id, role)
            values (p_user_id, p_tenant_id, 'client_owner');
          select id, firm_id into v_lead, v_firm from users
            where kind = 'accountant' and is_lead order by created_at limit 1;
          if v_lead is not null then
            insert into firm_assignments (user_id, tenant_id, firm_id)
              values (v_lead, p_tenant_id, v_firm);
          end if;
          insert into audit_log (id, tenant_id, actor_id, actor_label, action, entity, entity_id)
            values (gen_random_uuid(), p_tenant_id, p_user_id, p_email, 'tenant.registered',
                    'tenant', p_tenant_id::text);
          return p_tenant_id;
        end $$;
        revoke all on function app_register_company from public;
        """
    )

    # --- Grants for the runtime role ------------------------------------------------------
    op.execute(
        """
        grant usage on schema public to tesorero_app;
        grant select on firms, users to tesorero_app;
        grant select, update on tenants to tesorero_app;
        grant select, insert, delete on firm_assignments to tesorero_app;
        grant select on memberships to tesorero_app;
        grant select, insert, update on documents, f29_returns to tesorero_app;
        grant select, insert, update, delete on movements to tesorero_app;
        grant select, insert on audit_log to tesorero_app;
        grant execute on function app_ctx, app_can_access, app_register_company to tesorero_app;
        """
    )


def downgrade() -> None:
    op.execute(
        """
        drop function if exists app_register_company;
        drop table if exists audit_log, f29_returns, movements, documents, firm_assignments,
          memberships, users, tenants, firms cascade;
        drop function if exists app_can_access;
        drop function if exists app_ctx;
        """
    )
