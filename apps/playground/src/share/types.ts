import type { ZodMiniType } from "zod/mini";
import type { PlaygroundOptions, TargetMode } from "../options";

/** What a share link carries: where the snow falls, and every option. */
export type SharedState = {
    mode: TargetMode;
    options: PlaygroundOptions;
};

/** A schema for every option, which a value from a link has to pass before the playground takes it. */
export type OptionSchemas = {
    [Key in keyof PlaygroundOptions]: ZodMiniType<PlaygroundOptions[Key]>;
};
