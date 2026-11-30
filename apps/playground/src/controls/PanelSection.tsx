import type { ReactElement, ReactNode } from "react";

export type PanelSectionProps = {
    title: string;
    /** Whether the section starts open. The reader can fold it either way afterwards. */
    isInitiallyOpen?: boolean;
    children: ReactNode;
};

/** A titled group of controls in the side panel, which folds away under its title. */
export function PanelSection({ title, isInitiallyOpen = true, children }: PanelSectionProps): ReactElement {
    return (
        <details
            className="panel-section"
            open={isInitiallyOpen}
        >
            <summary>
                <h2>{title}</h2>
            </summary>
            <div className="panel-section-body">{children}</div>
        </details>
    );
}
