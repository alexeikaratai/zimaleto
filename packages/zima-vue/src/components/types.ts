import type { SnowfallProps } from "./Snowfall";

/** A boolean prop: `true` as a bare attribute, and `undefined` when it's left out, so the core's default applies. */
export type FlagProp = {
    type: BooleanConstructor;
    default: undefined;
};

/**
 * How Vue declares each prop at runtime, which tells props from the attributes that fall through to the canvas.
 * Booleans are flags; any other value passes as it is, and the core repairs bad ones.
 */
export type SnowfallPropDeclarations = {
    [Name in keyof SnowfallProps]-?: boolean | undefined extends SnowfallProps[Name] ? FlagProp : null;
};
