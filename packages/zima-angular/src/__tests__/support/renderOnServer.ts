// Vitest doesn't link Angular's own partially compiled packages, so they need the JIT compiler.
import "@angular/compiler";
import type { Type } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";

/** Renders a standalone component as a page on the server and returns the HTML of the element `tag`. */
export async function renderOnServer(component: Type<unknown>, root: string, tag: string): Promise<string> {
    const html = await renderApplication(
        (context) => bootstrapApplication(component, { providers: [provideServerRendering()] }, context),
        {
            document: `<!doctype html><html><head></head><body><${root}></${root}></body></html>`,
            url: "http://localhost/",
            allowedHosts: ["localhost"],
        },
    );

    return html.match(new RegExp(`<${tag}[ >].*?</${tag}>`))?.[0] ?? html;
}
