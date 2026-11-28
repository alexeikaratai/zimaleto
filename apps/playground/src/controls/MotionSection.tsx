import type { ReactElement } from "react";
import { RangeField, SliderField } from "../fields";
import { OPTION_BOUNDS } from "../options";
import { PanelSection } from "./PanelSection";
import type { SectionProps } from "./types";

/** How the flakes move: fall speed, wind and gusts, sway and spin. */
export function MotionSection({ options, onOptionsChange }: SectionProps): ReactElement {
    return (
        <PanelSection title="Motion">
            <RangeField
                label="Speed"
                value={options.speed}
                {...OPTION_BOUNDS.speed}
                unit=" px/s"
                onChange={(speed) => onOptionsChange({ speed })}
            />
            <SliderField
                label="Wind"
                value={options.wind}
                {...OPTION_BOUNDS.wind}
                unit=" px/s"
                onChange={(wind) => onOptionsChange({ wind })}
            />
            <SliderField
                label="Gusts"
                value={options.gust}
                {...OPTION_BOUNDS.gust}
                unit=" px/s"
                onChange={(gust) => onOptionsChange({ gust })}
            />
            <RangeField
                label="Sway"
                value={options.sway}
                {...OPTION_BOUNDS.sway}
                unit=" px"
                onChange={(sway) => onOptionsChange({ sway })}
            />
            <RangeField
                label="Rotation"
                value={options.rotation}
                {...OPTION_BOUNDS.rotation}
                unit="°/s"
                onChange={(rotation) => onOptionsChange({ rotation })}
            />
            <p className="field-hint">Dots look the same at any angle; spin shows on the other shapes.</p>
        </PanelSection>
    );
}
