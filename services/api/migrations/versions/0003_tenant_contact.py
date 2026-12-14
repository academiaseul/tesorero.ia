"""Company contact data on tenants (address, comuna, city, mobile phone).

FyR needs the company's address and a contact number for SII paperwork. The columns are
nullable: tenants created before this revision have no contact data yet.
app_register_company gains four parameters; it is dropped and recreated (not replaced)
because its signature changes. Grants on `tenants` are table-level, so the runtime role
can already read (and, via the admin RLS policy, update) the new columns.

Revision ID: 0003
Revises: 0002
"""

from alembic import op

revision = "0003"
down_revision = "0002"

OLD_SIGNATURE = "app_register_company(uuid, uuid, text, text, text, text, text, text)"
NEW_SIGNATURE = (
    "app_register_company(uuid, uuid, text, text, text, text, text, text, text, text, text, text)"
)


def upgrade() -> None:
    op.execute(
        """
        alter table tenants
          add column address varchar(200),
          add column comuna varchar(80),
          add column city varchar(80),
          add column phone varchar(20);
        """
    )

    op.execute(f"drop function {OLD_SIGNATURE}")
    # pg_temp goes last on purpose: when it is not listed, PostgreSQL searches the caller's
    # temporary schema *first*, so a session could shadow audit_log (or users) with a temp
    # table and register a company without the real audit row.
    op.execute(
        """
        create function app_register_company(
          p_tenant_id uuid, p_user_id uuid, p_legal_name text, p_rut text, p_giro text,
          p_plan text, p_email text, p_full_name text,
          p_address text, p_comuna text, p_city text, p_phone text
        ) returns uuid
        language plpgsql security definer set search_path = public, pg_temp as $$
        declare v_firm uuid; v_lead uuid;
        begin
          if p_plan not in ('esencial','pyme','pyme_plus') then
            raise exception 'invalid plan';
          end if;
          insert into tenants (id, legal_name, rut, giro, regimen, ppm_rate_bp, plan,
                               address, comuna, city, phone)
            values (p_tenant_id, p_legal_name, p_rut, p_giro, 'pro_pyme_general', 25, p_plan,
                    p_address, p_comuna, p_city, p_phone);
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
        """
    )
    op.execute(f"revoke all on function {NEW_SIGNATURE} from public")
    op.execute(f"grant execute on function {NEW_SIGNATURE} to tesorero_app")
    # Same reason for the RLS helper: it reads memberships/firm_assignments as its owner.
    op.execute("alter function app_can_access(uuid) set search_path = public, pg_temp")


def downgrade() -> None:
    op.execute("alter function app_can_access(uuid) set search_path = public")
    op.execute(f"drop function {NEW_SIGNATURE}")
    # Restore the 0001 definition verbatim.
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
        """
    )
    op.execute(f"revoke all on function {OLD_SIGNATURE} from public")
    op.execute(f"grant execute on function {OLD_SIGNATURE} to tesorero_app")
    op.execute(
        """
        alter table tenants
          drop column phone,
          drop column city,
          drop column comuna,
          drop column address;
        """
    )
