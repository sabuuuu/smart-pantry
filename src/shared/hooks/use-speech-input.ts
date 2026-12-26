import { useCallback, useEffect, useRef, useState } from "react";

type SpeechRecognitionEventLike = {
	results: ArrayLike<{
		0?: { transcript?: string };
	}>;
};

type SpeechRecognitionLike = {
	lang: string;
	interimResults: boolean;
	maxAlternatives: number;
	onresult: ((event: SpeechRecognitionEventLike) => void) | null;
	onerror: (() => void) | null;
	onend: (() => void) | null;
	start: () => void;
	stop: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechRecognitionCtor | null {
	if (typeof window === "undefined") return null;
	const win = window as unknown as {
		SpeechRecognition?: SpeechRecognitionCtor;
		webkitSpeechRecognition?: SpeechRecognitionCtor;
	};
	return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

/**
 * Progressive-enhancement voice dictation via Web Speech API.
 * Gracefully reports `supported: false` in browsers without support.
 */
export function useSpeechInput(
	locale: "en" | "fr",
	onTranscript: (text: string) => void,
) {
	const [supported, setSupported] = useState(false);
	const [listening, setListening] = useState(false);
	const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

	useEffect(() => {
		setSupported(Boolean(getSpeechCtor()));
		return () => {
			recognitionRef.current?.stop();
		};
	}, []);

	const stop = useCallback(() => {
		recognitionRef.current?.stop();
		setListening(false);
	}, []);

	const start = useCallback(() => {
		const Ctor = getSpeechCtor();
		if (!Ctor) return;

		recognitionRef.current?.stop();
		const recognition = new Ctor();
		recognition.lang = locale === "fr" ? "fr-FR" : "en-US";
		recognition.interimResults = false;
		recognition.maxAlternatives = 1;

		recognition.onresult = (event) => {
			const parts: string[] = [];
			for (let i = 0; i < event.results.length; i += 1) {
				const transcript = event.results[i]?.[0]?.transcript?.trim();
				if (transcript) parts.push(transcript);
			}
			const combined = parts.join(" ").trim();
			if (combined) onTranscript(combined);
		};
		recognition.onerror = () => setListening(false);
		recognition.onend = () => setListening(false);

		recognitionRef.current = recognition;
		setListening(true);
		recognition.start();
	}, [locale, onTranscript]);

	return { supported, listening, start, stop };
}
