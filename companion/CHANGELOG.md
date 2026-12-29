# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Inputs and outputs can come from variables.
- Hostnames can be used as the address.
- The connection log shows a warning when the matrix reports an error.

### Changed

- Moved to the current Companion module API.
- Removed the settings that logged all received data.

### Fixed

- The mute feedback could stay on because the module missed the audio part of the status.
- The state could be missed when a status message arrived in parts.

## [1.0.0]

- Last release for Companion 2.
