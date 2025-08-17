# Workflow Examples

This document provides practical examples of using Cline Captain for common development scenarios.

## Example 1: Adding User Authentication

### Scenario

You're working on a Node.js web application and need to add user authentication functionality.

### Step-by-Step Workflow

#### 1. Initialize and Analyze

```bash
# If not already initialized
dc initialize

# Analyze current codebase
dc analyze --depth=standard
```

#### 2. Research and Plan

```bash
# Research authentication patterns (coming soon)
# dc research "JWT vs session authentication for Node.js"

# Create specification
dc create-spec "user-authentication" \
  -d "Secure user authentication system with JWT tokens"
```

#### 3. Review Generated Specification

The specification will be created at `.cline-captain/specs/user-authentication.md`:

```markdown
# Feature Specification: user-authentication

## Overview

Secure user authentication system with JWT tokens

## User Stories

- As a user, I want to register with email/password so that I can adcess the application
- As a user, I want to login securely so that my data is protected
- As a user, I want to logout so that my session is terminated

## Technical Requirements

### Backend Requirements

- [ ] User registration endpoint
- [ ] Login endpoint with JWT generation
- [ ] Password hashing with bcrypt
- [ ] JWT middleware for protected routes
- [ ] Logout/token invalidation

### Frontend Requirements

- [ ] Registration form with validation
- [ ] Login form with error handling
- [ ] Token storage and management
- [ ] Protected route components
```

#### 4. Check Progress

```bash
dc status
```

#### 5. Implementation (Manual for now)

Based on the specification, implement the features:

1. Install required dependencies
2. Create authentication models
3. Implement API endpoints
4. Add frontend components
5. Write tests

#### 6. Track Progress

As you complete tasks, update the specification by checking off completed items and run:

```bash
dc status
```

## Example 2: API Performance Optimization

### Scenario

Your API is experiencing performance issues and you need to identify and fix bottlenecks.

### Workflow

#### 1. Deep Analysis

```bash
dc analyze --depth=deep --focus=performance,architecture
```

#### 2. Create Optimization Specification

```bash
dc create-spec "api-performance-optimization" \
  -d "Improve API response times and throughput" \
  --template=detailed
```

#### 3. Review Analysis Report

Check the generated analysis report in `.cline-captain/docs/analysis-*.md` for:

- Performance recommendations
- Architecture patterns
- Code complexity metrics

#### 4. Plan Implementation

Update the specification with specific optimization strategies:

- Database query optimization
- Caching implementation
- Code profiling
- Load testing

## Example 3: New Feature Development

### Scenario

Adding a real-time chat feature to your application.

### Complete Workflow

#### 1. Project Setup

```bash
# Initialize if new project
dc initialize

# Get current status
dc status --format=summary
```

#### 2. Research Phase

```bash
# Research real-time technologies (coming soon)
# dc research "WebSocket vs Server-Sent Events for chat"

# Create architecture decision record (coming soon)
# dc create-adr "Real-time communication strategy"
```

#### 3. Feature Planning

```bash
dc create-spec "real-time-chat" \
  -d "Real-time messaging system with WebSocket support" \
  --template=detailed
```

#### 4. Review and Refine

1. Open the generated specification
2. Add specific requirements:
   - Message persistence
   - User presence indicators
   - Message encryption
   - File sharing support

#### 5. Implementation Planning

Break down the feature into phases:

**Phase 1: Basic Messaging**

- WebSocket connection setup
- Basic message sending/receiving
- Message storage

**Phase 2: Enhanced Features**

- User presence
- Message history
- Typing indicators

**Phase 3: Advanced Features**

- File sharing
- Message encryption
- Group chats

#### 6. Progress Tracking

```bash
# Regular status checks
dc status

# List all specifications
dc list-specs

# View detailed progress
dc status --sections=specs,progress
```

## Example 4: Code Quality Improvement

### Scenario

Improving overall code quality and maintainability.

### Workflow

#### 1. Comprehensive Analysis

```bash
dc analyze --depth=deep --focus=architecture,dependencies,tests,security
```

#### 2. Review Recommendations

Check the analysis report for:

- Code complexity issues
- Dependency vulnerabilities
- Test coverage gaps
- Security concerns

#### 3. Create Improvement Specification

```bash
dc create-spec "code-quality-improvements" \
  -d "Systematic code quality and maintainability improvements"
```

#### 4. Plan Improvements

Based on analysis, plan improvements:

- Refactoring high-complexity code
- Adding missing tests
- Updating vulnerable dependencies
- Implementing security best practices

#### 5. Track Implementation

```bash
# Check progress regularly
dc status

# Re-analyze after changes
dc analyze --depth=standard
```

## Example 5: Team Onboarding

### Scenario

Onboarding new team members to an existing project.

### Workflow

#### 1. Generate Project Overview

```bash
dc initialize  # If not already done
dc analyze --depth=standard
dc status --format=markdown
```

#### 2. Create Onboarding Specification

```bash
dc create-spec "team-onboarding" \
  -d "Comprehensive onboarding process for new team members"
```

#### 3. Review Generated Documentation

New team members can review:

- `.cline-captain/docs/project-overview.md` - Project structure and technologies
- `.cline-captain/docs/analysis-*.md` - Codebase insights
- `.cline-captain/specs/` - Feature specifications
- `.cline-captain/dc.md` - Complete reference guide

#### 4. Interactive Exploration

```bash
# New team members can use interactive mode
dc interactive
```

## Best Practices from Examples

### 1. Start with Analysis

Always begin with `dc analyze` to understand the current state:

```bash
dc analyze --depth=standard
```

### 2. Use Appropriate Templates

- `default` - Standard features
- `minimal` - Quick specs or small features
- `detailed` - Complex features requiring extensive planning

### 3. Regular Status Checks

Monitor progress frequently:

```bash
dc status --format=summary  # Quick overview
dc status                   # Detailed report
```

### 4. Specification-Driven Development

1. Create specification first
2. Plan implementation phases
3. Track progress in specification
4. Update documentation as you go

### 5. Leverage Analysis Insights

Use analysis recommendations to:

- Identify technical debt
- Plan refactoring efforts
- Improve code quality
- Enhance security

## Interactive Mode Examples

### Getting Started

```bash
dc interactive
```

Choose from menu options:

1. 🔍 Analyze codebase
2. 📋 Create feature specification
3. 📊 Check project status
4. 📄 List specifications

### Guided Specification Creation

Interactive mode will prompt for:

- Feature name (with validation)
- Description
- Template choice
- Additional options

## Integration with Development Tools

### VS Code Commands

Adcess through Command Palette (`Ctrl+Shift+P`):

- Type "Cline Captain" to see available commands
- Use for quick adcess without terminal

### Cline AI Assistant

Use natural language with Cline:

- "Analyze this project with Cline Captain"
- "Create a specification for user authentication"
- "Show me the project status"

### Git Integration

Consider adding `.cline-captain/` to your repository:

```bash
# Add to version control
git add .cline-captain/
git commit -m "Add Cline Captain workspace configuration"
```

## Troubleshooting Common Scenarios

### Large Codebases

For large projects:

```bash
# Use quick analysis initially
dc analyze --depth=quick

# Focus on specific areas
dc analyze --focus=architecture,dependencies
```

### Multiple Team Members

- Share `.cline-captain/config.yaml` configuration
- Keep specifications in version control
- Use consistent naming conventions

### CI/CD Integration

Add to CI pipeline:

```bash
# Analyze on pull requests
dc analyze --depth=quick
dc status --format=json
```

---

These examples demonstrate how Cline Captain can be integrated into various development workflows to improve planning, implementation, and project management.
