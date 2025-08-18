# Getting Started with Dev Jaanu

Welcome to Dev Jaanu! This guide will help you get up and running with the AI development workflow system designed for modern development environments.

## Quick Start

### 1. Installation

Install Dev Jaanu in your project:

```bash
# Using npx (recommended)
npx @djsethi09/dev-jaanu

# Or install globally
npm install -g @djsethi09/dev-jaanu
```

### 2. Initialize Your Project

Navigate to your project directory and initialize Dev Jaanu:

```bash
cd your-project
dj initialize
```

This will:

- ✅ Create `.dev-jaanu/` directory structure
- ✅ Analyze your project type and frameworks
- ✅ Generate initial documentation
- ✅ Set up MCP configuration for AI assistant integration

### 3. Analyze Your Codebase

Get insights into your project structure:

```bash
dj analyze
```

Options:

- `--depth=quick` - Fast overview
- `--depth=standard` - Comprehensive analysis (default)
- `--depth=deep` - Detailed analysis with security and performance insights

### 4. Create Your First Specification

Plan a new feature with detailed specifications:

```bash
dj create-spec "user-authentication" -d "JWT-based authentication system"
```

This creates a comprehensive specification with:

- User stories and adceptance criteria
- Technical requirements
- Implementation plan
- Testing strategy
- Security considerations

### 5. Check Project Status

View your project's current state:

```bash
dj status
```

Or get a quick summary:

```bash
dj status --format=summary
```

## Core Workflows

### Feature Development Workflow

1. **Research & Planning**

   ```bash
   dj research "authentication patterns"
   dj create-adr "JWT vs session authentication"
   ```

2. **Specification**

   ```bash
   dj create-spec "user-login" -d "User login functionality"
   ```

3. **Implementation** (Coming Soon)

   ```bash
   dj implement "spec-id"
   ```

4. **Review & Documentation**
   ```bash
   dj status
   dj review
   ```

### Project Analysis Workflow

1. **Initial Analysis**

   ```bash
   dj initialize
   dj analyze --depth=standard
   ```

2. **Regular Check-ins**

   ```bash
   dj status
   dj list-specs
   ```

3. **Deep Insights**
   ```bash
   dj analyze --depth=deep --focus=security,performance
   ```

## Interactive Mode

For guided assistance, use interactive mode:

```bash
dj interactive
```

This provides a menu-driven interface for:

- Project analysis
- Specification creation
- Status checking
- Help and guidance

## Directory Structure

After initialization, Dev Jaanu creates:

```
.dev-jaanu/
├── config.yaml              # Project configuration
├── dj.md                    # Main reference guide
├── commands/                # Available commands
├── docs/                    # Generated documentation
│   ├── project-overview.md  # Project analysis
│   └── analysis-*.md        # Analysis reports
├── specs/                   # Feature specifications
├── research/                # Research documents
├── decision-records/        # Architecture Decision Records
├── workflows/               # Custom workflow definitions
├── mcp/                     # Model Context Protocol config
└── templates/               # Document templates
    ├── specs/               # Specification templates
    ├── adrs/                # ADR templates
    └── docs/                # Documentation templates
```

## Command Reference

### Setup Commands

- `dj initialize` - Set up Dev Jaanu workspace
- `dj install` - Install and configure for current workspace

### Analysis Commands

- `dj analyze` - Comprehensive codebase analysis
- `dj status` - Project status and progress tracking

### Planning Commands

- `dj create-spec <name>` - Create feature specification
- `dj list-specs` - List all specifications
- `dj research <topic>` - Research technical topics (Coming Soon)
- `dj create-adr <title>` - Create Architecture Decision Record (Coming Soon)

### Management Commands

- `dj interactive` - Start interactive mode
- `dj help [command]` - Get help information

## Configuration

Customize Dev Jaanu by editing `.dev-jaanu/config.yaml`:

```yaml
version: '1.0.0'
project:
  name: 'your-project'
  type: 'nodejs'
workflows:
  enabled: ['initialize', 'analyze', 'create-spec', 'status']
  default: 'analyze'
integrations:
  ai:
    enabled: true
    mcpEnabled: true
  vscode:
    enabled: true
    showNotifications: true
```

## VS Code Integration

Dev Jaanu provides VS Code commands adcessible via Command Palette (`Ctrl+Shift+P`):

- **Dev Jaanu: Initialize Project**
- **Dev Jaanu: Analyze Codebase**
- **Dev Jaanu: Create Feature Specification**
- **Dev Jaanu: Show Project Status**

## AI Assistant Integration

Dev Jaanu integrates seamlessly with AI assistants through Model Context Protocol (MCP):

### Available MCP Tools

1. **dev_jaanu_execute** - Execute any Dev Jaanu command
2. **dev_jaanu_status** - Get project status
3. **dev_jaanu_specs** - Manage specifications
4. **dev_jaanu_analyze** - Run codebase analysis
5. **dev_jaanu_help** - Get help information

### Using with AI Assistants

With compatible AI assistants, you can use natural language commands like:

- "Initialize Dev Jaanu for this project"
- "Analyze the codebase structure"
- "Create a specification for user authentication"
- "Show me the project status"

## Tips & Best Practices

### 1. Regular Analysis

Run `dj analyze` regularly to keep insights up to date, especially after:

- Adding new dependencies
- Significant code changes
- Team additions

### 2. Specification-Driven Development

- Create specifications before implementation
- Use detailed templates for complex features
- Review and update specs during development

### 3. Documentation Organization

- Keep related documents in appropriate directories
- Use consistent naming conventions
- Link related documents in specifications

### 4. Status Monitoring

- Check `dj status` before starting new work
- Use summary format for quick overviews
- Address high-priority recommendations promptly

## Troubleshooting

### Common Issues

1. **Command not found**

   ```bash
   # Ensure Dev Jaanu is installed
   npm list -g @djsethi09/dev-jaanu
   ```

2. **Permission errors**

   ```bash
   # Check directory permissions
   ls -la .dev-jaanu/
   ```

3. **VS Code integration not working**
   - Restart VS Code after installation
   - Check extension is enabled
   - Verify workspace folder is open

### Getting Help

- Use `dj help` for command overview
- Use `dj help <command>` for specific command help
- Use `dj interactive` for guided assistance
- Check the generated documentation in `.dev-jaanu/docs/`

## Next Steps

1. **Explore Examples**: Check out the examples in `/docs/examples/`
2. **Customize Workflows**: Add custom workflows in `.dev-jaanu/workflows/`
3. **Integrate with Team**: Share configurations and best practices
4. **Advanced Features**: Explore deep analysis, security scanning, and performance insights

---

Happy coding with Dev Jaanu! 🚀
