import { type ReactElement, useRef, useState } from "react";
import { CodeView } from "./code";
import { Controls } from "./controls";
import type { PlaygroundOptions, TargetMode } from "./options";
import { DEFAULT_STATE, type SharedState } from "./share";
import { SnowStage } from "./stage";

export type AppProps = {
    /** The state to start from: a shared link's, or the defaults. */
    initialState?: SharedState;
};

export function App({ initialState = DEFAULT_STATE }: AppProps): ReactElement {
    const [options, setOptions] = useState<PlaygroundOptions>(initialState.options);
    const [mode, setMode] = useState<TargetMode>(initialState.mode);
    const [isPaused, setIsPaused] = useState(false);
    const [restartCount, setRestartCount] = useState(0);
    // The snow's canvas, whichever target draws it, so the Performance section can report its size.
    const canvasRef = useRef<HTMLCanvasElement>(null);

    function handleOptionsChange(changes: Partial<PlaygroundOptions>): void {
        setOptions((current) => ({ ...current, ...changes }));
    }

    function handleRestart(): void {
        setRestartCount((count) => count + 1);
    }

    return (
        <div className="layout">
            <Controls
                options={options}
                mode={mode}
                isPaused={isPaused}
                canvasRef={canvasRef}
                onOptionsChange={handleOptionsChange}
                onModeChange={setMode}
                onPausedChange={setIsPaused}
                onRestart={handleRestart}
            />
            <main className="stage">
                <SnowStage
                    key={restartCount}
                    mode={mode}
                    options={options}
                    isPaused={isPaused}
                    canvasRef={canvasRef}
                />
                <CodeView
                    options={options}
                    mode={mode}
                />
            </main>
        </div>
    );
}
