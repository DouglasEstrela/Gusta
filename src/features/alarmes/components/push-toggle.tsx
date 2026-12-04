"use client";

import { useEffect, useState, useTransition } from "react";
import { base64UrlToBytes } from "../dates";
import { removePushSubscription, savePushSubscription } from "../actions";

type State = "checking" | "enabled" | "disabled" | "blocked" | "unsupported";
const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

export function PushToggle() {
  const [state, setState] = useState<State>("checking");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const isIos =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const statusTimer = window.setTimeout(() => {
      setIos(isIos);
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        setState("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        setState("blocked");
        return;
      }
      void navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => registration.pushManager.getSubscription())
        .then((subscription) => setState(subscription ? "enabled" : "disabled"))
        .catch(() => setState("unsupported"));
    }, 0);
    return () => window.clearTimeout(statusTimer);
  }, []);
  function enable() {
    if (!vapidPublicKey) {
      setMessage("As notificações ainda não estão configuradas.");
      return;
    }
    startTransition(async () => {
      try {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setState(permission === "denied" ? "blocked" : "disabled");
          return;
        }
        const registration = await navigator.serviceWorker.register("/sw.js");
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: base64UrlToBytes(vapidPublicKey),
        });
        const json = subscription.toJSON();
        const result = await savePushSubscription({
          endpoint: subscription.endpoint,
          p256dh: json.keys?.p256dh,
          auth: json.keys?.auth,
          userAgent: navigator.userAgent.slice(0, 300),
        });
        if (!result.ok) {
          setMessage(
            result.formError ?? "Não foi possível ativar as notificações.",
          );
          await subscription.unsubscribe();
          return;
        }
        setState("enabled");
        setMessage("Notificações ativadas.");
      } catch {
        setMessage("Não foi possível ativar as notificações neste navegador.");
      }
    });
  }
  function disable() {
    startTransition(async () => {
      try {
        const registration = await navigator.serviceWorker.getRegistration("/");
        const subscription = await registration?.pushManager.getSubscription();
        if (subscription) {
          const endpoint = subscription.endpoint;
          await subscription.unsubscribe();
          const result = await removePushSubscription(endpoint);
          if (!result.ok) {
            setMessage(
              result.formError ?? "Não foi possível remover a assinatura.",
            );
            return;
          }
        }
        setState("disabled");
        setMessage("Notificações desativadas.");
      } catch {
        setMessage("Não foi possível desativar as notificações.");
      }
    });
  }
  const label = {
    checking: "Verificando notificações...",
    enabled: "Notificações ativadas neste navegador",
    disabled: "Notificações desativadas",
    blocked: "Notificações bloqueadas pelo navegador",
    unsupported: "Notificações não suportadas neste navegador",
  }[state];
  return (
    <section aria-labelledby="push-heading">
      <h2 id="push-heading">Notificações</h2>
      <p>{label}</p>
      {ios && (
        <p>
          No iPhone/iPad, instale o GUSTA na Tela de Início para receber
          notificações.
        </p>
      )}
      {state !== "blocked" && state !== "unsupported" && (
        <button
          disabled={
            pending ||
            state === "checking" ||
            (!vapidPublicKey && state !== "enabled")
          }
          onClick={state === "enabled" ? disable : enable}
          type="button"
        >
          {!vapidPublicKey && state !== "enabled"
            ? "Notificações não configuradas"
            : pending
              ? "Atualizando..."
              : state === "enabled"
                ? "Desativar"
                : "Ativar"}
        </button>
      )}
      <p aria-live="polite">{message}</p>
    </section>
  );
}
