import type { InputSignal, InputSignalWithTransform } from "@angular/core";
import type { SnowOptions } from "@zimaleto/zima";
import type { SnowfallOptions } from "../options";

/** An input that passes a core option as it is; the core repairs bad values. */
export type OptionInput<Name extends keyof SnowOptions> = InputSignal<SnowOptions[Name]>;

/** A boolean input: `true` as a bare attribute, and `undefined` when it's left out, so the core's default applies. */
export type FlagInput = InputSignalWithTransform<boolean | undefined, unknown>;

/** Every option, so the component fails to build when the core gains an option that has no input. */
export type EveryOption = { [Name in keyof SnowfallOptions]-?: SnowfallOptions[Name] };
