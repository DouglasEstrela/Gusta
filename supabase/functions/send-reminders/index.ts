import { createClient } from "npm:@supabase/supabase-js@2";
import * as webpush from "npm:web-push@4.0.0";

type PushSubscription = {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
};
type DueReminder = {
  event_id: string;
  title: string;
  subscriptions: PushSubscription[];
};
type PushConfig = {
  vapid_public: string;
  vapid_private: string;
  vapid_subject: string;
  cron_secret: string;
};

function constantTimeEqual(left: string, right: string) {
  const encoder = new TextEncoder();
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  let mismatch = a.length ^ 64;
  mismatch |= b.length ^ 64;
  for (let index = 0; index < 64; index += 1)
    mismatch |= (a[index] ?? 0) ^ (b[index] ?? 0);
  return mismatch === 0;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });

Deno.serve(async (request) => {
  if (request.method !== "POST")
    return json({ error: "method_not_allowed" }, 405);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "unavailable" }, 503);
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: configResult, error: configError } =
    await supabase.rpc("get_push_config");
  if (configError || !configResult) return json({ error: "unauthorized" }, 401);
  const config = configResult as PushConfig;
  const supplied = request.headers.get("x-cron-secret") ?? "";
  if (!constantTimeEqual(supplied, config.cron_secret))
    return json({ error: "unauthorized" }, 401);

  const { data, error } = await supabase.rpc("claim_due_reminders", {
    p_limit: 100,
  });
  if (error || !Array.isArray(data))
    return json({ error: "dispatch_failed" }, 500);
  let sent = 0;
  let removed = 0;
  webpush.setVapidDetails(
    config.vapid_subject,
    config.vapid_public,
    config.vapid_private,
  );
  for (const reminder of data as DueReminder[]) {
    const payload = JSON.stringify({
      title: "GUSTA",
      body: reminder.title,
      url: "/alarmes",
      tag: reminder.event_id,
    });
    for (const subscription of reminder.subscriptions ?? []) {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          payload,
          { TTL: 3600, urgency: "high" },
        );
        sent += 1;
      } catch (error) {
        const status =
          typeof error === "object" && error !== null && "statusCode" in error
            ? Number(error.statusCode)
            : 0;
        if (status === 404 || status === 410) {
          const { error: deleteError } = await supabase
            .from("push_subscriptions")
            .delete()
            .eq("id", subscription.id);
          if (!deleteError) removed += 1;
        }
      }
    }
  }
  return json({ claimed: data.length, sent, removed });
});
