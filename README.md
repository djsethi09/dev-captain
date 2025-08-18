# Dev Captain: Development Workflow System

> **Your comprehensive development lifecycle management toolkit**

Dev Captain is an intelligent development workflow system that guides you through requirements gathering, planning, implementation, and project management. Think of it as your senior technical lead who can analyze requirements, design systems, implement features, and coordinate with any AI assistant seamlessly.

## 🎯 What is Dev Captain?

Dev Captain transforms your development workflow by providing:

- **📋 Systematic Workflows** - Structured approaches to common development tasks
- **🏗️ Complete Lifecycle Coverage** - From requirements to deployment
- **🔍 Documentation & Tracking** - Organized outputs and progress tracking
- **🤖 AI-Assistant Compatible** - Works with any AI assistant (Claude, ChatGPT, Cursor AI, etc.)

Instead of ad-hoc development, Dev Captain provides proven workflows for:

- **Requirements & Planning** - Specifications, user stories, research, and architectural decisions
- **Implementation** - Test-driven development with AI assistance and progress tracking
- **Project Management** - Seamless integration with external tools
- **Documentation** - Comprehensive, organized outputs generated with AI assistance

## 🚀 Quick Installation

**Interactive installer:**

```bash
npx @djsethi09/dev-jaanu
```

The installer will:

- 🔍 Auto-detect your development environment
- 🎯 Install the appropriate Dev Captain integration
- 📦 Set up the complete workflow system
- ✅ Configure AI assistant tools (optional)

**Requirements:** Node.js 16+, any code editor (VS Code recommended)

## 🎮 Core Commands

### 📋 Project Setup & Analysis

- **`dj initialize`** - Analyze and set up project documentation
- **`dj analyze`** - Comprehensive codebase analysis using AI
- **`dj setup-docs`** - Create organized documentation structure

### 📝 Requirements & Planning

- **`dj create-spec "feature"`** - Feature specifications with AI assistance
- **`dj create-stories "epic"`** - Generate user stories from high-level requirements
- **`dj create-adr "decision"`** - Architecture Decision Records with research
- **`dj research "topic"`** - Systematic technical research with AI

### ⚙️ Implementation

- **`dj implement "spec-id"`** - Test-driven development workflow
- **`dj focus "task"`** - Focused development sessions
- **`dj review`** - Prepare code for review with AI assistance
- **`dj status`** - Comprehensive project status

### 🔧 Management

- **`dj sync-issues`** - Synchronize with external project management tools
- **`dj update-roadmap`** - Update project roadmap based on current status

## 🔄 Workflow Examples

### Feature Development with AI

```bash
# 1. Research and plan with AI assistance
dj research "authentication patterns for Node.js"
dj create-adr "JWT vs session-based authentication"

# 2. Create comprehensive specification
dj create-spec "user authentication system"

# 3. Implement with TDD and AI assistance
dj implement "auth-001"

# 4. Review and document
dj review
dj generate-docs
```

### Project Analysis and Planning

```bash
# Analyze existing codebase with AI
dj analyze

# Plan new features based on analysis
dj create-stories "user dashboard enhancement"

# Track progress
dj status
```

## 📁 Directory Structure

After installation, Dev Captain creates an organized workspace:

```
.dev-jaanu/
├── commands/            # All available commands
├── docs/               # Generated documentation
├── research/           # Technical research reports
├── decision-records/   # Architecture Decision Records
├── specs/              # Feature specifications
├── workflows/          # Custom workflow definitions
├── mcp/               # Model Context Protocol configurations
└── dj.md              # Complete reference guide
```

## 🤖 AI Assistant Integration Features

### MCP Tool Integration

- Custom tools for workflow execution
- Seamless command routing through AI assistants
- Context-aware AI assistance

### VS Code Extension

- Command palette integration
- Workspace-aware operations
- Real-time status updates

### AI-Enhanced Workflows

- Intelligent code analysis
- Automated documentation generation
- Smart project insights
- Context-aware suggestions

## 🔧 Configuration

Dev Captain can be configured through VS Code settings:

```json
{
	"dev-jaanu.autoInitialize": true,
	"dev-jaanu.workflowDirectory": ".dev-jaanu",
	"dev-jaanu.enableMCP": true,
	"dev-jaanu.defaultWorkflows": ["tdd", "documentation", "review"]
}
```

## 🚀 Key Advantages

### vs. Manual AI Assistant Usage

- ✅ **Systematic workflows** vs. ad-hoc AI requests
- ✅ **Organized documentation** vs. scattered AI outputs
- ✅ **Project management integration** vs. isolated interactions
- ✅ **Progress tracking** vs. manual status management

### vs. Traditional Development Tools

- ✅ **AI-powered planning** vs. manual specification creation
- ✅ **Integrated TDD workflow** vs. separate testing processes
- ✅ **Automatic documentation** vs. manual documentation maintenance
- ✅ **Intelligent insights** vs. static analysis tools

## 🛠 Development & Customization

### Local Development

```bash
# Clone and test locally
git clone https://github.com/djsethi09/dev-jaanu.git
cd dev-jaanu
npm install
npm run build

# Install from local source
npm run install:global
```

### Custom Workflows

Create custom workflows in `.dev-jaanu/workflows/`:

```yaml
name: 'custom-feature-workflow'
description: 'Custom feature development workflow'
steps:
  - command: 'research'
    params: ['${topic}']
  - command: 'create-spec'
    params: ['${feature-name}']
  - command: 'implement'
    params: ['${spec-id}']
```

## 🔮 Roadmap

- **Enhanced AI Integration** - Deep MCP integration capabilities
- **Team Collaboration** - Multi-developer coordination
- **External Integrations** - Jira, Linear, GitHub Issues
- **Custom Templates** - Organization-specific workflows
- **Analytics Dashboard** - Development metrics and insights

## 🤝 Contributing

1. **Fork the repository**
2. **Create feature branch** - Follow conventional commit patterns
3. **Test thoroughly** - Include unit and integration tests
4. **Update documentation** - Keep docs in sync with features
5. **Submit pull request** - Include detailed description

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

**Transform your development process with intelligent, AI-assisted workflows.**

**Ready to get started?**

1. **Install:** `npx @djsethi09/dev-jaanu`
2. **Initialize:** Open VS Code and run "Dev Jaanu: Initialize Project"
3. **Begin developing:** Use `dj analyze` to understand your codebase

For more information, visit [djsethi09.com/dev-jaanu](https://djsethi09.com/dev-jaanu)
