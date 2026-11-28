import type { ReactElement } from "react";
import { ColorPresets, RangeField, ToggleField } from "../fields";
import { OPTION_BOUNDS } from "../options";
import { PanelSection } from "./PanelSection";
import type { SectionProps } from "./types";

/** How the flakes look: size, opacity, colors and depth. */
export function LookSection({ options, onOptionsChange }: SectionProps): ReactElement {
    return (
        <PanelSection title="Look">
            <RangeField
                label="Size"
                value={options.size}
                {...OPTION_BOUNDS.size}
                unit=" px"
                onChange={(size) => onOptionsChange({ size })}
            />
            <RangeField
                label="Opacity"
                value={options.opacity}
                {...OPTION_BOUNDS.opacity}
                onChange={(opacity) => onOptionsChange({ opacity })}
            />
            <ColorPresets
                value={options.color}
                onChange={(color) => onOptionsChange({ color })}
            />
            <ToggleField
                label="Parallax"
                checked={options.parallax}
                hint="Bigger flakes fall faster and look closer."
                onChange={(parallax) => onOptionsChange({ parallax })}
            />
        </PanelSection>
    );
}
