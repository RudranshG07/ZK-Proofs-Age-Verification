#!/bin/bash

echo "🚀 Setting up ZK Age Verification System..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Setup circuits
echo "🔧 Setting up ZK circuits..."
cd circuits
npm install
echo "⚡ Compiling circuits (this may take a while)..."
if command -v circom &> /dev/null; then
    npm run compile
    echo "🔑 Setting up trusted ceremony..."
    npm run setup
else
    echo "⚠️  Circom not found. Please install circom manually:"
    echo "   git clone https://github.com/iden3/circom.git"
    echo "   cd circom && cargo build --release"
    echo "   sudo mv target/release/circom /usr/local/bin/"
fi
cd ..

# Setup contracts
echo "📜 Setting up smart contracts..."
cd contracts
npm install
npm run compile
cd ..

# Setup backend
echo "🔧 Setting up backend..."
cd backend
npm install
cd ..

# Setup frontend
echo "🎨 Setting up frontend..."
cd frontend
npm install
cd ..

echo ""
echo "✅ Setup complete! 🎉"
echo ""
echo "🚀 Quick start commands:"
echo "   npm run dev          # Start development servers"
echo "   npm run start:backend # Start backend only"
echo "   npm run start:frontend # Start frontend only"
echo ""
echo "📋 Next steps:"
echo "1. Install MetaMask browser extension"
echo "2. Run 'npm run dev' to start development"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "🔗 For more information, see README.md"