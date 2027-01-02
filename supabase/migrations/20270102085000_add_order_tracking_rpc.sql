-- Secure read-only RPC for storefront Order Tracking (/orders/track).
-- Returns an order only when BOTH order_number AND customer_email match exactly,
-- preventing enumeration while keeping public.orders private under RLS.
create or replace function public.lookup_order(
  p_order_number text,
  p_email text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_items jsonb;
begin
  select *
  into v_order
  from public.orders
  where upper(order_number) = upper(trim(p_order_number))
    and lower(customer_email) = lower(trim(p_email))
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'productName', product_name,
        'productSlug', product_slug,
        'sku', sku,
        'finishColor', finish_color,
        'unitPriceEtb', unit_price_etb,
        'quantity', quantity,
        'lineTotalEtb', line_total_etb
      )
      order by id
    ),
    '[]'::jsonb
  )
  into v_items
  from public.order_items
  where order_id = v_order.id;

  return jsonb_build_object(
    'orderNumber', v_order.order_number,
    'status', v_order.status,
    'deliveryCity', v_order.delivery_city,
    'subtotalEtb', v_order.subtotal_etb,
    'itemCount', v_order.item_count,
    'createdAt', v_order.created_at,
    'updatedAt', v_order.updated_at,
    'items', v_items
  );
end;
$$;

revoke all on function public.lookup_order(text, text) from public;
grant execute on function public.lookup_order(text, text) to anon, authenticated, service_role;
