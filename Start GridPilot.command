#!/bin/bash
# Double-click launcher for macOS / Linux.
# macOS: if double-clicking does nothing, run once in Terminal:
#   chmod +x "Start GridPilot.command"

cd "$(dirname "$0")" || exit 1

echo
echo "  =========================================="
echo "    GridPilot AI - starting up"
echo "  =========================================="
echo

# --- Check that Node.js is installed --------------------------------
if ! command -v node >/dev/null 2>&1; then
  echo "  [!] Node.js is not installed on this computer."
  echo
  echo "  GridPilot needs Node.js to run. To install it:"
  echo
  echo "    1. Go to  https://nodejs.org"
  echo "    2. Download the \"LTS\" version"
  echo "    3. Run the installer, accepting the defaults"
  echo "    4. Double-click this file again"
  echo
  read -n 1 -s -r -p "  Press any key to close this window."
  echo
  exit 1
fi

# --- Install dependencies the first time only -----------------------
if [ ! -d "node_modules" ]; then
  echo "  First time setup - installing the app's components."
  echo "  This takes a minute or two, and only happens once."
  echo
  if ! npm install; then
    echo
    echo "  [!] Setup failed. Check your internet connection and try again."
    echo
    read -n 1 -s -r -p "  Press any key to close this window."
    echo
    exit 1
  fi
  echo
  echo "  Setup complete."
  echo
fi

echo "  Starting the app - your browser will open automatically."
echo
echo "  Leave this window open while you use GridPilot."
echo "  To stop the app, close this window or press Ctrl+C."
echo

npm start

echo
echo "  The app has stopped."
echo
read -n 1 -s -r -p "  Press any key to close this window."
echo
