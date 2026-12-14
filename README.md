# LXTools Template Builder

Build, validate and export **F5 BIG-IP FAST** templates by drag and drop, without hand-writing YAML. Installed on the BIG-IP as an Applications LX package.

> **For lab and debug use only.** Community tool, not an F5 product and not supported by F5. Test every template on a lab BIG-IP before use.

![Classic UI: canvas with blocks and cables, inspector and checks](docs/screenshots/builder.png)

![New UI: the same template in the dark design](docs/screenshots/builder-new-ui.png)

![Form preview: the form fields an operator sees](docs/screenshots/form-preview.png)

## Features

- **Visual canvas**: drag blocks, connect them and arrange them in LTM order.
- **Inspector and form preview**: choose which settings become form fields for operators.
- **Live checks**: warnings for common FAST pitfalls.
- **Export**: the FAST template (YAML), the rendered AS3 declaration (JSON) or a `.zip` template set. Import and projects are supported.
- **Design and view**: Classic or New UI, canvas zoom and pan.
- **Starting points**: built-in F5 FAST template sets or an empty canvas.

The builder works on files in the browser. It does not read or change the BIG-IP configuration and does not deploy anything to the device.

## Install

Tested on BIG-IP 21.1.0.4 and 17.5.1.

Download the RPM and `SHA256SUMS` from the [latest release](https://github.com/markusjupe/lxtools-template-builder/releases/latest) and check the checksum:

```sh
sha256sum -c SHA256SUMS
```

### In the F5 GUI

1. Log in to the BIG-IP web UI as an administrator.
2. Go to **iApps > Package Management LX**.
3. Click **Import**, choose `lxtools-template-builder-1.0.0-0.noarch.rpm` from your computer and upload it.
4. Select the package and click **Install**. Wait until the installation shows as finished.
5. Open the builder as described below.

Menu and button names can differ slightly between BIG-IP versions.

### From the command line (REST)

Upload the RPM to `/var/config/rest/downloads/` on the BIG-IP. The upload endpoint needs a `Content-Range` header, so send the file in one chunk:

```sh
F=lxtools-template-builder-1.0.0-0.noarch.rpm
N=$(stat -c %s "$F")
curl -sk -u <user> -H "Content-Type: application/octet-stream" -H "Content-Range: 0-$((N-1))/$N" \
  -X POST https://<bigip>/mgmt/shared/file-transfer/uploads/$F --data-binary @"$F"
```

Install it:

```sh
curl -sk -u <user> -H "Content-Type: application/json" -X POST \
  https://<bigip>/mgmt/shared/iapp/package-management-tasks \
  -d '{"operation":"INSTALL","packageFilePath":"/var/config/rest/downloads/lxtools-template-builder-1.0.0-0.noarch.rpm"}'
```

### Open the builder in the F5 GUI

1. Log in to the BIG-IP web UI.
2. Go to **iApps > Application Services > Applications LX**.
3. Click **LXTools Template Builder**. The builder opens inside the BIG-IP UI.

The builder is only reachable after you log in to the BIG-IP UI.

To uninstall, uninstall the package `lxtools-template-builder-1.0.0-0.noarch`. Uninstalling leaves the Applications LX entry in place, and a reinstall reuses it.


## Notes

- The worker at `/mgmt/shared/lxtools/template-builder` only registers the Applications LX entry and reports its status. It does not read or change FAST templates, iApps or AS3 declarations.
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
  --define "main $PWD" --define "_topdir $PWD/build" lxtools-template-builder.spec
```

## License

MIT. See [LICENSE](LICENSE).

Copyright (c) 2026 Markus Jupe.

## Disclaimer

F5, BIG-IP, TMOS, FAST and AS3 are trademarks of F5, Inc. This project has no connection to F5, Inc. The built-in templates are F5 templates under the Apache License 2.0; see the notice in the builder. They replace neither the F5 documentation nor F5 Support.
