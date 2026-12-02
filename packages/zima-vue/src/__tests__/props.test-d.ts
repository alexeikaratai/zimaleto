import { describe, expectTypeOf, test } from "vitest";
import type { Ref, ShallowRef } from "vue";
import type { Snowfall, SnowfallOptions, SnowfallProps, useSnowfall } from "../index";

type PublicProps = InstanceType<typeof Snowfall>["$props"];

describe("SnowfallProps", () => {
    test("accepts core options, fullscreen and paused", () => {
        expectTypeOf({ count: 10, wind: 5, fullscreen: true, paused: false }).toExtend<SnowfallProps>();
    });

    test("are the props templates check against", () => {
        expectTypeOf<{ count: number; color: string[]; fullscreen: boolean }>().toExtend<PublicProps>();
    });

    test("reject an option of the wrong type", () => {
        expectTypeOf<{ count: string }>().not.toExtend<PublicProps>();
    });

    test("accept a list of colors", () => {
        expectTypeOf<SnowfallProps["color"]>().toEqualTypeOf<string | readonly string[] | undefined>();
    });
});

describe("useSnowfall", () => {
    test("accepts a template ref, a getter or an element as the target", () => {
        expectTypeOf<Readonly<ShallowRef<HTMLCanvasElement | null>>>().toExtend<Parameters<typeof useSnowfall>[0]>();
        expectTypeOf<() => HTMLDivElement | undefined>().toExtend<Parameters<typeof useSnowfall>[0]>();
        expectTypeOf<HTMLElement>().toExtend<Parameters<typeof useSnowfall>[0]>();
    });

    test("accepts options as an object, a ref or a getter", () => {
        expectTypeOf<SnowfallOptions>().toExtend<Parameters<typeof useSnowfall>[1]>();
        expectTypeOf<Ref<SnowfallOptions>>().toExtend<Parameters<typeof useSnowfall>[1]>();
        expectTypeOf<() => SnowfallOptions>().toExtend<Parameters<typeof useSnowfall>[1]>();
    });

    test("adds paused to the core options", () => {
        expectTypeOf<SnowfallOptions["paused"]>().toEqualTypeOf<boolean | undefined>();
    });
});
