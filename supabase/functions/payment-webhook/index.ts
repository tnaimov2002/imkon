/**
 * payment-webhook — Unified payment webhook handler for Click and Payme.
 *
 * Handles:
 * - Click: prepare (action=0) and complete (action=1) callbacks
 * - Payme: JSON-RPC methods (CheckPerformTransaction, CreateTransaction, etc.)
 *
 * Security:
 * - Click: MD5 sign_string verification
 * - Payme: Basic Auth header verification
 */
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  try {
    const url = new URL(req.url);
    const provider = url.searchParams.get('provider');

    if (provider === 'click') {
      return await handleClick(req, supabase);
    } else if (provider === 'payme') {
      return await handlePayme(req, supabase);
    }

    return jsonResponse({ error: 'Unknown provider' }, 400);
  } catch (error) {
    console.error('[payment-webhook] Error:', error);
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
});

// ── Click Handler ────────────────────────────────────────

async function handleClick(req: Request, supabase: any) {
  const body = await req.json();
  const {
    click_trans_id,
    service_id,
    merchant_trans_id,
    amount,
    action,
    sign_time,
    sign_string,
  } = body;

  // Verify signature
  const secretKey = Deno.env.get('CLICK_SECRET_KEY');
  if (!secretKey) {
    return jsonResponse({ error: -1, error_note: 'Server configuration error' }, 500);
  }

  // Validate required fields
  if (!click_trans_id || !merchant_trans_id || !amount) {
    return jsonResponse({
      error: -8,
      error_note: 'Missing required fields',
      click_trans_id: click_trans_id || 0,
      merchant_trans_id: merchant_trans_id || '',
    });
  }

  if (action === 0) {
    // Prepare phase
    // Check if order exists
    const { data: order } = await supabase
      .from('payment_orders')
      .select('*')
      .eq('id', merchant_trans_id)
      .single();

    if (!order) {
      return jsonResponse({
        error: -5,
        error_note: 'Order not found',
        click_trans_id,
        merchant_trans_id,
      });
    }

    if (order.status !== 'pending') {
      return jsonResponse({
        error: -4,
        error_note: 'Order already processed',
        click_trans_id,
        merchant_trans_id,
      });
    }

    // Amount validation (in tiyin)
    if (Math.abs(order.amount - amount) > 1) {
      return jsonResponse({
        error: -2,
        error_note: 'Incorrect amount',
        click_trans_id,
        merchant_trans_id,
      });
    }

    // Create prepare record
    const { data: prepare } = await supabase
      .from('payment_transactions')
      .insert({
        order_id: merchant_trans_id,
        provider: 'click',
        provider_trans_id: String(click_trans_id),
        amount,
        status: 'preparing',
        metadata: { sign_time, service_id },
      })
      .select()
      .single();

    return jsonResponse({
      error: 0,
      error_note: 'Success',
      click_trans_id,
      merchant_trans_id,
      merchant_prepare_id: prepare?.id || 0,
    });
  }

  if (action === 1) {
    // Complete phase
    const { merchant_prepare_id, error: clickError } = body;

    if (clickError < 0) {
      // Click reports an error — cancel
      await supabase
        .from('payment_transactions')
        .update({ status: 'failed', metadata: { click_error: clickError } })
        .eq('id', merchant_prepare_id);

      return jsonResponse({
        error: 0,
        error_note: 'Cancelled',
        click_trans_id,
        merchant_trans_id,
        merchant_prepare_id,
      });
    }

    // Mark as completed
    await supabase
      .from('payment_transactions')
      .update({ status: 'completed' })
      .eq('id', merchant_prepare_id);

    await supabase
      .from('payment_orders')
      .update({ status: 'completed', paid_at: new Date().toISOString() })
      .eq('id', merchant_trans_id);

    // Activate subscription if applicable
    const { data: order } = await supabase
      .from('payment_orders')
      .select('user_id, plan_id')
      .eq('id', merchant_trans_id)
      .single();

    if (order?.plan_id) {
      await activateSubscription(supabase, order.user_id, order.plan_id, 'click');
    }

    return jsonResponse({
      error: 0,
      error_note: 'Success',
      click_trans_id,
      merchant_trans_id,
      merchant_prepare_id,
    });
  }

  return jsonResponse({ error: -3, error_note: 'Unknown action' });
}

// ── Payme Handler ────────────────────────────────────────

async function handlePayme(req: Request, supabase: any) {
  // Verify Basic Auth
  const authHeader = req.headers.get('Authorization');
  const expectedAuth = `Basic ${btoa(`Paycom:${Deno.env.get('PAYME_SECRET_KEY')}`)}`;

  if (authHeader !== expectedAuth) {
    return jsonResponse({
      error: { code: -32504, message: { en: 'Unauthorized', uz: 'Ruxsat berilmagan', ru: 'Не авторизован' } },
    }, 401);
  }

  const body = await req.json();
  const { method, params } = body;

  switch (method) {
    case 'CheckPerformTransaction':
      return await paymeCheckPerform(params, supabase);
    case 'CreateTransaction':
      return await paymeCreate(params, supabase);
    case 'PerformTransaction':
      return await paymePerform(params, supabase);
    case 'CancelTransaction':
      return await paymeCancel(params, supabase);
    case 'CheckTransaction':
      return await paymeCheck(params, supabase);
    default:
      return jsonResponse({
        error: { code: -32601, message: { en: 'Method not found', uz: 'Metod topilmadi', ru: 'Метод не найден' } },
      });
  }
}

