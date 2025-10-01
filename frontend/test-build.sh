#!/bin/bash

# Frontend Build Test Script
# This script tests if the frontend can build successfully

set -e

echo "🧪 Testing Frontend Build..."
echo "=============================="

# Check if we're in the frontend directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the frontend directory."
    exit 1
fi

# Check Node.js version
echo "🔍 Checking Node.js version..."
node --version
npm --version

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Test build
echo "🔨 Testing build..."
npm run build

# Check if build output exists
if [ -d "dist" ]; then
    echo "✅ Build successful! dist/ directory created."
    echo "📁 Build contents:"
    ls -la dist/
else
    echo "❌ Build failed! dist/ directory not found."
    exit 1
fi

echo ""
echo "🎉 Frontend build test completed successfully!"
echo "✅ All dependencies installed"
echo "✅ Build completed"
echo "✅ Output directory created"
