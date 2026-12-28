# asabla marketplace

Register this catalogue once in Codex or Claude Code. Install the plugins you want by name. Each plugin lives in its own repository.

| Plugin | What it does | First command |
| --- | --- | --- |
| [Baseline](https://github.com/asabla/baseline) | Establish your project’s design standards, then plan, build and review interfaces. | `$baseline:setup-design` in Codex or `/baseline:setup-design` in Claude Code |

## Install

If you previously registered `asabla/baseline` as your marketplace, [switch the source](#switch-from-the-old-baseline-marketplace) first. Both catalogues use the name `asabla`.

### Codex CLI

```sh
codex plugin marketplace add asabla/marketplace
codex plugin add baseline@asabla
```

### Claude Code

```sh
claude plugin marketplace add asabla/marketplace
claude plugin install baseline@asabla
```

Start a new session in your project and use the first command in the table. To install another plugin later, repeat only the second line with its name. For individual skills, see [Baseline’s standalone instructions](https://github.com/asabla/baseline#individual-skills-and-other-clients).

## Switch from the old Baseline marketplace

Check the registered source with `codex plugin marketplace list` or `claude plugin marketplace list`. Only follow these steps if `asabla` still points to `asabla/baseline`. The commands below assume a user-level installation. They leave the project’s design standard in `docs/ux/project.md` untouched.

For Codex, remove the old registration with these commands.

```sh
codex plugin remove baseline@asabla
codex plugin marketplace remove asabla
```

For Claude Code, use these commands.

```sh
claude plugin uninstall baseline@asabla
claude plugin marketplace remove asabla
```

Skip the first line if the plugin is absent. Follow [Install](#install) for your client. The plugin identifier stays `baseline@asabla`.

## Add a plugin to the catalogue

1. Publish the plugin in an `asabla` GitHub repository. Give `plugin.json` and `.claude-plugin/plugin.json` the same name, version and repository URL.
2. Add an entry to [Codex](.agents/plugins/marketplace.json) and [Claude Code](.claude-plugin/marketplace.json). Use the same name and Git source in both. Use `git-subdir` with a repository-relative path for a package like Baseline. Use `url` without a path for a repository-root plugin. Set `ref` to a branch or release tag. Baseline tracks `main`.
3. Add a row above and run `node scripts/validate.mjs` with Node.js 24 and both CLIs on your path. Validation uses temporary profiles and fetches each plugin from GitHub.

[GitHub Actions](.github/workflows/validate.yml) checks both catalogues on pull requests, pushes to main and weekly. It installs each entry in both clients, validates the Claude manifests and compares installed names, versions and repositories. Review changes in the source repositories before publishing them. A branch reference can deliver updates independently of this catalogue.
