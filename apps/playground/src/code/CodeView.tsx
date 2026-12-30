import { type ReactElement, useState } from "react";
import type { PlaygroundOptions, TargetMode } from "../options";
import { toShareHash } from "../share";
import { FLAVOR_LABELS, FLAVORS, STATUS_TEXT } from "./constants";
import { toSnippet } from "./snippet";
import type { CodeFlavor } from "./types";
import { useCopy } from "./useCopy";

export type CodeViewProps = {
    options: PlaygroundOptions;
    mode: TargetMode;
};

/**
 * The code for the snow on show, in React, Vue, Angular or plain JavaScript, and buttons that copy it or a link to this
 * setup.
 */
export function CodeView({ options, mode }: CodeViewProps): ReactElement {
    const [flavor, setFlavor] = useState<CodeFlavor>("react");
    const { status, copy } = useCopy();
    const snippet = toSnippet(options, mode, flavor);

    function handleCopyCode(): void {
        void copy(snippet, "code");
    }

    function handleCopyLink(): void {
        const { origin, pathname } = window.location;
        void copy(`${origin}${pathname}${toShareHash({ mode, options })}`, "link");
    }

    return (
        <section
            className="code-view"
            aria-label="Code"
        >
            <div className="code-toolbar">
                <fieldset
                    className="code-flavors"
                    aria-label="Code for"
                >
                    {FLAVORS.map((name) => (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={name === flavor}
                            onClick={() => setFlavor(name)}
                        >
                            {FLAVOR_LABELS[name]}
                        </button>
                    ))}
                </fieldset>
                <div className="code-actions">
                    <button
                        type="button"
                        onClick={handleCopyCode}
                    >
                        Copy code
                    </button>
                    <button
                        type="button"
                        onClick={handleCopyLink}
                    >
                        Copy link
                    </button>
                </div>
            </div>
            <pre className="code-block">
                <code>{snippet}</code>
            </pre>
            <p
                className="field-hint code-status"
                role="status"
            >
                {STATUS_TEXT[status]}
            </p>
        </section>
    );
}
