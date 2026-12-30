import { INITIAL_OPTIONS, type PlaygroundOptions, SHAPE_NAMES, type ShapeName } from "../options";
import { LOOK_OPTIONS, RENDERING_OPTIONS, SHAPE_CODE } from "./constants";
import type { OptionCode, PlainOption } from "./types";

/** A value as code: strings in double quotes, lists in brackets, numbers and booleans as they are. */
export function formatValue(value: unknown): string {
    if (typeof value === "string") {
        return JSON.stringify(value);
    }

    return Array.isArray(value) ? `[${value.map(formatValue).join(", ")}]` : String(value);
}

function plainCode(options: PlaygroundOptions, name: PlainOption): OptionCode[] {
    const value = formatValue(options[name]);
    const isDefault = options[name] === undefined || value === formatValue(INITIAL_OPTIONS[name]);

    return isDefault ? [] : [{ name, value, imports: [] }];
}

function amountCode(options: PlaygroundOptions): OptionCode[] {
    return options.density === undefined
        ? plainCode(options, "count")
        : [{ name: "density", value: formatValue(options.density), imports: [] }];
}

function colorCode({ color }: PlaygroundOptions): OptionCode[] {
    const value = formatValue(color.length === 1 ? color[0] : color);
    const isDefault = formatValue(color) === formatValue(INITIAL_OPTIONS.color);

    return isDefault ? [] : [{ name: "color", value, imports: [] }];
}

/** One shape in the `shapes` list. Alone, a shape needs no weight; in a list, a weight of 1 goes without saying. */
function shapeCode(name: ShapeName, weight: number, crystalCount: number, isAlone: boolean): OptionCode {
    if (name === "crystals") {
        const generated = `crystals(${crystalCount})`;
        // The generated crystals share their weight, as they do in the playground.
        const shared =
            weight === crystalCount
                ? generated
                : `${generated}.map((shape) => ({ shape, weight: ${weight} / ${crystalCount} }))`;

        return { name, value: isAlone ? generated : `...${shared}`, imports: ["crystals"] };
    }

    const [code, exportName] = SHAPE_CODE[name];
    const isPlain = isAlone || weight === 1;

    return { name, value: isPlain ? code : `{ shape: ${code}, weight: ${weight} }`, imports: [exportName] };
}

function shapesCode({ shapeWeights, crystalCount }: PlaygroundOptions): OptionCode[] {
    const names = SHAPE_NAMES.filter((name) => shapeWeights[name] > 0);
    // No shapes, or dots alone, is the default: the snow falls as dots.
    const isDefault = names.length === 0 || (names.length === 1 && names[0] === "dot");

    if (isDefault) {
        return [];
    }

    const shapes = names.map((name) => shapeCode(name, shapeWeights[name], crystalCount, names.length === 1));
    const list = shapes.map((shape) => shape.value).join(", ");
    const value = shapes.length === 1 ? list : `[${list}]`;

    return [{ name: "shapes", value, imports: shapes.flatMap((shape) => shape.imports) }];
}

function groundCode({ isDrifting, driftDepth, driftMelt }: PlaygroundOptions): OptionCode[] {
    if (!isDrifting) {
        return [];
    }

    const settings = [
        ...(driftDepth === INITIAL_OPTIONS.driftDepth ? [] : [`depth: ${driftDepth}`]),
        ...(driftMelt === INITIAL_OPTIONS.driftMelt ? [] : [`melt: ${driftMelt}`]),
    ];
    const value = settings.length === 0 ? "drift()" : `drift({ ${settings.join(", ")} })`;

    return [{ name: "ground", value, imports: ["drift"] }];
}

function pointerCode({ isScattering, scatterRadius }: PlaygroundOptions): OptionCode[] {
    if (!isScattering) {
        return [];
    }

    const isDefault = scatterRadius === INITIAL_OPTIONS.scatterRadius;
    const value = isDefault ? "scatter()" : `scatter({ radius: ${scatterRadius} })`;

    return [{ name: "pointer", value, imports: ["scatter"] }];
}

/**
 * The options that differ from the core's defaults, as code, in a fixed order: the amount, the look and motion, the
 * colors, the shapes, the ground, the pointer, then drawing and pausing. The playground's own fields become `shapes`,
 * `ground` and `pointer`.
 */
export function toOptionCodes(options: PlaygroundOptions): OptionCode[] {
    return [
        ...amountCode(options),
        ...LOOK_OPTIONS.flatMap((name) => plainCode(options, name)),
        ...colorCode(options),
        ...shapesCode(options),
        ...groundCode(options),
        ...pointerCode(options),
        ...RENDERING_OPTIONS.flatMap((name) => plainCode(options, name)),
    ];
}
