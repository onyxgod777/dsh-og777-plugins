# GitHub plugin publisher

Publishes a local DSH plugin folder to GitHub from the left sidebar. The panel
signs in to a GitHub account with a personal access token, lists the
repositories that token can reach, scans a folder for DSH plugin packages, and
commits one package as a single Git commit.

## Where it appears

After enabling the bundle, **GitHub publisher** appears in the left sidebar's
panel list. It opens a global panel with three steps: repository, plugin folder,
and commit.

## Sign in

GitHub's browser sign-in requires a registered OAuth app, which a local plugin
cannot create for you. The panel therefore uses a personal access token:

- **Classic token**: create one at
  <https://github.com/settings/tokens/new?scopes=repo&description=DSH%20plugin%20publisher>
  with the `repo` scope.
- **Fine-grained token**: create one at
  <https://github.com/settings/personal-access-tokens/new> with **Contents: read
  and write** and **Metadata: read** on the repositories you will publish to.

Paste the token into the panel and choose **Connect GitHub**. The Host validates
it with GitHub and stores it in the profile credential store, under
`github-plugin-publisher/account`, not in configuration and not in the page. **Sign
out** removes the stored token.

If `GITHUB_TOKEN` or `GH_TOKEN` is present in the environment that launched DSH,
the panel uses it when no stored token exists; the account row labels that
source and does not offer sign-out, because the plugin cannot remove an
environment variable.

## Publish a plugin

1. Pick a repository the token can push to. **New repository** creates a private
   repository with an initial README. The panel shows the default branch and
   whether the token has push access.
2. Enter a folder or use the scanned default. **Scan** lists immediate
   subfolders that are DSH plugin packages. Select one; the panel reads it and
   shows its file count and size.
3. Keep or edit the branch, the folder inside the repository, and the commit
   message. **Commit to GitHub** creates the blobs, tree, commit, and branch ref
   through the GitHub Git Data API.

The commit adds or replaces exactly the files in the package. A new branch name
starts at the repository's default branch, or becomes the first branch of an
empty repository. The success card links to the commit.

## What counts as a DSH plugin

The folder must contain a `package.json` with a package name and either:

- `dsh.bundle.patch` naming one or more patch files that exist inside the
  package, or
- a `cordis.patch.yml` at the package root.

Folders without either are refused, so the panel cannot publish an arbitrary
directory as a DSH plugin.

## Limits

- Up to 500 files per package.
- Up to 2 MiB per file.
- Up to 16 MiB per commit.
- `.git`, `node_modules`, `.pnpm-store`, `.cache`, `__pycache__`, and symlinks
  are skipped.
- Files are committed byte-for-byte; the panel does not run a build or rewrite
  the manifest.

## Security

- The token is stored by the Host credential store. The page holds it only while
  the sign-in field is filled.
- The page talks to one same-origin route, `/api/github-plugin-publisher`, which
  the Host Connection carrier admits only for the owner peer.
- The page sends only `action`, a folder path, repository, branch, folder
  prefix, and commit message. File contents never cross the page.
- The route only creates commits through the GitHub API; it does not push over
  SSH and does not run a shell.

## Configuration

The bundle accepts optional Host config:

```yaml
- id: github-plugin-publisher
  name: '@local/github-plugin-publisher'
  config:
    defaultRoot: /path/to/plugins
    apiBase: https://github.example.com/api/v3
```

`defaultRoot` is the folder initially scanned. `apiBase` points at a GitHub
Enterprise REST API and must be HTTPS. Both are optional.

## Turning it off

Disabling or removing the bundle removes the sidebar entry, the panel, and the
commit route. The stored token record remains in the credential store until you
sign out or delete it.
