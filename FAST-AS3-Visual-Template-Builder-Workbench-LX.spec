Summary: F5 BIG-IP FAST (AS3) Visual Template Builder - iApps LX package (builder UI + iControl LX worker)
Name: FAST-AS3-Visual-Template-Builder-Workbench-LX
Version: 1.0.0
Release: 8
BuildArch: noarch
Group: Development/Tools
License: MIT
Packager: Markus Jupe

%define IAPP_INSTALL_DIR /var/config/rest/iapps/%{name}
%define _binary_payload w9.gzdio
%define _source_payload w9.gzdio
%define __os_install_post %{nil}

%description
Browser-based visual builder for F5 BIG-IP FAST (AS3) templates: drag and drop
blocks, expose form fields, validate, and export the FAST template (YAML),
the rendered AS3 declaration or a template set (.zip).
Installed as an iControl LX / Applications LX package on BIG-IP. Includes an
iControl LX worker at /mgmt/shared/FAST-AS3-Visual-Template-Builder-Workbench-LX for
Applications LX registration.

%prep
rm -rf %{_builddir}/%{name}-%{version}
mkdir -p %{_builddir}/%{name}-%{version}
cp -r %{main}/src/* %{_builddir}/%{name}-%{version}/

%install
rm -rf $RPM_BUILD_ROOT
mkdir -p $RPM_BUILD_ROOT%{IAPP_INSTALL_DIR}
cp -r %{_builddir}/%{name}-%{version}/* $RPM_BUILD_ROOT%{IAPP_INSTALL_DIR}/

%clean
rm -rf $RPM_BUILD_ROOT

%files
%defattr(-,restnoded,restnoded)
%{IAPP_INSTALL_DIR}
