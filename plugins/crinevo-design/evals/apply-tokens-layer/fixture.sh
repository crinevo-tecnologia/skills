#!/usr/bin/env bash
# Copies the sample app into the empty workspace of the run.
set -euo pipefail
cp -R "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/resources/." .
