#!/bin/sh
# Entry point for roost-desk: fetches the real installer from the roost-desk repository and runs it,
# passing along any arguments (e.g. a path to a binary). The installer itself lives in that repository.
#
#   curl -fsSL https://<this-site>/roost-desk/install.sh | sudo sh
#   curl -fsSL https://<this-site>/roost-desk/install.sh | sudo ROOST_REF=<branch> sh
set -eu

ref=${ROOST_REF:-main}
url=https://raw.githubusercontent.com/seagullhq/roost-desk/$ref/install.sh

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

curl -fsSL --proto '=https' --retry 3 -o "$tmp/install.sh" "$url" || {
	echo "error: cannot download the installer: $url" >&2
	exit 1
}
sh "$tmp/install.sh" "$@"
