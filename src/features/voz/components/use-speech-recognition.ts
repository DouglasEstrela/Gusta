"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

type SpeechResult = { transcript: string; isFinal?: boolean };
type SpeechResultEvent = {
  results: ArrayLike<ArrayLike<SpeechResult>>;
  resultIndex: number;
};
type SpeechErrorEvent = { error: string };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type Constructor = new () => Recognition;
const subscribe = () => () => {};
function hasSpeechRecognition() {
  if (typeof window === "undefined") return false;
  const speechWindow = window as unknown as {
    SpeechRecognition?: Constructor;
    webkitSpeechRecognition?: Constructor;
  };
  return Boolean(
    speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition,
  );
}

export function useSpeechRecognition(onTranscript: (value: string) => void) {
  const supported = useSyncExternalStore(
    subscribe,
    hasSpeechRecognition,
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState("");
  const [error, setError] = useState("");
  const recognition = useRef<Recognition | null>(null);
  const callback = useRef(onTranscript);
  useEffect(() => {
    callback.current = onTranscript;
  }, [onTranscript]);
  useEffect(
    () => () => {
      recognition.current?.abort();
      recognition.current = null;
    },
    [],
  );

  const start = useCallback(() => {
    if (typeof window === "undefined" || recognition.current) return;
    const speechWindow = window as unknown as {
      SpeechRecognition?: Constructor;
      webkitSpeechRecognition?: Constructor;
    };
    const Speech =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    setError("");
    setPartial("");
    if (!Speech) return;
    const instance = new Speech();
    recognition.current = instance;
    instance.lang = "pt-BR";
    instance.continuous = false;
    instance.interimResults = true;
    instance.maxAlternatives = 1;
    instance.onresult = (event) => {
      let interim = "";
      let final = "";
      for (
        let index = event.resultIndex;
        index < event.results.length;
        index += 1
      ) {
        const result = event.results[index];
        if (!result?.[0]) continue;
        if (result[0].isFinal) final += `${result[0].transcript} `;
        else interim += `${result[0].transcript} `;
      }
      const value = `${final}${interim}`.trim();
      setPartial(value);
      if (value) callback.current(value);
    };
    instance.onerror = (event) => {
      const messages: Record<string, string> = {
        "not-allowed": "Libere o microfone nas configurações do navegador.",
        "no-speech": "Não ouvi nada. Tente de novo.",
        "audio-capture": "Microfone não encontrado.",
        network: "Falha de rede no reconhecimento de voz.",
        aborted: "Reconhecimento interrompido.",
      };
      setError(messages[event.error] ?? "Não foi possível reconhecer a voz.");
    };
    instance.onend = () => {
      recognition.current = null;
      setListening(false);
    };
    try {
      instance.start();
      setListening(true);
    } catch {
      recognition.current = null;
      setListening(false);
      setError("Não foi possível iniciar o microfone.");
    }
  }, []);
  const stop = useCallback((abort = false) => {
    const current = recognition.current;
    if (!current) return;
    try {
      if (abort) current.abort();
      else current.stop();
    } finally {
      recognition.current = null;
      setListening(false);
    }
  }, []);
  return { supported, listening, partial, error, start, stop };
}
