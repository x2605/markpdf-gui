#!/bin/bash
# MarkPDF Build Script
# Increments build number and builds the application

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
VERSION_FILE="$SCRIPT_DIR/version.json"

# Parse arguments
DEV=false
NO_INCREMENT=false

for arg in "$@"; do
    case $arg in
        --dev|-d)
            DEV=true
            ;;
        --no-increment|-n)
            NO_INCREMENT=true
            ;;
    esac
done

# Read version from JSON
major=$(grep -o '"major": *[0-9]*' "$VERSION_FILE" | grep -o '[0-9]*')
minor=$(grep -o '"minor": *[0-9]*' "$VERSION_FILE" | grep -o '[0-9]*')
patch=$(grep -o '"patch": *[0-9]*' "$VERSION_FILE" | grep -o '[0-9]*')
build=$(grep -o '"build": *[0-9]*' "$VERSION_FILE" | grep -o '[0-9]*')

# Increment build number
if [ "$NO_INCREMENT" = false ]; then
    build=$((build + 1))
    cat > "$VERSION_FILE" << EOF
{
  "major": $major,
  "minor": $minor,
  "patch": $patch,
  "build": $build
}
EOF
    echo -e "\033[32mBuild number incremented to $build\033[0m"
fi

VERSION_STRING="$major.$minor.$patch.$build"
echo -e "\033[36mBuilding MarkPDF v$VERSION_STRING\033[0m"

# Update wails.json productVersion
sed -i "s/\"productVersion\": \"[^\"]*\"/\"productVersion\": \"$VERSION_STRING\"/" "$SCRIPT_DIR/wails.json"

# Build flags
LDFLAGS="-X 'main.versionMajor=$major' -X 'main.versionMinor=$minor' -X 'main.versionPatch=$patch' -X 'main.versionBuild=$build'"

if [ "$DEV" = true ]; then
    echo -e "\033[33mStarting development server...\033[0m"
    wails dev -ldflags "$LDFLAGS"
else
    echo -e "\033[33mBuilding production binary...\033[0m"
    wails build -ldflags "$LDFLAGS"
    echo -e "\033[32mBuild complete: build/bin/markpdf-gui.exe\033[0m"
fi
