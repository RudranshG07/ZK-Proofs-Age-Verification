# ZK Age Verification System

A comprehensive zero-knowledge proof system for privacy-preserving age verification using official documents. This project demonstrates advanced ZK-SNARK implementation with document processing, smart contract verification, and a full-stack web application.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend       │    │   Blockchain    │
│   (React)       │◄──►│   (Node.js)      │    │   (Ethereum)    │
│                 │    │                  │    │                 │
│ • Document      │    │ • OCR Processing │    │ • Smart         │
│   Upload        │    │ • ZK Proof Gen   │    │   Contracts     │
│ • Proof Display │    │ • Image Analysis │    │ • Verification  │
│ • Verification  │    │ • API Endpoints  │    │ • On-chain     │
│   Interface     │    │                  │    │   Storage       │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌──────────────────┐
                    │   ZK Circuits    │
                    │   (Circom)       │
                    │                  │
                    │ • Age Calculation│
                    │ • Range Proofs   │
                    │ • Commitments    │
                    │ • Groth16        │
                    └──────────────────┘
```

## ✨ Features

### Privacy-First Design
- **Zero-Knowledge Proofs**: Prove age without revealing birth date
- **Document Privacy**: Original documents never stored or transmitted
- **Local Processing**: OCR and sensitive operations happen client-side
- **Cryptographic Commitments**: Binding but concealing proof elements

### Advanced ZK Implementation
- **Circom Circuits**: Custom circuits for age verification logic
- **Groth16 SNARKs**: Production-ready proof system
- **Range Constraints**: Mathematical verification of age calculations
- **Poseidon Hashing**: ZK-friendly commitment generation

### Document Processing
- **OCR Technology**: Automatic text extraction from government IDs
- **Multi-format Support**: JPG, PNG, PDF documents
- **Smart Parsing**: Intelligent birth date recognition
- **Document Validation**: Authenticity checks and confidence scoring

### Full-Stack Implementation
- **React Frontend**: Modern UI with drag-and-drop upload
- **Node.js Backend**: RESTful API with Express
- **Smart Contracts**: Ethereum-based verification
- **MetaMask Integration**: Seamless wallet connectivity

## 🚀 Quick Start

### Prerequisites
```bash
node >= 16.0.0
npm >= 8.0.0
MetaMask browser extension
```

### Installation
```bash
# Clone the repository
git clone https://github.com/rudranshg07/zk-age-verification
cd zk-age-verification

# Install all dependencies
npm run setup

# Start development servers
npm run dev
```

### Setup ZK Circuits
```bash
cd circuits
npm install
npm run compile
npm run setup
```

### Deploy Smart Contracts
```bash
cd contracts
npm install
npm run compile
npm run deploy:localhost
```

## 📖 Usage Guide

### For Users (Age Verification)

1. **Connect Wallet**
   - Open the application
   - Click "Connect MetaMask"
   - Approve the connection

2. **Upload Document**
   - Drag and drop your government ID
   - Supported: Driver's License, Passport, ID Card, Birth Certificate
   - Wait for OCR processing

3. **Generate Proof**
   - Review extracted birth date
   - Select minimum age requirement
   - Generate zero-knowledge proof
   - Proof generated without revealing personal data

4. **Share Verification**
   - Copy the generated proof JSON
   - Share with verifiers
   - Your actual birth date remains private

### For Verifiers

1. **Switch to Verifier Mode**
   - Toggle to "Verifier Mode"
   - Paste the received proof JSON

2. **Verify Proof**
   - Click "Verify Proof"
   - Get instant cryptographic verification
   - See age requirement result without personal data

## 🔧 Technical Implementation

### ZK Circuit Design (`circuits/age_verification.circom`)

```circom
template AgeVerification() {
    signal input birthYear;
    signal input birthMonth; 
    signal input birthDay;
    signal input currentYear;
    signal input currentMonth;
    signal input currentDay;
    signal input minAge;
    signal input salt;
    
    signal output isValid;
    signal output commitment;
    
    // Age calculation with month/day precision
    // Range constraints and validation
    // Commitment generation with Poseidon hash
}
```

### Smart Contract (`contracts/AgeVerifier.sol`)

```solidity
contract AgeVerifier {
    struct VerificationRequest {
        address requester;
        uint256 timestamp;
        bool verified;
        uint256 commitment;
    }
    
    function requestVerification(
        uint[2] memory _pA,
        uint[2][2] memory _pB, 
        uint[2] memory _pC,
        uint[2] memory _publicSignals
    ) external payable returns (uint256);
}
```

### API Endpoints (`backend/server.js`)

```javascript
POST /api/upload-document     // Document upload and OCR
POST /api/generate-proof      // ZK proof generation
POST /api/verify-proof        // Proof verification
GET  /api/health             // Service health check
```

## 🛡️ Security Features

### Privacy Protection
- **No PII Storage**: Personal information never persists
- **Local OCR**: Document processing happens locally
- **Encrypted Transport**: All communications use HTTPS
- **Temporary Files**: Uploaded documents auto-deleted

### Cryptographic Security
- **Groth16 SNARKs**: Production-proven zero-knowledge system
- **Trusted Setup**: Secure ceremony for circuit parameters
- **Commitment Schemes**: Cryptographically binding proofs
- **Range Proofs**: Mathematical verification of constraints

### Smart Contract Security
- **ReentrancyGuard**: Protection against reentrancy attacks
- **Access Controls**: Owner-only administrative functions
- **Input Validation**: Comprehensive parameter checking
- **Gas Optimization**: Efficient contract execution

## 🧪 Testing

### Circuit Testing
```bash
cd circuits
npm test
node generate_proof.js 1995 3 15 18
node verify_proof.js
```

### Smart Contract Testing
```bash
cd contracts
npm test
npm run deploy:localhost
```

### Integration Testing
```bash
npm run test
```

## 📦 Deployment

### Local Development
```bash
npm run dev
# Backend: http://localhost:3001
# Frontend: http://localhost:3000
```

### Production Deployment
```bash
# Deploy to Sepolia testnet
cd contracts
npm run deploy:sepolia

# Build frontend
cd frontend
npm run build

# Deploy to Vercel/Netlify
```

## 🏛️ Project Structure

```
zk-age-verification/
├── circuits/                 # Circom ZK circuits
│   ├── age_verification.circom
│   ├── generate_proof.js
│   └── verify_proof.js
├── contracts/               # Smart contracts
│   ├── contracts/
│   │   ├── AgeVerifier.sol
│   │   └── verifier.sol
│   └── scripts/deploy.js
├── backend/                # Node.js API server
│   └── server.js
├── frontend/               # React application
│   ├── src/
│   │   ├── components/
│   │   ├── App.tsx
│   │   └── App.css
│   └── public/
└── scripts/               # Deployment scripts
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add comprehensive tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🔗 Links

- **Live Demo**: [zk-age-verification.vercel.app](https://zk-age-verification.vercel.app)
- **Documentation**: [docs.zk-age-verification.com](https://docs.zk-age-verification.com)
- **GitHub**: [github.com/rudranshg07/zk-age-verification](https://github.com/rudranshg07/zk-age-verification)

## 👨‍💻 Author

**Rudransh Garewal**
- GitHub: [@rudranshg07](https://github.com/rudranshg07)
- Email: rudranshg07@gmail.com

---

Built with ❤️ using Zero-Knowledge Proofs for a privacy-preserving future.