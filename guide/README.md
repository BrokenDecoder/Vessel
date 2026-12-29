# Offline guide

Open [guide.html](../guide.html) from disk after extracting the archive. It starts with the first stage of a Windows port. A link such as `guide.html#review/linux/2` selects a workflow, target and stage. `guide.html#connect` opens the setup dialog. The guide formats commands as text and never runs them.

To share the complete prompt, choose **Connect an agent** → **Chat or custom instructions** → **Save Vessel.md**. The page includes a copy of [Vessel.md](../Vessel.md), so saving it works offline even if you copied just the HTML file. The guide stays on your selected stage. Links to the manuals and examples still need the rest of the folder.

![Port workflow in the local guide](preview.png)

## Rebuild

Edit [guide.template.html](guide.template.html). From the repository root on Windows, run `node guide/build.mjs` and `node guide/build.mjs --check`. The [builder](build.mjs) checks the packaged router digest before it runs, requests roles and context paths, compares stage bytes with [the measurements](../research/stages.csv) and uses a [shared renderer](render.mjs) to embed the Markdown and compute the script and stylesheet hashes for the content policy. Regenerate the [connector](../connect/README.md) if the underlying instructions changed.

## Browser tests

For development, install Playwright Core and axe-core in a disposable checkout. Only the development tests need these dependencies and the downloaded browsers. From the repository root in PowerShell, run the following.

```powershell
npm install --no-save --no-package-lock --ignore-scripts playwright-core@1.66.1 axe-core@4.14.1
node node_modules/playwright-core/cli.js install chromium firefox webkit
$env:GUIDE_AXE = (Get-Item node_modules/axe-core/axe.min.js).FullName
foreach ($engine in 'chromium','firefox','webkit') {
    $env:GUIDE_BROWSER = $engine
    node guide/guide.test.mjs
    if ($LASTEXITCODE) { throw "Guide test failed in $engine" }
}
```

Set `PLAYWRIGHT_MODULE` to use an existing Playwright Core installation. `GUIDE_SHOTS` optionally names an existing screenshot directory. Keep it unset in WebKit because its screenshot helper injects a stylesheet that the page blocks.

The [suite](guide.test.mjs) checks all 97 stage hashes, keyboard navigation, layout, setup choices, Windows script mode, MCP JSON and clipboard fallback. It clicks **Save Vessel.md**, compares the downloaded bytes with the standalone prompt and checks that the dialog and current URL survive. It fails on unexpected network requests or console errors. With `GUIDE_AXE` it also runs automated accessibility checks on the default view and setup dialog. Manual assistive-technology testing remains separate.
