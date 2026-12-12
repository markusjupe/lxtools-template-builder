# F5 BIG-IP FAST (AS3) | Visual Template Builder

Build, validate and export **F5 BIG-IP FAST** templates by drag and drop, without hand-writing YAML. Installed on the BIG-IP as an Applications LX package.

> **For lab and debug use only.** Community tool, not an F5 product and not supported by F5. Test every template on a lab BIG-IP before use.

![Builder: canvas with blocks and cables, inspector and checks](docs/screenshots/builder.png)

![Canvas at 150 percent zoom](docs/screenshots/canvas-zoom-150.png)

## Features

- **Visual canvas**: drag blocks from the palette, connect them with "cables" and arrange them in LTM order. Virtual servers, pools, monitors, profiles, certificates, policies and more.
- **Inspector**: edit block and template settings, and choose which settings become form fields for the people who deploy the template.
- **Live checks**: warnings and info messages for common FAST pitfalls (escaping, TLS 1.3 cipher groups, info fields, AS3 references).
- **Form preview**: see the input form that operators get when they deploy the template.
- **Outputs**: the FAST template (YAML), the rendered AS3 declaration (JSON) and a `.zip` template set ready to import into BIG-IP FAST.
- **Import**: load an existing template set (`.zip`) or a single template (`.yaml`) and keep editing it.
- **Projects**: save and reopen work in progress as a project file.
- **Starting points**: begin from one of the built-in F5 FAST template sets or from an empty canvas.
- **Undo / redo**.
- **Design**: Classic UI (look of the BIG-IP Configuration utility) or New UI (dark navy, red accent, like the iRule Editor NG dark theme). Choose it in the header; the choice is remembered in the browser.
- **Canvas zoom**: 25 to 200 percent with the zoom buttons in the toolbar, Ctrl+wheel (around the pointer), or Ctrl+plus, Ctrl+minus and Ctrl+0.
- **Pan**: drag with the left mouse button on empty canvas to move the view. Drag blocks to move them.

The builder works on files in the browser. It does not read or change the BIG-IP configuration and does not deploy anything to the device.

## Install

Download the RPM and `SHA256SUMS` from the [latest release](https://github.com/markusjupe/F5-FAST-AS3-Template-Builder-Workbench-LX/releases/latest) and check the checksum:

```sh
sha256sum -c SHA256SUMS
```

Upload the RPM to `/var/config/rest/downloads/` on the BIG-IP. The upload endpoint needs a `Content-Range` header, so send the file in one chunk:

```sh
F=FAST-AS3-Visual-Template-Builder-Workbench-LX-1.0.0-9.noarch.rpm
N=$(stat -c %s "$F")
curl -sk -u <user> -H "Content-Type: application/octet-stream" -H "Content-Range: 0-$((N-1))/$N" \
  -X POST https://<bigip>/mgmt/shared/file-transfer/uploads/$F --data-binary @"$F"
```

Install it:

```sh
curl -sk -u <user> -H "Content-Type: application/json" -X POST \
  https://<bigip>/mgmt/shared/iapp/package-management-tasks \
  -d '{"operation":"INSTALL","packageFilePath":"/var/config/rest/downloads/FAST-AS3-Visual-Template-Builder-Workbench-LX-1.0.0-9.noarch.rpm"}'
```

Open **FAST (AS3) - Visual Template Builder - Workbench (LX)** in Applications LX (iApps > Application Services > Applications LX).

To uninstall, uninstall the package `FAST-AS3-Visual-Template-Builder-Workbench-LX-1.0.0-9.noarch`. Uninstalling leaves the Applications LX entry in place, and a reinstall reuses it.


## Notes

- The worker at `/mgmt/shared/FAST-AS3-Visual-Template-Builder-Workbench-LX` only registers the Applications LX entry and reports its status. It does not read or change FAST templates, iApps or AS3 declarations.
- The builder is one HTML file. Without the BIG-IP you can open `src/presentation/index.html` in any modern browser; it needs no network access.
- Review an exported `.zip` before you import it into BIG-IP FAST yourself.

## Tested with

- Installed on **BIG-IP 21.1.0.4**: package status READY, worker registered, Applications LX entry bound to the builder page. The installed files match the source checksums.
- Not yet tested here: opening the builder inside the BIG-IP GUI, and importing exported template sets into BIG-IP FAST.

## Build

From source on Linux with `rpmbuild`:

```sh
./build.sh
```

The RPM and `SHA256SUMS` are written to `dist/`. The package has no build dependencies beyond `rpmbuild`.

On a BIG-IP without a writable RPM database (its `/usr/local/var/lib/rpm` is read-only), point rpmbuild at scratch directories:

```sh
rpmbuild -bb --define "_dbpath /var/tmp/rpmdb" --define "_tmppath /var/tmp/tmp" \
  --define "main $PWD" --define "_topdir $PWD/build" FAST-AS3-Visual-Template-Builder-Workbench-LX.spec
```

## License

MIT. See [LICENSE](LICENSE).

Copyright (c) 2026 Markus Jupe.

## Disclaimer

F5, BIG-IP, TMOS, FAST and AS3 are trademarks of F5, Inc. This project has no connection to F5, Inc. The built-in templates are F5 templates under the Apache License 2.0; see the notice in the builder. They replace neither the F5 documentation nor F5 Support.
