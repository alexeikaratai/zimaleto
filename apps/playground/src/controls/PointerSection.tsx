import type { ReactElement } from "react";
import { SliderField, ToggleField } from "../fields";
import { OPTION_BOUNDS } from "../options";
import { PanelSection } from "./PanelSection";
import type { SectionProps } from "./types";

/** What the cursor does to the snow: on or off, and how far it reaches. */
export function PointerSection({ options, onOptionsChange }: SectionProps): ReactElement {
    function handleScatteringChange(isScattering: boolean): void {
        onOptionsChange({ isScattering });
    }

    function handleRadiusChange(scatterRadius: number): void {
        onOptionsChange({ scatterRadius });
    }

    return (
        <PanelSection title="Cursor">
            <ToggleField
                label="Let the cursor stir the snow"
                checked={options.isScattering}
                hint="pointer: scatter() pushes falling flakes aside and knocks the drift loose."
                onChange={handleScatteringChange}
            />
            <SliderField
                label="Reach"
                value={options.scatterRadius}
                {...OPTION_BOUNDS.scatterRadius}
                unit=" px"
                onChange={handleRadiusChange}
            />
        </PanelSection>
    );
}
