"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { executeVoiceCommand, previewVoiceCommand } from "../actions";
import { voiceCommands } from "../commands";
import { useSpeechRecognition } from "./use-speech-recognition";

type Preview = {
  kind: string;
  summary: string;
  options: Array<{ id: string; label: string }>;
  needs: "hora" | "escolha" | null;
  navigateTo?: string;
};
export function VoiceAssistant() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [choice, setChoice] = useState("");
  const [time, setTime] = useState("");
  const [result, setResult] = useState("");
  const [state, setState] = useState("Pronto");
  const [pending, startTransition] = useTransition();
  const speech = useSpeechRecognition(setText);
  const open = useCallback(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    setState("Pronto");
  }, []);
  const close = useCallback(() => {
    speech.stop(true);
    dialog.current?.close();
  }, [speech]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== "v" ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      )
        return;
      event.preventDefault();
      open();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);
  function interpret(value = text) {
    const trimmed = value.trim();
    if (!trimmed) {
      setState("Digite um comando.");
      return;
    }
    setState("Processando...");
    setResult("");
    setPreview(null);
    setTime("");
    startTransition(async () => {
      const data = (await previewVoiceCommand(trimmed)) as Preview;
      if (data.navigateTo) {
        setResult(data.summary.replace(/\?$/, "."));
        setState("Comando executado.");
        router.push(data.navigateTo);
        return;
      }
      if (data.kind === "unknown" || data.kind === "error") {
        setResult(data.summary);
        setState("Comando não interpretado.");
        return;
      }
      setPreview(data);
      setChoice(data.options[0]?.id ?? "");
      setState("Aguardando confirmação");
    });
  }
  function confirm() {
    if (!preview) return;
    setState("Processando...");
    startTransition(async () => {
      const value = await executeVoiceCommand(
        text,
        choice || undefined,
        time ? { hora: time } : undefined,
      );
      setPreview(null);
      setResult(value.message);
      setState(value.ok ? "Concluído" : "Não concluído");
      if (value.ok) {
        router.refresh();
        if ("navigateTo" in value && value.navigateTo)
          router.push(value.navigateTo);
      }
    });
  }
  return (
    <>
      <div className="voice-assistant-launcher">
        <button
          ref={trigger}
          type="button"
          className="voice-assistant-trigger"
          aria-label="Abrir assistente de voz"
          aria-haspopup="dialog"
          onClick={open}
        >
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 3v2.341" />
            <path d="M12 17v4" />
            <path d="M14 5v.341" />
            <path d="M18 5v13" />
            <path d="M2 10v3" />
            <path d="M22 10v3" />
            <path d="M6 6v11" />
            <path d="M9 21h6" />
            <rect width="4" height="8" x="10" y="9" rx="2" />
          </svg>
        </button>
        <span className="voice-assistant-label">Assistente de voz</span>
      </div>
      <dialog
        ref={dialog}
        className="voice-dialog"
        aria-labelledby="voice-title"
        onClose={() => {
          speech.stop(true);
          trigger.current?.focus();
        }}
      >
        <div className="voice-dialog-content">
          <div className="voice-dialog-heading">
            <h2 id="voice-title">Assistente de voz</h2>
            <button
              type="button"
              onClick={close}
              aria-label="Fechar assistente"
            >
              Fechar
            </button>
          </div>
          <p aria-live="polite" role="status">
            {speech.listening
              ? "Ouvindo..."
              : pending
                ? "Processando..."
                : state}
          </p>
          {speech.supported ? (
            <button
              type="button"
              onClick={() =>
                speech.listening ? speech.stop() : speech.start()
              }
            >
              {speech.listening ? "Parar" : "Falar"}
            </button>
          ) : (
            <p>Seu navegador não suporta voz. Digite o comando abaixo.</p>
          )}
          {speech.partial && <p>{speech.partial}</p>}
          {speech.error && <p role="alert">{speech.error}</p>}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              interpret();
            }}
          >
            <label htmlFor="voice-command">Comando</label>
            <textarea
              id="voice-command"
              value={text}
              maxLength={300}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  interpret();
                }
              }}
              onChange={(event) => setText(event.target.value)}
            />
            <button type="submit" disabled={pending}>
              Interpretar
            </button>
          </form>
          {preview && (
            <section
              className="voice-confirmation"
              aria-labelledby="voice-confirm-title"
            >
              <h3 id="voice-confirm-title">Confirmação</h3>
              <p>{preview.summary}</p>
              {preview.options.length > 0 && (
                <fieldset>
                  <legend>Escolha uma opção</legend>
                  {preview.options.map((option) => (
                    <label key={option.id}>
                      <input
                        type="radio"
                        name="voice-option"
                        value={option.id}
                        checked={choice === option.id}
                        onChange={() => setChoice(option.id)}
                      />
                      {option.label}
                    </label>
                  ))}
                </fieldset>
              )}
              {preview.needs === "hora" && (
                <label>
                  Hora{" "}
                  <input
                    type="time"
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                  />
                </label>
              )}
              <button
                type="button"
                disabled={
                  pending ||
                  (preview.needs === "escolha" && !choice) ||
                  (preview.needs === "hora" && !time)
                }
                onClick={confirm}
              >
                Confirmar
              </button>{" "}
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  setPreview(null);
                  setTime("");
                  setState("Pronto");
                }}
              >
                Cancelar
              </button>
            </section>
          )}
          {result && (
            <section aria-live="polite" role="status">
              <p>{result}</p>
              <button
                type="button"
                onClick={() => {
                  setText("");
                  setPreview(null);
                  setResult("");
                  setTime("");
                  setState("Pronto");
                }}
              >
                Novo comando
              </button>
            </section>
          )}
          <details>
            <summary>Exemplos de comandos</summary>
            {voiceCommands.map((command) => (
              <section key={command.id}>
                <h3>{command.description}</h3>
                <ul>
                  {command.examples.map((example) => (
                    <li key={example}>{example}</li>
                  ))}
                </ul>
              </section>
            ))}
          </details>
          <p className="voice-privacy">
            O reconhecimento de voz é feito pelo seu navegador e pode enviar o
            áudio ao fornecedor dele (Google, no Chrome; Apple, no Safari). O
            GUSTA não grava áudio nem guarda o que você disse.
          </p>
        </div>
      </dialog>
    </>
  );
}
