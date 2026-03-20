#!/bin/bash
echo ""
echo " EC Motor Selection Tool — FREE (No Python needed)"
echo " ==================================================="

if ! command -v node &>/dev/null; then
    echo " ERROR: Node.js not installed. Download from https://nodejs.org"
    exit 1
fi

if [ ! -d "node_modules" ]; then
    echo " Installing dependencies..."
    npm install
fi

echo ""
echo " Starting server..."
echo " Open: http://localhost:3000"
echo ""
node server.js
