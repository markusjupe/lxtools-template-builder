# Security Policy

## Supported versions

Only the latest release is supported. Fixes go into the newest version; older versions are not patched.

| Version | Supported |
| ------- | --------- |
| 1.0.0-9 (latest) | Yes |
| older | No |

## Reporting a vulnerability

Please do not report security issues in public GitHub issues or pull requests.

Report them privately through GitHub: open the **Security** tab of this repository and choose **Report a vulnerability**. Include:

- the version (shown in the About dialog or the RPM name),
- the steps to reproduce,
- the expected and actual behaviour,
- the impact you see.

You can expect an acknowledgement within a few days. Confirmed issues are fixed in a new release, and the advisory credits the reporter unless you ask otherwise.

## Scope

LXTools Template Builder runs in the browser and, as an Applications LX package, registers one entry on the BIG-IP. It does not read or change the BIG-IP configuration and does not deploy templates. Issues in F5 FAST, AS3 or BIG-IP itself belong to F5.

This is a community tool for lab and debug use. Test every template on a lab BIG-IP before use.
