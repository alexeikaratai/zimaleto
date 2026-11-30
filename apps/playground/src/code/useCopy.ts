import { useEffect, useRef, useState } from "react";
import { STATUS_DURATION_MS } from "./constants";
import type { Copier, CopyStatus } from "./types";

/**
 * Copies text to the clipboard and reports how it went for a moment. The clipboard needs a secure page, and a browser
 * may refuse it, so a refusal is a status rather than an error.
 */
export function useCopy(): Copier {
    const [status, setStatus] = useState<CopyStatus>("idle");
    const timerRef = useRef<number | undefined>(undefined);

    useEffect(function clearStatusTimer() {
        return () => window.clearTimeout(timerRef.current);
    }, []);

    async function copy(text: string, kind: "code" | "link"): Promise<void> {
        window.clearTimeout(timerRef.current);

        try {
            await navigator.clipboard.writeText(text);
            setStatus(kind);
        } catch {
            setStatus("failed");
        }

        timerRef.current = window.setTimeout(() => setStatus("idle"), STATUS_DURATION_MS);
    }

    return { status, copy };
}
