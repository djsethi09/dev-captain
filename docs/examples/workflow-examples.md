# Workflow Examples

This document provides practical examples of using Dev Captain for common development scenarios.

## Example 1: Adding User Authentication

### Scenario

You're working on a Node.js web application and need to add user authentication functionality.

### Step-by-Step Workflow

#### 1. Initialize and Analyze

```bash
# If not already initialized
dj initialize

# Analyze current codebase
dj analyze --depth=standard
```

#### 2. Research and Plan

```bash
# Research authentication patterns (coming soon)
# dj research "JWT vs session authentication for Node.js"

# Create specification
dj create-spec "user-authentication" \
  -d "Secure user authentication system with JWT tokens"
```

#### 3. Review Generated Specification

The specification will be created at `.dev-jaanu/specs/user-authentication.md`:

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
dj status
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
dj status
```

## Example 2: API Performance Optimization

### Scenario

Your API is experiencing performance issues and you need to identify and fix bottlenecks.

### Workflow

#### 1. Deep Analysis

```bash
dj analyze --depth=deep --focus=performance,architecture
```

#### 2. Create Optimization Specification

```bash
dj create-spec "api-performance-optimization" \
  -d "Improve API response times and throughput" \
  --template=detailed
```

#### 3. Review Analysis Report

Check the generated analysis report in `.dev-jaanu/docs/analysis-*.md` for:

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
dj initialize

# Get current status
dj status --format=summary
```

#### 2. Research Phase

```bash
# Research real-time technologies (coming soon)
# dj research "WebSocket vs Server-Sent Events for chat"

# Create architecture decision record (coming soon)
# dj create-adr "Real-time communication strategy"
```

#### 3. Feature Planning

```bash
dj create-spec "real-time-chat" \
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
dj status

# List all specifications
dj list-specs

# View detailed progress
dj status --sections=specs,progress
```

#### 7. Integration with Tools

- For Cursor: Add todos using the `to_do` command or integration.
- For Cline: Track progress using the `track_progress` command or integration.

## Example 4: Code Quality Improvement

### Scenario

Improving overall code quality and maintainability.

### Workflow

#### 1. Comprehensive Analysis

```bash
dj analyze --depth=deep --focus=architecture,dependencies,tests,security
```

#### 2. Review Recommendations

Check the analysis report for:

- Code complexity issues
- Dependency vulnerabilities
- Test coverage gaps
- Security concerns

#### 3. Create Improvement Specification

```bash
dj create-spec "code-quality-improvements" \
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
dj status

# Re-analyze after changes
dj analyze --depth=standard
```

## Example 5: Team Onboarding

### Scenario

Onboarding new team members to an existing project.

### Workflow

#### 1. Generate Project Overview

```bash
dj initialize  # If not already done
dj analyze --depth=standard
dj status --format=markdown
```

#### 2. Create Onboarding Specification

```bash
dj create-spec "team-onboarding" \
  -d "Comprehensive onboarding process for new team members"
```

#### 3. Review Generated Documentation

New team members can review:

- `.dev-jaanu/docs/project-overview.md` - Project structure and technologies
- `.dev-jaanu/docs/analysis-*.md` - Codebase insights
- `.dev-jaanu/specs/` - Feature specifications
- `.dev-jaanu/dj.md` - Complete reference guide

#### 4. Interactive Exploration

```bash
# New team members can use interactive mode
dj interactive
```

## Best Practices from Examples

### 1. Start with Analysis

Always begin with `dj analyze` to understand the current state:

```bash
dj analyze --depth=standard
```

### 2. Use Appropriate Templates

- `default` - Standard features
- `minimal` - Quick specs or small features
- `detailed` - Complex features requiring extensive planning

### 3. Regular Status Checks

Monitor progress frequently:

```bash
dj status --format=summary  # Quick overview
dj status                   # Detailed report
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
dj interactive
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

- Type "Dev Captain" to see available commands
- Use for quick adcess without terminal

### AI Assistant Integration

Use natural language with your AI assistant:

- "Analyze this project with Dev Captain"
- "Create a specification for user authentication"
- "Show me the project status"

### Git Integration

Consider adding `.dev-jaanu/` to your repository:

```bash
# Add to version control
git add .dev-jaanu/
git commit -m "Add Dev Captain workspace configuration"
```

## Troubleshooting Common Scenarios

### Large Codebases

For large projects:

```bash
# Use quick analysis initially
dj analyze --depth=quick

# Focus on specific areas
dj analyze --focus=architecture,dependencies
```

### Multiple Team Members

- Share `.dev-jaanu/config.yaml` configuration
- Keep specifications in version control
- Use consistent naming conventions

### CI/CD Integration

Add to CI pipeline:

```bash
# Analyze on pull requests
dj analyze --depth=quick
dj status --format=json
```

---

These examples demonstrate how Dev Captain can be integrated into various development workflows to improve planning, implementation, and project management.
