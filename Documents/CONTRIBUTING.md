# Contributing to Cortex

Thank you for your interest in contributing to Cortex! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing](#testing)
- [Documentation](#documentation)
- [Community](#community)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors, regardless of experience level, background, or identity.

### Expected Behavior

- Be respectful and considerate in all communications
- Provide constructive feedback
- Accept constructive criticism gracefully
- Focus on what is best for the project and community
- Show empathy towards other community members

### Unacceptable Behavior

- Harassment, discrimination, or offensive comments
- Trolling or insulting remarks
- Personal or political attacks
- Publishing others' private information without permission
- Any conduct that would be deemed inappropriate in a professional setting

---

## Getting Started

### Prerequisites

Ensure you have the following installed:

**Backend Development**:
- Python 3.8 or higher
- pip package manager
- Virtual environment tool (venv or virtualenv)

**Frontend Development (React)**:
- Node.js 16 or higher
- npm or yarn

**Frontend Development (Flutter)**:
- Flutter 3.0 or higher
- Dart SDK
- Android Studio or Xcode (for mobile development)

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:

```bash
git clone https://github.com/YOUR_USERNAME/cortex.git
cd cortex
```

3. Add the upstream repository:

```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/cortex.git
```

### Development Setup

**Backend Setup**:

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
pip install -r requirements-dev.txt  # Development dependencies
```

**Frontend Setup (React)**:

```bash
cd frontend-react
npm install
```

**Frontend Setup (Flutter)**:

```bash
cd frontend-flutter
flutter pub get
```

---

## Development Workflow

### 1. Create a Branch

Always create a new branch for your work:

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/issue-description
```

**Branch Naming Convention**:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Adding or updating tests
- `chore/` - Maintenance tasks

### 2. Make Your Changes

- Write clean, readable code
- Follow the coding standards (see below)
- Add tests for new functionality
- Update documentation as needed

### 3. Test Your Changes

Before committing, ensure:

```bash
# Backend tests
cd backend
pytest

# Frontend tests (React)
cd frontend-react
npm test

# Frontend tests (Flutter)
cd frontend-flutter
flutter test
```

### 4. Commit Your Changes

Follow the commit guidelines (see below) and commit:

```bash
git add .
git commit -m "feat: add streaming parser for thought blocks"
```

### 5. Keep Your Branch Updated

Regularly sync with the upstream repository:

```bash
git fetch upstream
git rebase upstream/main
```

### 6. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

---

## Project Structure

```
cortex/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py           # FastAPI application
│   │   ├── streaming.py      # Streaming logic
│   │   ├── llm_client.py     # LLM API integration
│   │   └── models.py         # Data models
│   ├── tests/
│   ├── requirements.txt
│   └── requirements-dev.txt
├── frontend-react/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── services/         # API services
│   │   ├── utils/            # Utility functions
│   │   └── App.js
│   └── package.json
├── frontend-flutter/
│   ├── lib/
│   │   ├── screens/
│   │   ├── widgets/
│   │   ├── services/
│   │   └── main.dart
│   └── pubspec.yaml
├── docs/
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Coding Standards

### Python (Backend)

- Follow [PEP 8](https://pep8.org/) style guide
- Use type hints where appropriate
- Maximum line length: 100 characters
- Use meaningful variable and function names
- Write docstrings for all public functions and classes

**Example**:

```python
from typing import AsyncGenerator

async def stream_llm_response(
    prompt: str,
    model: str = "gpt-4"
) -> AsyncGenerator[str, None]:
    """
    Stream LLM response token by token.
    
    Args:
        prompt: User input prompt
        model: LLM model identifier
        
    Yields:
        Individual tokens from the LLM response
    """
    # Implementation
    pass
```

**Linting**:

```bash
# Install development tools
pip install black flake8 mypy

# Format code
black .

# Check style
flake8 .

# Type checking
mypy .
```

### JavaScript/React (Frontend)

- Follow [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript)
- Use functional components with hooks
- Use meaningful component and variable names
- Keep components small and focused

**Example**:

```javascript
import React, { useState, useEffect } from 'react';

/**
 * StreamParser component handles real-time token parsing
 * @param {Object} props - Component props
 * @param {string} props.streamUrl - SSE endpoint URL
 */
const StreamParser = ({ streamUrl }) => {
  const [thoughtBuffer, setThoughtBuffer] = useState('');
  const [answerBuffer, setAnswerBuffer] = useState('');
  
  // Implementation
  
  return (
    // JSX
  );
};
```

**Linting**:

```bash
npm run lint
npm run format
```

### Dart/Flutter (Frontend)

- Follow [Effective Dart](https://dart.dev/guides/language/effective-dart) guidelines
- Use meaningful widget and variable names
- Keep widget tree shallow when possible
- Use const constructors where applicable

**Linting**:

```bash
flutter analyze
dart format .
```

---

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```bash
feat(backend): add support for Claude 3.5 Sonnet

- Implement Claude API client
- Add streaming response handler
- Update system prompt for tag protocol

Closes #123
```

```bash
fix(parser): handle unclosed thinking tags

Added fallback logic when LLM forgets to close </thinking> tag.
```

```bash
docs(readme): update installation instructions
```

---

## Pull Request Process

### Before Submitting

- [ ] Code follows the project's coding standards
- [ ] All tests pass locally
- [ ] New tests added for new functionality
- [ ] Documentation updated (if applicable)
- [ ] Commit messages follow the convention
- [ ] Branch is up to date with main

### PR Template

When creating a PR, include:

**Description**:
- What changes does this PR introduce?
- Why is this change needed?

**Type of Change**:
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

**Testing**:
- How has this been tested?
- What test cases were added?

**Screenshots** (if applicable):
- Before/After screenshots for UI changes

**Related Issues**:
- Closes #issue_number

### Review Process

1. At least one maintainer must review and approve your PR
2. All automated checks must pass
3. Address any requested changes
4. Once approved, a maintainer will merge your PR

### After Merging

- Delete your feature branch
- Update your local main branch:

```bash
git checkout main
git pull upstream main
```

---

## Testing

### Backend Testing

We use pytest for backend testing.

**Run all tests**:
```bash
cd backend
pytest
```

**Run specific test**:
```bash
pytest tests/test_streaming.py
```

**With coverage**:
```bash
pytest --cov=app tests/
```

### Frontend Testing (React)

We use Jest and React Testing Library.

**Run all tests**:
```bash
cd frontend-react
npm test
```

**With coverage**:
```bash
npm test -- --coverage
```

### Frontend Testing (Flutter)

We use Flutter's built-in testing framework.

**Run all tests**:
```bash
cd frontend-flutter
flutter test
```

**Widget tests**:
```bash
flutter test test/widget_test.dart
```

---

## Documentation

### Code Documentation

- Add inline comments for complex logic
- Write comprehensive docstrings/JSDoc
- Keep README.md updated with new features

### API Documentation

- Document all API endpoints
- Include request/response examples
- Update OpenAPI/Swagger specs

### User Documentation

- Add tutorials for new features
- Update user guides
- Include screenshots/GIFs for UI changes

---

## Community

### Getting Help

- **GitHub Issues**: For bug reports and feature requests
- **Discussions**: For questions and general discussion
- **Discord/Slack**: [Link to community chat]

### Recognition

Contributors will be recognized in:
- README.md Contributors section
- Release notes
- Project documentation

---

## Questions?

If you have questions about contributing, please:
1. Check existing documentation
2. Search closed issues
3. Ask in GitHub Discussions
4. Reach out to maintainers

**Thank you for contributing to Cortex!** 🎉