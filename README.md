# claspenv

`claspenv` is a command-line utility that manages environments for Google Apps Script web apps through [clasp](https://github.com/google/CLASP). It is still in early development, and using it incorrectly on an existing project could lead to data loss. Please back up your projects before installing `claspenv`.

- [Installation](#installation)
- [Environments](#environments)
- [Configuring `claspenv`](#configuring-claspenv)
- [Configuring a Local Project](#configuring-a-local-project)
- [Usage](#usage)
  - [Pulling](#pulling)
  - [Pushing](#pushing)
  - [Deploying](#deploying)
    - [Deployment Details](#deployment-details)
    - [Deployment Version Limits](#deployment-version-limits)
  - [Opening Active Deployments](#opening-active-deployments)
- [Development Tasks](#development-tasks)
- [Feedback and Questions](#feedback-and-questions)

## Installation

In an existing repository for [a fully configured `clasp` project](https://github.com/google/CLASP#project-settings-file-claspjson), add `@google/clasp` and `claspenv-cli` as development dependencies:

```sh
npm install --save-dev @google/clasp@3 claspenv-cli
```

While the `clasp` documentation suggests a global installation, saving `claspenv-cli` and `@google/clasp` as project dependencies allows every member of your team to use identical versions of these tools.

If you haven't already done so, allow `clasp` to manage your Apps Script projects:

```sh
npx clasp login
```

You will be guided through authenticating with Google Drive to allow `clasp` to push and pull code.

## Environments

`claspenv` supports a `dev`, `stage`, and `prod` environment, as well as a separate `local` environment that is specific to each developer. Each environment is an isolated copy of an existing Apps Script project, with a separate script ID.

Before configuring `claspenv`, create two copies of the project whose script ID is stored in `.clasp.json`. The original project will be your `dev` environment, and the two copies will be `stage` and `prod`. Once you've created your three projects, get the script ID of each one from the IDs section of the Project Settings page.

## Configuring `claspenv`

In your existing `clasp` project, run the following command:

```sh
npx claspenv init
```

This will prompt you for the script IDs you gathered in the previous section. After providing these IDs, you'll have a `.claspenv.config.json` file with configuration for the `dev`, `stage`, and `prod` environments. If you need to change the script ID for an environment, you can directly edit its `script_id` field in the config file.

To allow each developer on the project to manage their own local environment, add `.claspenv.config.local.json` to the `.gitignore` and commit that as well.

## Configuring a Local Project

The projects described in `.claspenv.config.json` are shared by all developers on the project. `claspenv` also supports a `local` environment used for your personal copy of the project. To run a local environment, first copy the `dev` version of the Apps Script project to your own Google Drive. Next, run the following command, replacing `<id>` with the script ID for your copy of the `dev` project:

```sh
npx claspenv init-local --script-id "<id>"
```

This will create a `.claspenv.config.local.json` with the ID of your local project. If this file is not yet in `.gitignore`, add it now.

If you need to change the ID of your local script, you can run the `init-local` command again with a new script ID.

## Usage

In your `clasp` project, you can interact with the `claspenv` CLI by running `npx claspenv`. For a full list of all commands and options, run `npx claspenv explore`.

The rest of this documentation uses `<environment>` as a placeholder for a named environment used by a command. When running the actual command, replace `<environment>` with `dev`, `local`, `prod`, or `stage`. The `dev`, `prod`, and `stage` environments read their script IDs from the shared `.claspenv.config.json`, while the `local` environment uses the script ID for your local project stored in the untracked `.claspenv.config.local.json` file.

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

As with `clasp push`, this will update the project's code but preserve existing deployments. If you are pushing to any environment besides `local`, you will be prompted for confirmation.

### Deploying

To deploy the most recently pushed code to an environment's project, run the following command:

```sh
npx claspenv deploy <environment>
```

If you are deploying to any environment besides `local`, you will be prompted for confirmation.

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

To keep user-facing URLs stable, `claspenv` uses a fixed deployment named `claspenv-active`, which will be created the first time you run `claspenv deploy <environment>`. All subsequent deployments will update the `claspenv-active` deployment.

When you run `claspenv deploy <environment>`, the most recently pushed code is deployed, rather than your local code. To deploy your most recent local changes, run `claspenv deploy <environment> --push-before`.

#### Deployment Version Limits

Google Apps Script enforces a hard limit of 200 versions per project. Every `claspenv deploy <environment>` command creates a new version, so you will eventually reach this limit regardless of your deployment strategy. There is no way around this restriction.

When you approach or reach 200 versions, you must manually delete old versions to free up space. To do this:

1. Open your Apps Script project in the browser.
2. Click **Project History**.
3. Click the delete icon in the lower right.
4. Select the versions you want to delete and confirm.

For more information, see [Google's documentation on bulk deletion](https://developers.google.com/apps-script/guides/versions#bulk-delete).

### Opening Active Deployments

To open an active deployment for an environment in your default browser, run:

```sh
npx claspenv open <environment>
```

## Development Tasks

When working on the `claspenv` project itself, you can use the following package scripts during development:

- `build`: Build the code for the `claspenv-cli` package that will be distributed via npm
- `check:clasp-versions`: Verify integration with all supported `clasp` versions
  - Before running this, create an empty Apps Script project in your account and record its script ID. Next, set the `CLASPENV_TEST_SCRIPT_ID` environment variable to that script ID and run `check:clasp-versions`.
- `check:types`: Check types
- `check:version`: Ensure that version metadata is consistent
- `format`: Format the codebase
- `lint`: Run the linter
- `test`: Run tests
- `test:clasp`: Test integration between `clasp` and the `claspenv-cli` package
- `test:coverage`: Verify that test coverage remains at 100%

## Feedback and Questions

Email [anthony.peluso@gsa.gov](mailto:anthony.peluso@gsa.gov).