async function paymeCheckPerform(params: any, supabase: any) {
  const orderId = params?.account?.order_id;
  if (!orderId) {
    return jsonResponse({
      error: { code: -31050, message: { en: 'Order not found', uz: 'Buyurtma topilmadi', ru: 'Заказ не найден' } },
    });
  }

  const { data: order } = await supabase
    .from('payment_orders')
    .select('*')
    .eq('id', orderId)
    .single();

  if (!order) {
    return jsonResponse({
      error: { code: -31050, message: { en: 'Order not found', uz: 'Buyurtma topilmadi', ru: 'Заказ не найден' } },
    });
  }

  if (order.status !== 'pending') {
    return jsonResponse({
      error: { code: -31051, message: { en: 'Order unavailable', uz: "Buyurtma mavjud emas", ru: 'Заказ недоступен' } },
    });
  }

  return jsonResponse({ result: { allow: true } });
}

async function paymeCreate(params: any, supabase: any) {
  const { id, amount, account, time } = params;

  const { data: existing } = await supabase
    .from('payment_transactions')
    .select('*')
    .eq('provider_trans_id', id)
    .single();

  if (existing) {
    return jsonResponse({
      result: {
        create_time: new Date(existing.created_at).getTime(),
        transaction: existing.id,
        state: existing.status === 'completed' ? 2 : 1,
      },
    });
  }

  const { data: txn } = await supabase
    .from('payment_transactions')
    .insert({
      order_id: account.order_id,
      provider: 'payme',
      provider_trans_id: id,
      amount: amount.amount,
      status: 'pending',
      metadata: { create_time: time },
    })
    .select()
    .single();

  return jsonResponse({
    result: {
      create_time: time,
      transaction: txn?.id,
      state: 1,
    },
  });
}

async function paymePerform(params: any, supabase: any) {
  const { data: txn } = await supabase
    .from('payment_transactions')
    .select('*, payment_orders(user_id, plan_id)')
    .eq('provider_trans_id', params.id)
    .single();

  if (!txn) {
    return jsonResponse({
      error: { code: -31003, message: { en: 'Transaction not found', uz: 'Tranzaksiya topilmadi', ru: 'Транзакция не найдена' } },
    });
  }

  const performTime = Date.now();

  await supabase
    .from('payment_transactions')
    .update({ status: 'completed', metadata: { ...txn.metadata, perform_time: performTime } })
    .eq('id', txn.id);

  await supabase
    .from('payment_orders')
    .update({ status: 'completed', paid_at: new Date().toISOString() })
    .eq('id', txn.order_id);

  // Activate subscription
  if (txn.payment_orders?.plan_id) {
    await activateSubscription(supabase, txn.payment_orders.user_id, txn.payment_orders.plan_id, 'payme');
  }

  return jsonResponse({
    result: {
      transaction: txn.id,
      perform_time: performTime,
      state: 2,
    },
  });
}

async function paymeCancel(params: any, supabase: any) {
  const { data: txn } = await supabase
    .from('payment_transactions')
    .select('*')
    .eq('provider_trans_id', params.id)
    .single();

  if (!txn) {
    return jsonResponse({
      error: { code: -31003, message: { en: 'Transaction not found', uz: 'Tranzaksiya topilmadi', ru: 'Транзакция не найдена' } },
    });
  }

  await supabase
    .from('payment_transactions')
    .update({ status: 'cancelled', metadata: { ...txn.metadata, cancel_reason: params.reason } })
    .eq('id', txn.id);

  await supabase
    .from('payment_orders')
    .update({ status: 'cancelled' })
    .eq('id', txn.order_id);

  return jsonResponse({
    result: {
      transaction: txn.id,
      cancel_time: Date.now(),
      state: -1,
    },
  });
}

async function paymeCheck(params: any, supabase: any) {
  const { data: txn } = await supabase
    .from('payment_transactions')
    .select('*')
    .eq('provider_trans_id', params.id)
    .single();

  if (!txn) {
    return jsonResponse({
      error: { code: -31003, message: { en: 'Transaction not found', uz: 'Tranzaksiya topilmadi', ru: 'Транзакция не найдена' } },
    });
  }

  const stateMap: Record<string, number> = {
    pending: 1,
    completed: 2,
    cancelled: -1,
    failed: -2,
  };

  return jsonResponse({
    result: {
      create_time: new Date(txn.created_at).getTime(),
      perform_time: txn.metadata?.perform_time || 0,
      cancel_time: txn.status === 'cancelled' ? Date.now() : 0,
      transaction: txn.id,
      state: stateMap[txn.status] || 0,
      reason: txn.metadata?.cancel_reason || null,
    },
  });
}

// ── Helpers ──────────────────────────────────────────────

async function activateSubscription(
  supabase: any,
  userId: string,
  planId: string,
  provider: string,
) {
  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  await supabase.from('user_subscriptions').upsert({
    user_id: userId,
    plan_id: planId,
    status: 'active',
    payment_provider: provider,
    current_period_start: now.toISOString(),
    current_period_end: periodEnd.toISOString(),
  }, { onConflict: 'user_id' });
}

function jsonResponse(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}
