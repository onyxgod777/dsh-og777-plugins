/**
 * Browser half of the GitHub plugin publisher bundle.
 *
 * A left-sidebar entry opens a global publisher panel. The page signs in with
 * a GitHub token kept by the Host credential store, lists the repositories the
 * token can reach, scans a local folder for DSH plugin packages, and asks the
 * Host to commit one package as a single Git commit. The page never reads
 * files and never sees the token after sign-in.
 */
window.__ModuleLoader__.load({
  id: '@local/github-plugin-publisher',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useMemo, useRef, useState } = React

    const NS = 'github-plugin-publisher'
    const PANEL_ID = 'github-plugin-publisher'
    const API = '/api/github-plugin-publisher'
    const CLASSIC_TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=repo&description=DSH%20plugin%20publisher'
    const FINE_TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new'

    const EN = {
      panel: 'GitHub publisher',
      title: 'Publish a DSH plugin to GitHub',
      kicker: 'Owner-only commit bridge',
      intro: 'Sign in with a GitHub token, choose a repository, and commit one local DSH plugin folder as a single commit.',
      checking: 'Checking GitHub connection…',
      connected: 'Connected',
      disconnected: 'Not connected',
      signInTitle: 'Connect your GitHub account',
      signInBody: 'GitHub browser sign-in needs a registered OAuth app. This panel uses a personal access token instead, kept by the Host credential store on this machine.',
      tokenLabel: 'GitHub token',
      tokenPlaceholder: 'ghp_… or github_pat_…',
      tokenHelp: 'A classic token needs the repo scope. A fine-grained token needs Contents: read and write plus Metadata: read on the repositories you will publish to.',
      createClassic: 'Create a classic token',
      createFine: 'Create a fine-grained token',
      connect: 'Connect GitHub',
      connecting: 'Connecting…',
      connectedAs: 'Connected as @{login}',
      signOut: 'Sign out',
      useToken: 'Use a token instead',
      tokenRejected: 'The saved token was rejected by GitHub. Connect again.',
      envToken: 'Using GITHUB_TOKEN from the Host environment.',
      stepRepo: 'Repository',
      repoSearch: 'Search repositories',
      repoEmpty: 'No repositories match this search.',
      repoNone: 'No repositories are available to this token. If you expected some, the token may lack the repo scope or access to those repositories. Create one to start.',
      repoRefresh: 'Refresh repositories',
      repoNew: 'New repository',
      repoPrivate: 'Private',
      repoPublic: 'Public',
      repoNoPush: 'No push access',
      repoArchived: 'Archived',
      repoDefaultBranch: 'Default branch: {branch}',
      createRepoTitle: 'Create a repository',
      createRepoName: 'Repository name',
      createRepoDesc: 'Description (optional)',
      createRepoPrivate: 'Private repository',
      create: 'Create repository',
      creating: 'Creating…',
      cancel: 'Cancel',
      repoCreated: 'Created {repo}.',
      stepPlugin: 'Plugin folder',
      pluginRoot: 'Folder to scan',
      scan: 'Scan',
      scanning: 'Scanning…',
      pluginEmpty: 'No DSH plugin packages found in this folder.',
      pluginPick: 'Choose a package to publish',
      pluginKindClient: 'Client + Host',
      pluginKindBundle: 'Bundle',
      pluginFiles: '{n} files · {size}',
      inspecting: 'Reading the plugin…',
      stepCommit: 'Commit',
      branch: 'Branch',
      branchHint: 'Leave empty for the default branch. A new name creates that branch.',
      folder: 'Folder in repository',
      folderHint: 'Leave empty to put the plugin at the repository root.',
      commitMessage: 'Commit message',
      commitMessageHint: 'Defaults to “Add {name} DSH plugin”.',
      commit: 'Commit to GitHub',
      committing: 'Committing…',
      committingFiles: 'Committing {n} files…',
      committingHint: 'Large packages take longer. Keep this tab open until the commit returns.',
      commitHint: 'The Host reads the folder and creates one commit. Your token never reaches the page.',
      commitDone: 'Committed {n} files to {repo} on {branch}.',
      viewCommit: 'View commit',
      publishAnother: 'Publish another',
      errorTitle: 'The publisher stopped',
      retry: 'Try again',
      securityTitle: 'How this works',
      securityBody: 'The token is stored by the DSH credential store, not in the page. The page sends only a folder path, repository, branch, and message to an owner-only route. The Host reads the files and uploads them through the GitHub API.',
      limitTitle: 'Limits',
      limitBody: 'DSH plugin packages only: package.json with dsh.bundle.patch, or a cordis.patch.yml. Up to 500 files, 2 MiB per file, and 16 MiB per commit. Files are committed as-is; no build runs.',
      footer: 'Commit only plugins you own and have the right to publish.',
      filesPreview: 'Files',
      moreFiles: '+{n} more',
      skippedFolders: '{n} folders were skipped',
      needRepo: 'Choose a repository.',
      needPlugin: 'Choose a plugin package.',
      noPush: 'This token cannot push to the selected repository.',
      archived: 'This repository is archived and cannot accept commits.',
      showToken: 'Show token',
      hideToken: 'Hide token',
      repository: 'Repository',
      plugin: 'Plugin',
      none: 'None',
      folderAtRoot: 'Repository root',
      sourceEnvironment: 'Environment',
      sourceStore: 'Credential store',
    }

    const ZH = {
      panel: 'GitHub 发布',
      title: '把 DSH 插件发布到 GitHub',
      kicker: '仅所有者可用的提交通道',
      intro: '使用 GitHub 令牌登录，选择仓库，把一个本地 DSH 插件文件夹作为一个提交发布。',
      checking: '正在检查 GitHub 连接…',
      connected: '已连接',
      disconnected: '未连接',
      signInTitle: '连接你的 GitHub 账户',
      signInBody: 'GitHub 浏览器登录需要注册 OAuth 应用。此面板改用个人访问令牌，令牌保存在本机的 DSH 凭据存储中。',
      tokenLabel: 'GitHub 令牌',
      tokenPlaceholder: 'ghp_… 或 github_pat_…',
      tokenHelp: '经典令牌需要 repo 权限；细粒度令牌需要对目标仓库的 Contents 读写和 Metadata 读取权限。',
      createClassic: '创建经典令牌',
      createFine: '创建细粒度令牌',
      connect: '连接 GitHub',
      connecting: '正在连接…',
      connectedAs: '已连接为 @{login}',
      signOut: '退出登录',
      useToken: '改用访问令牌',
      tokenRejected: '保存的令牌已被 GitHub 拒绝，请重新连接。',
      envToken: '正在使用 Host 环境中的 GITHUB_TOKEN。',
      stepRepo: '仓库',
      repoSearch: '搜索仓库',
      repoEmpty: '没有匹配的仓库。',
      repoNone: '此令牌没有可用仓库。如果本应有仓库，令牌可能缺少 repo 权限或目标仓库访问权。也可以先创建一个。',
      repoRefresh: '刷新仓库',
      repoNew: '新建仓库',
      repoPrivate: '私有',
      repoPublic: '公开',
      repoNoPush: '无推送权限',
      repoArchived: '已归档',
      repoDefaultBranch: '默认分支：{branch}',
      createRepoTitle: '创建仓库',
      createRepoName: '仓库名称',
      createRepoDesc: '描述（可选）',
      createRepoPrivate: '私有仓库',
      create: '创建仓库',
      creating: '正在创建…',
      cancel: '取消',
      repoCreated: '已创建 {repo}。',
      stepPlugin: '插件文件夹',
      pluginRoot: '要扫描的文件夹',
      scan: '扫描',
      scanning: '正在扫描…',
      pluginEmpty: '此文件夹中没有找到 DSH 插件包。',
      pluginPick: '选择要发布的包',
      pluginKindClient: '客户端 + Host',
      pluginKindBundle: 'Bundle',
      pluginFiles: '{n} 个文件 · {size}',
      inspecting: '正在读取插件…',
      stepCommit: '提交',
      branch: '分支',
      branchHint: '留空则使用默认分支；输入新名称会创建该分支。',
      folder: '仓库中的文件夹',
      folderHint: '留空则把插件放在仓库根目录。',
      commitMessage: '提交信息',
      commitMessageHint: '默认为“Add {name} DSH plugin”。',
      commit: '提交到 GitHub',
      committing: '正在提交…',
      committingFiles: '正在提交 {n} 个文件…',
      committingHint: '较大的包需要更久，请保持此标签页打开，直到提交返回。',
      commitHint: 'Host 读取文件夹并创建一个提交，令牌不会进入页面。',
      commitDone: '已把 {n} 个文件提交到 {repo} 的 {branch} 分支。',
      viewCommit: '查看提交',
      publishAnother: '继续发布',
      errorTitle: '发布已停止',
      retry: '重试',
      securityTitle: '工作原理',
      securityBody: '令牌保存在 DSH 凭据存储中，不进入页面。页面只向仅所有者可用的路由发送文件夹路径、仓库、分支和提交信息；Host 读取文件并通过 GitHub API 上传。',
      limitTitle: '限制',
      limitBody: '仅支持 DSH 插件包：package.json 中包含 dsh.bundle.patch，或文件夹中有 cordis.patch.yml。最多 500 个文件、单文件 2 MiB、单次提交 16 MiB。文件按原样提交，不执行构建。',
      footer: '请只提交你拥有且有权发布的插件。',
      filesPreview: '文件',
      moreFiles: '另有 {n} 个',
      skippedFolders: '已跳过 {n} 个文件夹',
      needRepo: '请选择仓库。',
      needPlugin: '请选择插件包。',
      noPush: '此令牌无法推送到所选仓库。',
      archived: '该仓库已归档，无法接受提交。',
      showToken: '显示令牌',
      hideToken: '隐藏令牌',
      repository: '仓库',
      plugin: '插件',
      none: '无',
      folderAtRoot: '仓库根目录',
      sourceEnvironment: '环境变量',
      sourceStore: '凭据存储',
    }

    const CSS = `
.ghp-root{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);--ghp-mono:ui-monospace,"SF Mono","Cascadia Mono","Roboto Mono",Menlo,Consolas,monospace;}
.ghp-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;}
.ghp-page{box-sizing:border-box;max-width:1120px;margin:0 auto;padding:26px clamp(18px,3.2vw,42px) 56px;display:flex;flex-direction:column;gap:18px;}
html[data-platform="darwin"] .ghp-page{padding-top:calc(26px + var(--dsh-frame-top-clearance,0px));}
.ghp-head{display:flex;flex-direction:column;gap:10px;padding-bottom:16px;border-bottom:1px solid var(--dsw-alias-border-l2);}
.ghp-eyebrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-family:var(--ghp-mono);font-size:10px;line-height:14px;letter-spacing:.14em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);}
.ghp-eyebrow svg{color:var(--dsw-alias-label-secondary);}
.ghp-status{display:inline-flex;align-items:center;gap:6px;margin-left:auto;height:24px;padding:0 9px;border:.5px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);font-size:10px;letter-spacing:.08em;color:var(--dsw-alias-label-secondary);white-space:nowrap;}
.ghp-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:none;}
.ghp-status.is-on .ghp-dot{background:var(--dsw-alias-state-success-primary);}
.ghp-status.is-off .ghp-dot{background:var(--dsw-alias-state-warn-primary);}
.ghp-title{margin:0;font-size:clamp(25px,3.2vw,34px);line-height:1.08;font-weight:650;letter-spacing:-.025em;text-wrap:balance;}
.ghp-intro{margin:0;max-width:720px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);text-wrap:pretty;}
.ghp-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;align-items:start;}
.ghp-column{display:flex;flex-direction:column;gap:16px;min-width:0;}
.ghp-card{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-layer-1);padding:16px;display:flex;flex-direction:column;gap:12px;min-width:0;}
.ghp-card-head{display:flex;align-items:center;gap:10px;min-width:0;}
.ghp-step{display:inline-flex;align-items:center;justify-content:center;flex:none;width:22px;height:22px;border-radius:7px;background:var(--dsw-alias-bg-layer-2);border:.5px solid var(--dsw-alias-border-l2);font-family:var(--ghp-mono);font-size:11px;color:var(--dsw-alias-label-secondary);}
.ghp-card-title{margin:0;font-size:14px;line-height:20px;font-weight:600;}
.ghp-head-actions{margin-left:auto;display:flex;align-items:center;gap:6px;flex:none;}
.ghp-hint{margin:0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);}
.ghp-label{display:flex;flex-direction:column;gap:5px;min-width:0;}
.ghp-label-text{font-size:11px;line-height:15px;font-weight:550;color:var(--dsw-alias-label-secondary);}
.ghp-input,.ghp-textarea,.ghp-select{box-sizing:border-box;width:100%;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:18px;padding:7px 9px;min-height:32px;}
.ghp-input::placeholder,.ghp-textarea::placeholder{color:var(--dsw-alias-label-tertiary);}
.ghp-input:focus-visible,.ghp-textarea:focus-visible,.ghp-select:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:1px;border-color:transparent;}
.ghp-textarea{resize:vertical;min-height:60px;}
.ghp-row{display:flex;gap:8px;align-items:flex-end;min-width:0;}
.ghp-row > .ghp-label{flex:1;}
.ghp-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:30px;padding:0 11px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;cursor:pointer;white-space:nowrap;flex:none;text-decoration:none;}
.ghp-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);}
.ghp-btn:disabled{opacity:.5;cursor:not-allowed;}
.ghp-btn-primary{background:var(--dsw-alias-button-primary-fill);border-color:transparent;color:var(--dsw-alias-label-on-color);font-weight:550;}
.ghp-btn-primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover);}
.ghp-btn-quiet{background:transparent;}
.ghp-btn-sm{height:26px;padding:0 9px;font-size:11px;}
.ghp-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;}
.ghp-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.ghp-icon-btn:disabled{opacity:.5;cursor:not-allowed;}
.ghp-btn:focus-visible,.ghp-icon-btn:focus-visible,.ghp-repo:focus-visible,.ghp-plugin:focus-visible,.ghp-link:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:2px;}
.ghp-link{color:var(--dsw-alias-brand-primary);text-decoration:none;font-size:12px;line-height:18px;}
.ghp-link:hover{text-decoration:underline;}
.ghp-banner{display:flex;align-items:flex-start;gap:9px;padding:10px 11px;border-radius:var(--dsw-radius-md,8px);border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.ghp-banner svg{flex:none;margin-top:1px;}
.ghp-banner.is-error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l2));color:var(--dsw-alias-label-primary);}
.ghp-banner.is-error svg{color:var(--dsw-alias-state-error-primary);}
.ghp-banner.is-ok{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,var(--dsw-alias-border-l2));}
.ghp-banner.is-ok svg{color:var(--dsw-alias-state-success-primary);}
.ghp-banner-title{font-weight:600;margin-right:2px;}
.ghp-account{display:flex;align-items:center;gap:11px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-layer-1);flex-wrap:wrap;}
.ghp-avatar{display:flex;align-items:center;justify-content:center;width:32px;height:32px;flex:none;border-radius:50%;background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 18%,transparent);color:var(--dsw-alias-state-business-primary);font-size:12px;font-weight:650;letter-spacing:.02em;}
.ghp-account-main{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1;}
.ghp-account-name{font-size:13px;line-height:18px;font-weight:600;}
.ghp-account-meta{font-size:11px;line-height:15px;color:var(--dsw-alias-label-tertiary);}
.ghp-account-actions{display:flex;align-items:center;gap:6px;flex:none;}
.ghp-repo-list{display:flex;flex-direction:column;gap:4px;max-height:252px;overflow-y:auto;padding-right:2px;margin-right:-2px;}
.ghp-repo{display:flex;align-items:center;gap:8px;width:100%;padding:7px 8px;border:.5px solid transparent;border-radius:var(--dsw-radius-md,8px);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;min-width:0;}
.ghp-repo:hover{background:var(--dsw-alias-interactive-bg-hover);}
.ghp-repo.is-selected{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2);}
.ghp-repo-main{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1;}
.ghp-repo-name{font-size:12px;line-height:17px;font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ghp-repo-meta{font-family:var(--ghp-mono);font-size:9px;line-height:13px;letter-spacing:.03em;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ghp-tag{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:5px;border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);font-size:9px;line-height:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);flex:none;}
.ghp-check{width:15px;height:15px;flex:none;border-radius:50%;border:1px solid var(--dsw-alias-border-l3);display:flex;align-items:center;justify-content:center;color:transparent;}
.ghp-repo.is-selected .ghp-check{background:var(--dsw-alias-label-primary);border-color:transparent;color:var(--dsw-alias-bg-base);}
.ghp-plugin-list{display:flex;flex-direction:column;gap:5px;max-height:250px;overflow-y:auto;}
.ghp-plugin{display:flex;align-items:center;gap:9px;width:100%;padding:8px 9px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-base);color:inherit;font:inherit;text-align:left;cursor:pointer;min-width:0;}
.ghp-plugin:hover{background:var(--dsw-alias-interactive-bg-hover);}
.ghp-plugin.is-selected{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);}
.ghp-plugin-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;}
.ghp-plugin-name{font-size:12px;line-height:17px;font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ghp-plugin-path{font-family:var(--ghp-mono);font-size:9px;line-height:13px;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ghp-summary{border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-base);padding:10px 11px;display:flex;flex-direction:column;gap:7px;}
.ghp-summary-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.ghp-summary-name{font-size:12px;line-height:17px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ghp-summary-meta{font-family:var(--ghp-mono);font-size:10px;line-height:14px;color:var(--dsw-alias-label-tertiary);}
.ghp-files{display:flex;flex-wrap:wrap;gap:4px;max-height:58px;overflow:hidden;}
.ghp-file{font-family:var(--ghp-mono);font-size:9px;line-height:13px;padding:2px 5px;border-radius:4px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ghp-file-more{font-family:var(--ghp-mono);font-size:9px;line-height:13px;padding:2px 5px;color:var(--dsw-alias-label-tertiary);}
.ghp-fields{display:flex;flex-direction:column;gap:10px;}
.ghp-field-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.ghp-commit-state{display:flex;flex-direction:column;gap:5px;padding:9px 10px;border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-base);border:.5px solid var(--dsw-alias-border-l2);font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);}
.ghp-commit-state-row{display:flex;align-items:center;gap:7px;min-width:0;}
.ghp-commit-state-row svg{flex:none;color:var(--dsw-alias-label-tertiary);}
.ghp-commit-state-row.is-done svg{color:var(--dsw-alias-state-success-primary);}
.ghp-commit-state-value{margin-left:auto;font-family:var(--ghp-mono);font-size:10px;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:58%;}
.ghp-commit-state-row.is-done .ghp-commit-state-value{color:var(--dsw-alias-label-secondary);}
.ghp-result{border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 45%,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-lg,12px);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,var(--dsw-alias-bg-layer-1));padding:13px;display:flex;flex-direction:column;gap:9px;}
.ghp-result-title{display:flex;align-items:center;gap:8px;font-size:13px;line-height:18px;font-weight:600;}
.ghp-result-title svg{color:var(--dsw-alias-state-success-primary);flex:none;}
.ghp-result-body{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}
.ghp-result-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.ghp-spinner{display:inline-block;width:12px;height:12px;border-radius:50%;border:1.5px solid currentColor;border-right-color:transparent;animation:ghp-spin .8s linear infinite;}
.ghp-skeleton{height:58px;border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-skeleton,var(--dsw-alias-bg-layer-2));opacity:.7;}
.ghp-help{display:flex;flex-direction:column;gap:8px;}
.ghp-help h3{margin:0;font-size:12px;line-height:17px;font-weight:600;color:var(--dsw-alias-label-secondary);}
.ghp-help p{margin:0;font-size:11px;line-height:17px;color:var(--dsw-alias-label-tertiary);}
.ghp-foot{font-size:10px;line-height:15px;color:var(--dsw-alias-label-tertiary);text-align:center;padding-top:2px;}
.ghp-details{font-size:11px;line-height:17px;color:var(--dsw-alias-label-tertiary);}
.ghp-details summary{cursor:pointer;color:var(--dsw-alias-label-secondary);}
.ghp-details p{margin:4px 0 0;overflow-wrap:anywhere;}
.ghp-empty{padding:14px 12px;border:.5px dashed var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);font-size:11px;line-height:17px;color:var(--dsw-alias-label-tertiary);text-align:center;}
.ghp-subhead{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.ghp-subhead .ghp-card-title{flex:1;min-width:120px;}
.ghp-inline{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.ghp-grow{flex:1;min-width:0;}
.ghp-mono{font-family:var(--ghp-mono);}
.ghp-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
@media (max-width:980px){.ghp-grid{grid-template-columns:minmax(0,1fr);}}
@media (max-width:640px){.ghp-page{padding:18px 15px 44px;}.ghp-field-row{grid-template-columns:minmax(0,1fr);}.ghp-row{flex-wrap:wrap;}.ghp-row > .ghp-btn{width:100%;}.ghp-head-actions{width:100%;justify-content:flex-end;}.ghp-status{margin-left:0;}}
@media (prefers-reduced-motion:reduce){.ghp-spinner{animation:none;}}
`

    function installStyles() {
      const tagId = '@local/github-plugin-publisher/styles'
      if (document.querySelector('style[data-plugin-css="' + tagId + '"]') !== null) return () => {}
      const style = document.createElement('style')
      style.dataset.plugin = '@local/github-plugin-publisher'
      style.dataset.pluginCss = tagId
      style.textContent = CSS
      document.head.appendChild(style)
      return () => { style.remove() }
    }

    /* ---------- formatting ---------- */

    function formatBytes(bytes) {
      if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
      if (bytes < 1024) return `${bytes} B`
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    function shortName(name) {
      if (typeof name !== 'string' || name.length === 0) return 'plugin'
      const parts = name.split('/')
      return parts[parts.length - 1] || name
    }

    function suggestFolder(name) {
      return shortName(name).replace(/[^A-Za-z0-9._-]+/g, '-')
    }

    function initials(login) {
      const value = typeof login === 'string' && login.length > 0 ? login : '?'
      return value.slice(0, 2).toUpperCase()
    }

    function errorText(error) {
      if (error instanceof Error && error.message) return error.message
      return String(error)
    }

    async function command(action, payload) {
      const response = await fetch(API, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, ...(payload || {}) }),
      })
      let body = null
      try { body = await response.json() } catch { body = null }
      if (!response.ok || body === null || body.ok !== true) {
        const error = new Error(body?.error?.message || `The publisher answered HTTP ${response.status}.`)
        error.code = body?.error?.code || 'request/failed'
        throw error
      }
      return body.data
    }

    /* ---------- icons ---------- */

    function PanelIcon({ size = 18, active = false }) {
      const edge = size || 18
      return h('svg', {
        width: edge,
        height: edge,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block' },
      },
      h('path', {
        d: 'M12 3.4v10.2',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        opacity: active ? 1 : 0.85,
      }),
      h('path', {
        d: 'm8.2 7.1 3.8-3.8 3.8 3.8',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        opacity: active ? 1 : 0.85,
      }),
      h('path', {
        d: 'M4.6 13.7v3.6a2.7 2.7 0 0 0 2.7 2.7h9.4a2.7 2.7 0 0 0 2.7-2.7v-3.6',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M4.6 13.7h14.8',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        opacity: 0.55,
      }),
      h('circle', { cx: 18.7, cy: 5.3, r: 1.7, fill: '#2fbf87', opacity: active ? 1 : 0.8 }))
    }

    function CheckGlyph({ size = 12 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'm3.2 8.4 3.1 3.1 6.5-6.6', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function AlertGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'M8 2.2 14.2 13.4H1.8L8 2.2Z', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinejoin: 'round' }),
        h('path', { d: 'M8 6.2v3.1', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
        h('circle', { cx: 8, cy: 11.4, r: 0.85, fill: 'currentColor' }))
    }

    function RefreshGlyph({ size = 13 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', {
          d: 'M13.2 6.2A5.6 5.6 0 0 0 3.2 5.1M2.8 9.8a5.6 5.6 0 0 0 10 1.1',
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round',
        }),
        h('path', { d: 'M13.4 2.6v3.8H9.6M2.6 13.4V9.6h3.8', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function PlusGlyph({ size = 13 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'M8 3v10M3 8h10', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }))
    }

    function LockGlyph({ size = 12 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true },
        h('rect', { x: 3.4, y: 7.1, width: 9.2, height: 6.3, rx: 1.6, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 }),
        h('path', { d: 'M5.5 7.1V5.4a2.5 2.5 0 0 1 5 0v1.7', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 }))
    }

    function BranchGlyph({ size = 12 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true },
        h('circle', { cx: 4.4, cy: 3.6, r: 1.6, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 }),
        h('circle', { cx: 11.6, cy: 5.2, r: 1.6, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 }),
        h('circle', { cx: 4.4, cy: 12.4, r: 1.6, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 }),
        h('path', { d: 'M4.4 5.2v5.6M11.6 6.8c0 3-4.4 2.3-6.4 3.4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round' }))
    }

    function FolderGlyph({ size = 13 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', {
          d: 'M1.8 5.2a1.4 1.4 0 0 1 1.4-1.4h3l1.5 1.6h5.1a1.4 1.4 0 0 1 1.4 1.4v5.6a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4V5.2Z',
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinejoin: 'round',
        }))
    }

    function GithubGlyph({ size = 13 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true, fill: 'currentColor' },
        h('path', {
          d: 'M8 .9a7.1 7.1 0 0 0-2.25 13.84c.36.07.49-.15.49-.34v-1.2c-2 .43-2.42-.96-2.42-.96-.33-.83-.8-1.05-.8-1.05-.65-.45.05-.44.05-.44.72.05 1.1.74 1.1.74.64 1.1 1.68.78 2.09.6.07-.47.25-.78.46-.96-1.6-.18-3.28-.8-3.28-3.55 0-.79.28-1.43.74-1.94-.08-.18-.32-.92.07-1.91 0 0 .6-.19 1.97.74A6.85 6.85 0 0 1 8 4.2c.61 0 1.23.08 1.8.24 1.37-.93 1.97-.74 1.97-.74.39.99.15 1.73.07 1.91.46.51.74 1.15.74 1.94 0 2.76-1.69 3.36-3.29 3.54.26.22.48.65.48 1.31v1.94c0 .19.13.41.5.34A7.1 7.1 0 0 0 8 .9Z',
        }))
    }

    /* ---------- small pieces ---------- */

    function LoadingRow({ t }) {
      return h('div', { className: 'ghp-card' },
        h('div', { className: 'ghp-inline' },
          h('span', { className: 'ghp-spinner' }),
          h('span', { className: 'ghp-hint' }, t('checking'))),
        h('div', { className: 'ghp-skeleton' }))
    }

    function ErrorBanner({ t, error, onRetry }) {
      if (!error) return null
      return h('div', { className: 'ghp-banner is-error', role: 'alert' },
        h(AlertGlyph),
        h('div', { className: 'ghp-grow' }, h('span', { className: 'ghp-banner-title' }, t('errorTitle') + ' '), errorText(error)),
        onRetry ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-sm', onClick: onRetry }, t('retry')) : null)
    }

    function StatusChip({ t, account, checking }) {
      const state = checking ? 'checking' : account ? 'on' : 'off'
      const label = checking ? t('checking') : account ? t('connected') : t('disconnected')
      return h('span', { className: 'ghp-status ' + (state === 'on' ? 'is-on' : state === 'off' ? 'is-off' : ''), role: 'status' },
        h('span', { className: 'ghp-dot' }),
        label)
    }

    /* ---------- page ---------- */

    function PublisherPage(props) {
      const t = props.t
      const [checking, setChecking] = useState(true)
      const [account, setAccount] = useState(null)
      const [accountError, setAccountError] = useState('')
      const [tokenRejected, setTokenRejected] = useState(false)
      const [token, setToken] = useState('')
      const [showToken, setShowToken] = useState(false)
      const [signingIn, setSigningIn] = useState(false)
      const [signInError, setSignInError] = useState('')

      const [repos, setRepos] = useState([])
      const [reposLoading, setReposLoading] = useState(false)
      const [reposError, setReposError] = useState('')
      const [repoQuery, setRepoQuery] = useState('')
      const [selectedRepo, setSelectedRepo] = useState('')
      const [repoCreateOpen, setRepoCreateOpen] = useState(false)
      const [newRepo, setNewRepo] = useState({ name: '', private: true, description: '' })
      const [creatingRepo, setCreatingRepo] = useState(false)
      const [createRepoError, setCreateRepoError] = useState('')
      const [repoCreated, setRepoCreated] = useState('')

      const [root, setRoot] = useState('')
      const [candidates, setCandidates] = useState([])
      const [scanning, setScanning] = useState(false)
      const [scanError, setScanError] = useState('')
      const [rejected, setRejected] = useState([])
      const [pluginPath, setPluginPath] = useState('')
      const [plugin, setPlugin] = useState(null)
      const [inspecting, setInspecting] = useState(false)
      const [inspectError, setInspectError] = useState('')

      const [branch, setBranch] = useState('')
      const [folder, setFolder] = useState('')
      const [message, setMessage] = useState('')
      const [folderTouched, setFolderTouched] = useState(false)
      const [messageTouched, setMessageTouched] = useState(false)
      const [committing, setCommitting] = useState(false)
      const [commitError, setCommitError] = useState('')
      const [result, setResult] = useState(null)
      const resultRef = useRef(null)
      const inspectSeq = useRef(0)
      const repoSearchRef = useRef(null)

      const selected = useMemo(
        () => repos.find(repo => repo.fullName === selectedRepo) || null,
        [repos, selectedRepo],
      )
      const filteredRepos = useMemo(() => {
        const query = repoQuery.trim().toLowerCase()
        if (query.length === 0) return repos
        return repos.filter(repo =>
          repo.fullName.toLowerCase().includes(query)
          || (repo.description || '').toLowerCase().includes(query))
      }, [repos, repoQuery])

      async function loadRepos() {
        setReposLoading(true)
        setReposError('')
        try {
          const data = await command('repos')
          setRepos(Array.isArray(data.items) ? data.items : [])
        } catch (error) {
          setReposError(errorText(error))
        } finally {
          setReposLoading(false)
        }
      }

      async function refreshAccount() {
        setAccountError('')
        try {
          const data = await command('status')
          setAccount(data.connected === true ? data : null)
          setTokenRejected(data.tokenRejected === true)
          if (typeof data.defaultRoot === 'string' && data.defaultRoot.length > 0) setRoot(current => current || data.defaultRoot)
          if (data.connected === true) await loadRepos()
        } catch (error) {
          setAccountError(errorText(error))
        } finally {
          setChecking(false)
        }
      }

      async function scanFolder(nextRoot) {
        if (scanning) return
        setScanning(true)
        setScanError('')
        try {
          const data = await command('scan', { root: typeof nextRoot === 'string' ? nextRoot : root })
          setRoot(data.root)
          const list = Array.isArray(data.candidates) ? data.candidates : []
          setCandidates(list)
          setRejected(Array.isArray(data.rejected) ? data.rejected : [])
          if (pluginPath.length > 0 && !list.some(candidate => candidate.path === pluginPath)) {
            inspectSeq.current += 1
            setPluginPath('')
            setPlugin(null)
            setInspecting(false)
          }
        } catch (error) {
          setScanError(errorText(error))
          setCandidates([])
          setRejected([])
        } finally {
          setScanning(false)
        }
      }

      async function pickPlugin(candidate) {
        if (candidate.path === pluginPath && plugin !== null) return
        const sequence = inspectSeq.current + 1
        inspectSeq.current = sequence
        setPluginPath(candidate.path)
        setPlugin(null)
        setInspectError('')
        setResult(null)
        setCommitError('')
        setInspecting(true)
        try {
          const data = await command('inspect', { path: candidate.path })
          if (sequence !== inspectSeq.current) return
          setPlugin(data)
          if (!folderTouched) setFolder(suggestFolder(data.name))
          if (!messageTouched) setMessage(`Add ${suggestFolder(data.name)} DSH plugin`)
        } catch (error) {
          if (sequence === inspectSeq.current) setInspectError(errorText(error))
        } finally {
          if (sequence === inspectSeq.current) setInspecting(false)
        }
      }

      async function signIn(event) {
        event.preventDefault()
        if (signingIn || token.trim().length === 0) return
        setSignInError('')
        setSigningIn(true)
        try {
          const data = await command('signIn', { token })
          setAccount(data)
          setToken('')
          setTokenRejected(false)
          await loadRepos()
        } catch (error) {
          setSignInError(errorText(error))
        } finally {
          setSigningIn(false)
        }
      }

      async function signOut() {
        setAccountError('')
        try {
          await command('signOut')
          setAccount(null)
          setTokenRejected(false)
          setRepos([])
          setSelectedRepo('')
          setResult(null)
          await refreshAccount()
        } catch (error) {
          setAccountError(errorText(error))
        }
      }

      async function createRepository(event) {
        event.preventDefault()
        if (creatingRepo) return
        setCreateRepoError('')
        setCreatingRepo(true)
        try {
          const created = await command('createRepo', {
            name: newRepo.name,
            private: newRepo.private,
            description: newRepo.description,
          })
          setRepoCreateOpen(false)
          setNewRepo({ name: '', private: true, description: '' })
          setRepoCreated(created.fullName)
          await loadRepos()
          setSelectedRepo(created.fullName)
        } catch (error) {
          setCreateRepoError(errorText(error))
        } finally {
          setCreatingRepo(false)
        }
      }

      async function commit(event) {
        event.preventDefault()
        if (committing || !canCommit) return
        setCommitError('')
        setResult(null)
        setCommitting(true)
        try {
          const data = await command('commit', {
            path: pluginPath,
            repo: selectedRepo,
            branch: branch.trim(),
            folder: folder.trim(),
            message: message.trim(),
          })
          setResult(data)
          window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 40)
        } catch (error) {
          setCommitError(errorText(error))
        } finally {
          setCommitting(false)
        }
      }

      useEffect(() => {
        let cancelled = false
        ;(async () => {
          try {
            const data = await command('status')
            if (cancelled) return
            setAccount(data.connected === true ? data : null)
            setTokenRejected(data.tokenRejected === true)
            if (typeof data.defaultRoot === 'string' && data.defaultRoot.length > 0) setRoot(current => current || data.defaultRoot)
            if (data.connected === true) void loadRepos()
          } catch (error) {
            if (!cancelled) setAccountError(errorText(error))
          } finally {
            if (!cancelled) setChecking(false)
          }
        })()
        void scanFolder('')
        return () => { cancelled = true }
      }, [])

      const canCommit = account !== null && selectedRepo.length > 0 && pluginPath.length > 0
        && plugin !== null && plugin.path === pluginPath && result === null
        && !committing && !inspecting && (selected === null || selected.canPush !== false)
        && (selected === null || selected.archived !== true)

      const liveText = committing
        ? t('committingFiles', { n: plugin !== null ? plugin.files.length : 0 })
        : signingIn
          ? t('connecting')
          : scanning
            ? t('scanning')
            : inspecting
              ? t('inspecting')
              : result !== null
                ? t('commitDone', { n: result.fileCount, repo: result.repo, branch: result.branch })
                : ''
      function moveRepoFocus(event) {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return
        const rows = Array.from(event.currentTarget.querySelectorAll('[data-ghp-repo]'))
        if (rows.length === 0) return
        const active = rows.indexOf(document.activeElement)
        let next = active
        if (event.key === 'ArrowDown') next = Math.min(rows.length - 1, active + 1)
        else if (event.key === 'ArrowUp') next = Math.max(0, active - 1)
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = rows.length - 1
        event.preventDefault()
        if (next === active || next < 0) return
        rows[next].focus()
        rows[next].click()
      }

      const selectedLabel = selectedRepo.length > 0 ? selectedRepo : t('none')
      const pluginLabel = plugin !== null ? shortName(plugin.name) : t('none')
      const folderLabel = folder.trim().length > 0 ? folder.trim() : t('folderAtRoot')

      return h('section', { className: 'ghp-root', 'aria-busy': committing || signingIn || scanning || inspecting },
        h('p', { className: 'ghp-sr', role: 'status', 'aria-live': 'polite' }, liveText),
        h('div', { className: 'ghp-scroll' },
          h('div', { className: 'ghp-page' },

            h('header', { className: 'ghp-head' },
              h('div', { className: 'ghp-eyebrow' },
                h(PanelIcon, { size: 14, active: true }),
                h('span', null, t('kicker')),
                h(StatusChip, { t, account, checking })),
              h('h1', { className: 'ghp-title' }, t('title')),
              h('p', { className: 'ghp-intro' }, t('intro'))),

            accountError ? h(ErrorBanner, { t, error: accountError, onRetry: refreshAccount }) : null,

            checking
              ? h(LoadingRow, { t })
              : account !== null
                ? h('div', { className: 'ghp-account' },
                  h('div', { className: 'ghp-avatar', 'aria-hidden': true }, initials(account.login)),
                  h('div', { className: 'ghp-account-main' },
                    h('span', { className: 'ghp-account-name' }, t('connectedAs', { login: account.login })),
                    h('span', { className: 'ghp-account-meta' },
                      account.source === 'environment' ? t('envToken') : t('sourceStore'))),
                  h('div', { className: 'ghp-account-actions' },
                    account.source === 'environment'
                      ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-sm', onClick: () => setAccount(null) }, t('useToken'))
                      : h('button', { type: 'button', className: 'ghp-btn ghp-btn-sm', onClick: signOut }, t('signOut'))))
                : h('div', { className: 'ghp-card' },
                  h('div', { className: 'ghp-subhead' },
                    h('h2', { className: 'ghp-card-title' }, t('signInTitle')),
                    h('span', { className: 'ghp-tag' }, h(LockGlyph), 'token')),
                  h('p', { className: 'ghp-hint' }, t('signInBody')),
                  tokenRejected ? h('div', { className: 'ghp-banner is-error', role: 'alert' }, h(AlertGlyph), t('tokenRejected')) : null,
                  h('form', { className: 'ghp-inline', onSubmit: signIn },
                    h('label', { className: 'ghp-label ghp-grow' },
                      h('span', { className: 'ghp-label-text' }, t('tokenLabel')),
                      h('input', {
                        className: 'ghp-input ghp-mono',
                        type: showToken ? 'text' : 'password',
                        value: token,
                        autoFocus: true,
                        autoComplete: 'off',
                        spellCheck: false,
                        placeholder: t('tokenPlaceholder'),
                        onChange: event => setToken(event.target.value),
                      })),
                    h('button', { type: 'submit', className: 'ghp-btn ghp-btn-primary', disabled: signingIn || token.trim().length === 0 },
                      signingIn ? h('span', { className: 'ghp-spinner' }) : null,
                      signingIn ? t('connecting') : t('connect'))),
                  h('div', { className: 'ghp-inline' },
                    h('button', { type: 'button', className: 'ghp-btn ghp-btn-sm ghp-btn-quiet', onClick: () => setShowToken(current => !current) },
                      showToken ? t('hideToken') : t('showToken')),
                    h('a', { className: 'ghp-link', href: CLASSIC_TOKEN_URL, target: '_blank', rel: 'noreferrer' }, t('createClassic')),
                    h('a', { className: 'ghp-link', href: FINE_TOKEN_URL, target: '_blank', rel: 'noreferrer' }, t('createFine'))),
                  h('p', { className: 'ghp-hint' }, t('tokenHelp')),
                  signInError ? h('div', { className: 'ghp-banner is-error', role: 'alert' }, h(AlertGlyph), signInError) : null),

            account !== null
              ? h('div', { className: 'ghp-grid' },
                h('div', { className: 'ghp-column' },

                  h('section', { className: 'ghp-card' },
                    h('div', { className: 'ghp-card-head' },
                      h('span', { className: 'ghp-step' }, '1'),
                      h('h2', { className: 'ghp-card-title' }, t('stepRepo')),
                      h('div', { className: 'ghp-head-actions' },
                        h('button', {
                          type: 'button', className: 'ghp-icon-btn', title: t('repoRefresh'), 'aria-label': t('repoRefresh'),
                          disabled: reposLoading, onClick: loadRepos,
                        }, h(RefreshGlyph)),
                        h('button', { type: 'button', className: 'ghp-btn ghp-btn-sm', onClick: () => { setRepoCreateOpen(current => !current); setCreateRepoError('') } },
                          h(PlusGlyph), t('repoNew')))),
                    repoCreated ? h('div', { className: 'ghp-banner is-ok', role: 'status' }, h(CheckGlyph), t('repoCreated', { repo: repoCreated })) : null,
                    repoCreateOpen
                      ? h('form', { className: 'ghp-fields', onSubmit: createRepository },
                        h('div', { className: 'ghp-subhead' }, h('h3', { className: 'ghp-card-title' }, t('createRepoTitle'))),
                        h('div', { className: 'ghp-field-row' },
                          h('label', { className: 'ghp-label' },
                            h('span', { className: 'ghp-label-text' }, t('createRepoName')),
                            h('input', {
                              className: 'ghp-input', value: newRepo.name, autoFocus: true, required: true,
                              placeholder: 'dsh-plugins',
                              onChange: event => setNewRepo(current => ({ ...current, name: event.target.value })),
                            })),
                          h('label', { className: 'ghp-label' },
                            h('span', { className: 'ghp-label-text' }, t('createRepoDesc')),
                            h('input', {
                              className: 'ghp-input', value: newRepo.description,
                              onChange: event => setNewRepo(current => ({ ...current, description: event.target.value })),
                            }))),
                        h('label', { className: 'ghp-inline', style: { fontSize: '11px', color: 'var(--dsw-alias-label-secondary)' } },
                          h('input', {
                            type: 'checkbox', checked: newRepo.private,
                            onChange: event => setNewRepo(current => ({ ...current, private: event.target.checked })),
                          }),
                          t('createRepoPrivate')),
                        createRepoError ? h('div', { className: 'ghp-banner is-error', role: 'alert' }, h(AlertGlyph), createRepoError) : null,
                        h('div', { className: 'ghp-inline' },
                          h('button', { type: 'submit', className: 'ghp-btn ghp-btn-primary', disabled: creatingRepo || newRepo.name.trim().length === 0 },
                            creatingRepo ? h('span', { className: 'ghp-spinner' }) : null,
                            creatingRepo ? t('creating') : t('create')),
                          h('button', { type: 'button', className: 'ghp-btn', onClick: () => { setRepoCreateOpen(false); setCreateRepoError('') } }, t('cancel'))))
                      : null,
                    h('label', { className: 'ghp-label' },
                      h('span', { className: 'ghp-sr' }, t('repoSearch')),
                      h('input', {
                        ref: repoSearchRef,
                        className: 'ghp-input', value: repoQuery, placeholder: t('repoSearch'), type: 'search',
                        onChange: event => setRepoQuery(event.target.value),
                      })),
                    reposError ? h(ErrorBanner, { t, error: reposError, onRetry: loadRepos }) : null,
                    reposLoading
                      ? h('div', { className: 'ghp-skeleton' })
                      : filteredRepos.length === 0
                        ? h('div', { className: 'ghp-empty' }, repos.length === 0 ? t('repoNone') : t('repoEmpty'))
                        : h('div', {
                          className: 'ghp-repo-list', role: 'group', 'aria-label': t('stepRepo'),
                          onKeyDown: moveRepoFocus,
                        },
                          filteredRepos.map((repo, index) => h('button', {
                            key: repo.fullName,
                            type: 'button',
                            tabIndex: selectedRepo === repo.fullName || (!filteredRepos.some(item => item.fullName === selectedRepo) && index === 0) ? 0 : -1,
                            'data-ghp-repo': repo.fullName,
                            'aria-pressed': selectedRepo === repo.fullName,
                            className: 'ghp-repo' + (selectedRepo === repo.fullName ? ' is-selected' : ''),
                            onClick: () => { setSelectedRepo(repo.fullName); setResult(null); setRepoCreated(''); setCommitError('') },
                          },
                          h('span', { className: 'ghp-check', 'aria-hidden': true }, selectedRepo === repo.fullName ? h(CheckGlyph, { size: 9 }) : null),
                          h('span', { className: 'ghp-repo-main' },
                            h('span', { className: 'ghp-repo-name' }, repo.fullName),
                            h('span', { className: 'ghp-repo-meta' }, t('repoDefaultBranch', { branch: repo.defaultBranch }))),
                          repo.archived ? h('span', { className: 'ghp-tag' }, t('repoArchived')) : null,
                          repo.canPush === false ? h('span', { className: 'ghp-tag' }, h(LockGlyph), t('repoNoPush')) : null,
                          h('span', { className: 'ghp-tag' }, repo.private ? t('repoPrivate') : t('repoPublic'))))),
                    selected !== null && selected.canPush === false
                      ? h('div', { className: 'ghp-banner is-error' }, h(AlertGlyph), t('noPush'))
                      : null,
                    selected !== null && selected.archived
                      ? h('div', { className: 'ghp-banner is-error' }, h(AlertGlyph), t('archived'))
                      : null),

                  h('section', { className: 'ghp-card' },
                    h('div', { className: 'ghp-card-head' },
                      h('span', { className: 'ghp-step' }, '2'),
                      h('h2', { className: 'ghp-card-title' }, t('stepPlugin')),
                      h('div', { className: 'ghp-head-actions' },
                        h('button', { type: 'button', className: 'ghp-btn ghp-btn-sm', onClick: () => scanFolder(root), disabled: scanning },
                          scanning ? h('span', { className: 'ghp-spinner' }) : h(FolderGlyph),
                          scanning ? t('scanning') : t('scan')))),
                    h('div', { className: 'ghp-row' },
                      h('label', { className: 'ghp-label' },
                        h('span', { className: 'ghp-label-text' }, t('pluginRoot')),
                        h('input', {
                          className: 'ghp-input ghp-mono', value: root, spellCheck: false,
                          onChange: event => setRoot(event.target.value),
                          onKeyDown: event => { if (event.key === 'Enter') { event.preventDefault(); scanFolder(root) } },
                        }))),
                    scanError ? h(ErrorBanner, { t, error: scanError, onRetry: () => scanFolder(root) }) : null,
                    scanning
                      ? h('div', { className: 'ghp-skeleton' })
                      : candidates.length === 0
                        ? h('div', { className: 'ghp-empty' }, t('pluginEmpty'))
                        : h('div', { className: 'ghp-plugin-list', role: 'group', 'aria-label': t('pluginPick') },
                        candidates.map(candidate => h('button', {
                          key: candidate.path,
                          type: 'button',
                          'aria-pressed': pluginPath === candidate.path,
                          className: 'ghp-plugin' + (pluginPath === candidate.path ? ' is-selected' : ''),
                          onClick: () => pickPlugin(candidate),
                        },
                        h('span', { className: 'ghp-plugin-main' },
                          h('span', { className: 'ghp-plugin-name' }, shortName(candidate.name)),
                          h('span', { className: 'ghp-plugin-path' }, candidate.path)),
                        h('span', { className: 'ghp-tag' }, candidate.kind === 'client' ? t('pluginKindClient') : t('pluginKindBundle'))))),
                    rejected.length > 0
                      ? h('details', { className: 'ghp-details' },
                        h('summary', null, t('skippedFolders', { n: rejected.length })),
                        rejected.map(item => h('p', { key: item.path, className: 'ghp-hint ghp-mono' },
                          item.path + ' — ' + item.message)))
                      : null,
                    inspecting
                      ? h('div', { className: 'ghp-hint' }, h('span', { className: 'ghp-spinner' }), ' ', t('inspecting'))
                      : inspectError
                        ? h('div', { className: 'ghp-banner is-error', role: 'alert' }, h(AlertGlyph), inspectError)
                        : plugin !== null
                          ? h('div', { className: 'ghp-summary' },
                            h('div', { className: 'ghp-summary-top' },
                              h('span', { className: 'ghp-summary-name' }, plugin.name),
                              h('span', { className: 'ghp-tag' }, 'v' + plugin.version),
                              h('span', { className: 'ghp-summary-meta' }, t('pluginFiles', { n: plugin.files.length, size: formatBytes(plugin.totalBytes) }))),
                            h('div', { className: 'ghp-files' },
                              plugin.files.slice(0, 8).map(file => h('span', { key: file.path, className: 'ghp-file', title: file.path }, file.path)),
                              plugin.files.length > 8 ? h('span', { className: 'ghp-file-more' }, t('moreFiles', { n: plugin.files.length - 8 })) : null))
                          : null)),
                h('div', { className: 'ghp-column' },
                  h('section', { className: 'ghp-card' },
                    h('div', { className: 'ghp-card-head' },
                      h('span', { className: 'ghp-step' }, '3'),
                      h('h2', { className: 'ghp-card-title' }, t('stepCommit'))),
                    result !== null
                      ? h('div', { ref: resultRef, className: 'ghp-result', tabIndex: -1 },
                        h('div', { className: 'ghp-result-title' }, h(CheckGlyph, { size: 14 }), t('commitDone', {
                          n: result.fileCount,
                          repo: result.repo,
                          branch: result.branch,
                        })),
                        h('div', { className: 'ghp-result-body ghp-mono' },
                          result.folder.length > 0 ? result.folder + '/' + shortName(result.plugin.name) : shortName(result.plugin.name),
                          ' · ',
                          result.sha.slice(0, 10)),
                        h('div', { className: 'ghp-result-actions' },
                          h('a', { className: 'ghp-btn ghp-btn-primary ghp-btn-sm', href: result.commitUrl, target: '_blank', rel: 'noreferrer' },
                            h(GithubGlyph), t('viewCommit')),
                          h('button', { type: 'button', className: 'ghp-btn ghp-btn-sm', onClick: () => { setResult(null); setCommitError('') } },
                            t('publishAnother'))))
                      : null,
                    result === null ? h('form', { className: 'ghp-fields', onSubmit: commit },
                      h('div', { className: 'ghp-commit-state' },
                        h('div', { className: 'ghp-commit-state-row' + (selectedRepo ? ' is-done' : '') },
                          selectedRepo ? h(CheckGlyph) : h(GithubGlyph),
                          h('span', null, t('repository')),
                          h('span', { className: 'ghp-commit-state-value' }, selectedLabel)),
                        h('div', { className: 'ghp-commit-state-row' + (pluginPath ? ' is-done' : '') },
                          pluginPath ? h(CheckGlyph) : h(FolderGlyph),
                          h('span', null, t('plugin')),
                          h('span', { className: 'ghp-commit-state-value' }, pluginLabel)),
                        h('div', { className: 'ghp-commit-state-row' + (folder.trim().length > 0 ? ' is-done' : '') },
                          h(BranchGlyph),
                          h('span', null, t('folder')),
                          h('span', { className: 'ghp-commit-state-value' }, folderLabel))),
                      h('label', { className: 'ghp-label' },
                        h('span', { className: 'ghp-label-text' }, t('branch')),
                        h('input', {
                          className: 'ghp-input ghp-mono', value: branch,
                          placeholder: selected !== null ? selected.defaultBranch : 'main',
                          spellCheck: false,
                          onChange: event => setBranch(event.target.value),
                        }),
                        h('span', { className: 'ghp-hint' }, t('branchHint'))),
                      h('label', { className: 'ghp-label' },
                        h('span', { className: 'ghp-label-text' }, t('folder')),
                        h('input', {
                          className: 'ghp-input ghp-mono', value: folder, spellCheck: false,
                          placeholder: plugin !== null ? suggestFolder(plugin.name) : 'my-plugin',
                          onChange: event => { setFolderTouched(true); setFolder(event.target.value) },
                        }),
                        h('span', { className: 'ghp-hint' }, t('folderHint'))),
                      h('label', { className: 'ghp-label' },
                        h('span', { className: 'ghp-label-text' }, t('commitMessage')),
                        h('textarea', {
                          className: 'ghp-textarea', value: message, rows: 2,
                          placeholder: plugin !== null ? `Add ${suggestFolder(plugin.name)} DSH plugin` : t('commitMessage'),
                          onChange: event => { setMessageTouched(true); setMessage(event.target.value) },
                        })),
                      commitError ? h('div', { className: 'ghp-banner is-error', role: 'alert' }, h(AlertGlyph), commitError) : null,
                      h('button', { type: 'submit', className: 'ghp-btn ghp-btn-primary', disabled: !canCommit },
                        committing ? h('span', { className: 'ghp-spinner' }) : h(GithubGlyph),
                        committing ? t('committingFiles', { n: plugin !== null ? plugin.files.length : 0 }) : t('commit')),
                      h('p', { className: 'ghp-hint' },
                        committing ? t('committingHint') : !selectedRepo ? t('needRepo') : !pluginPath ? t('needPlugin') : t('commitHint'))) : null,
                    h('div', { className: 'ghp-help' },
                      h('h3', null, t('securityTitle')),
                      h('p', null, t('securityBody')),
                      h('h3', null, t('limitTitle')),
                      h('p', null, t('limitBody'))))),
                )
              : null,

            h('p', { className: 'ghp-foot' }, t('footer')))))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN, zh: ZH }), 'github-plugin-publisher: dictionaries')
        ctx.effect(installStyles, 'github-plugin-publisher: styles')
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, PublisherPage))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 13,
          label: () => t('panel'),
          locale: NS,
        }, PanelIcon))
      },
    }
  },
})
