# Contributing to ZK Age Verification

Thank you for your interest in contributing to the ZK Age Verification project! This document provides guidelines and information for contributors.

## 🤝 How to Contribute

### Reporting Issues

1. **Check existing issues** first to avoid duplicates
2. **Use the issue template** when creating new issues
3. **Provide detailed information** including:
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, browser, Node.js version)
   - Screenshots or logs if applicable

### Submitting Pull Requests

1. **Fork the repository** and create a new branch
2. **Make your changes** following the coding standards
3. **Add tests** for new functionality
4. **Update documentation** if needed
5. **Run all tests** to ensure nothing breaks
6. **Submit a pull request** with a clear description

## 🛠️ Development Setup

### Prerequisites
- Node.js 16+ 
- npm 8+
- Git
- MetaMask browser extension

### Local Development

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/zk-age-verification.git
cd zk-age-verification

# Install dependencies
npm run setup

# Start development servers
npm run dev
```

### Circuit Development

```bash
cd circuits
npm install

# Compile circuits
npm run compile

# Setup trusted ceremony (only needed once)
npm run setup

# Test proof generation
npm run generate-proof

# Test proof verification  
npm run verify-proof
```

### Smart Contract Development

```bash
cd contracts
npm install

# Compile contracts
npm run compile

# Deploy to local network
npm run deploy:localhost

# Run tests
npm test
```

## 📝 Coding Standards

### TypeScript/JavaScript
- Use TypeScript for type safety
- Follow ESLint configuration
- Use meaningful variable names
- Add JSDoc comments for functions
- Prefer async/await over promises

### Circom Circuits
- Use clear signal names
- Add comments explaining complex logic
- Follow constraint minimization practices
- Test with various input combinations

### Smart Contracts
- Follow OpenZeppelin security patterns
- Use NatSpec documentation
- Implement proper access controls
- Add comprehensive tests

## 🧪 Testing

### Running Tests

```bash
# All tests
npm test

# Circuit tests
cd circuits && npm test

# Contract tests  
cd contracts && npm test

# Frontend tests
cd frontend && npm test

# Backend tests
cd backend && npm test
```

### Writing Tests

- **Unit tests** for individual functions
- **Integration tests** for component interactions
- **End-to-end tests** for full workflows
- **Security tests** for smart contracts

## 🔒 Security Considerations

### Zero-Knowledge Proofs
- Validate all circuit constraints
- Test with edge case inputs
- Ensure no information leakage
- Review trusted setup parameters

### Smart Contracts
- Follow security best practices
- Implement reentrancy protection
- Validate all input parameters
- Use established patterns

### Backend Security
- Sanitize all user inputs
- Implement rate limiting
- Secure file upload handling
- Use HTTPS in production

## 📋 Pull Request Checklist

- [ ] Code follows project style guidelines
- [ ] Self-review of code completed
- [ ] Tests added for new functionality
- [ ] All tests pass locally
- [ ] Documentation updated
- [ ] No merge conflicts
- [ ] Clear commit messages
- [ ] Issue linked if applicable

## 🏷️ Commit Message Guidelines

Use conventional commit format:

```
type(scope): description

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(circuits): add age verification circuit
fix(backend): resolve OCR processing bug
docs(readme): update installation instructions
```

## 🚀 Release Process

1. **Version bump** in package.json files
2. **Update CHANGELOG.md**
3. **Create release branch**
4. **Run full test suite**
5. **Deploy to staging**
6. **Create GitHub release**
7. **Deploy to production**

## 💬 Getting Help

- **GitHub Issues** for bug reports and feature requests
- **Discussions** for questions and community support
- **Email** rudranshg07@gmail.com for security concerns

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 🙏 Recognition

Contributors will be recognized in:
- README.md contributors section
- CHANGELOG.md for major contributions
- GitHub contributors graph

Thank you for helping make ZK Age Verification better! 🎉