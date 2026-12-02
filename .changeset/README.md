# Changesets

Every user-facing change to a published package needs a changeset: run `pnpm changeset`, pick the bump, and describe the change for the changelog. The playground and the examples are private and need none.

The `@zimaleto/zima*` packages share one version (fixed mode). On `main`, CI turns pending changesets into the "Version Packages" pull request; merging it stages the release on npm, where it waits for the maintainer's approval. The details are in [PLAN.md](../PLAN.md) §7, and the tool's docs at [changesets.dev](https://changesets.dev).
