#!/bin/bash
# KickstartX Challenge - Run when ready
# Usage: ./run.sh <challenge_page_url>
#    or: ./run.sh --images imgs.json --sentences sents.json

set -e
cd "$(dirname "$0")"

# Load API key
export $(grep -v '^#' .env | xargs)

echo "=== KickstartX Solver ==="
echo "API key: SET"
echo ""

python3 scrape_and_solve.py "$@"
