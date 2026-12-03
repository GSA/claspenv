# claspenv

`claspenv` is a command-line utility for managing Google Apps Script environments through [clasp](https://github.com/google/CLASP). It is still in early development, and using it incorrectly on an existing project could lead to data loss. Please back up your projects before installing `claspenv`.

- [Installation](#installation)
- [Environments](#environments)
- [Initializing `claspenv`](#initializing-claspenv)
- [Configuring a Local Project](#configuring-a-local-project)
- [Usage](#usage)
  - [Pulling](#pulling)
  - [Pushing](#pushing)
  - [Deploying](#deploying)
    - [Deployment Details](#deployment-details)
    - [Deployment Version Limits](#deployment-version-limits)
  - [Opening Active Deployments](#opening-active-deployments)
- [Feedback and Questions](#feedback-and-questions)

## Installation

In an existing repository for [a fully configured `clasp` project](https://github.com/google/CLASP#project-settings-file-claspjson), add `@google/clasp` and `claspenv` as development dependencies:

```sh
npm install --save-dev @google/clasp@3 claspenv
```

If you haven't already done so, allow `clasp` to manage your Apps Script projects:

```sh
npx clasp login
```

You will be guided through authenticating with Google Drive to allow `clasp` to push and pull code.

## Environments

`claspenv` supports a `dev`, `stage`, and `prod` environment, as well as a separate `local` environment that is specific to each developer. Each environment is an isolated copy of an existing Apps Script project, with a separate script ID.

Before configuring `claspenv`, create two copies of the project whose script ID is stored in `.clasp.json`. The original project will be your `dev` environment, and the two copies will be `stage` and `prod`. Once you've created your three projects, collect the script ID of each project.

The rest of this documentation uses `<environment>` as a placeholder for any command that requires a named environment. When running the actual command, replace `<environment>` with either `dev`, `local`, `prod`, or `stage`.

## Initializing `claspenv`

In your existing `clasp` project, run the following command:

```sh
npx claspenv init
```

This will prompt you for the script IDs of the `dev`, `stage`, and `prod` projects. Once you provide them, you'll have a `.claspenv.config.json` file with these IDs that you can commit. To allow each developer on the project to manage a local environment, add `.claspenv.config.local.json` to the `.gitignore` and commit that as well.

## Configuring a Local Project

The projects described in `.claspenv.config.json` are shared by all developers on the project. `claspenv` also supports a `local` environment used for your personal copy of the project. To use this, first copy the `dev` version of the Apps Script project to your own Google Drive. Get its script ID, then run the following command:

```sh
npx claspenv init-local --script-id <id>
```

This will create a `.claspenv.config.local.json` with the ID of your local project. If this file is not yet in `.gitignore`, add it now.

## Usage

In your `clasp` project, you can interact with the `claspenv` CLI by running `npx claspenv`. For a full list of all commands and options, run `npx claspenv explore`.

### Pulling

To pull changes from an environment's project into your local repo, run the following command:

```sh
npx claspenv pull <environment>
```

This will overwrite any local changes to the project's code.

### Pushing

To push local changes to an environment's project, run the following command:

```sh
npx claspenv push <environment>
```

As with `clasp push`, this will update the project's code but preserve existing deployments.

### Deploying

To deploy the most recently pushed code to an environment's project, run the following command:

```sh
npx claspenv deploy <environment>
```

To push your local changes and then deploy, use the `--push-before` flag:

```sh
npx claspenv deploy <environment> --push-before
```

A project's active deployment can also be opened after deployment with the `--open-after` flag:

```sh
npx claspenv deploy <environment> --open-after
```

These can be combined to push, deploy, and open the updated application in a single command:

```sh
npx claspenv deploy <environment> --push-before --open-after
```

#### Deployment Details

To keep user-facing URLs stable, `claspenv` uses a fixed deployment named `claspenv-active`, which will be created the first time you run `claspenv deploy <environment>`. All subsequent deployments will update that existing deployment.

When you run `claspenv deploy <environment>`, the most recently pushed code is deployed, rather than your local code. To deploy your most recent local changes, run `claspenv push <environment>` first, or run `claspenv deploy <environment> --push-before`.

#### Deployment Version Limits

Google Apps Script enforces a hard limit of 200 versions per project. Each deployment (including redeployments) creates a new version, so you will eventually reach this limit regardless of your deployment strategy. There is no way around this limit.

When you approach or reach the 200 version limit, you must manually delete old versions to free up space. To do this:

1. Open your Apps Script project in the browser.
2. Click **Project History** (the history icon).
3. Click **Bulk delete versions**.
4. Select the versions you want to delete and confirm.

For more information, see [Google's documentation on bulk deletion](https://developers.google.com/apps-script/guides/versions#bulk-delete).

### Opening Active Deployments

To open an active deployment for an enviroment in your default browser, run:

```sh
npx claspenv open <environment>
```

## Feedback and Questions

Email [anthony.peluso@gsa.gov](mailto:anthony.peluso@gsa.gov)
