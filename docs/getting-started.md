# Getting Started with Cline Captain

Welcome to Cline Captain! This guide will help you get up and running with the AI development workflow system designed specifically for Cline + VS Code.

## Quick Start

### 1. Installation

Install Cline Captain in your project:

```bash
# Using npx (recommended)
npx @djsethi09/dev-captain

# Or install globally
npm install -g @djsethi09/dev-captain
```

### 2. Initialize Your Project

Navigate to your project directory and initialize Cline Captain:

```bash
cd your-project
dc initialize
```

This will:

- ✅ Create `.cline-captain/` directory structure
- ✅ Analyze your project type and frameworks
- ✅ Generate initial documentation
- ✅ Set up MCP configuration for Cline integration

### 3. Analyze Your Codebase

Get insights into your project structure:

```bash
dc analyze
```

Options:

- `--depth=quick` - Fast overview
- `--depth=standard` - Comprehensive analysis (default)
- `--depth=deep` - Detailed analysis with security and performance insights

### 4. Create Your First Specification

Plan a new feature with detailed specifications:

```bash
dc create-spec "user-authentication" -d "JWT-based authentication system"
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
dc status
```

Or get a quick summary:

```bash
dc status --format=summary
```

## Core Workflows

### Feature Development Workflow

1. **Research & Planning**

   ```bash
   dc research "authentication patterns"
   dc create-adr "JWT vs session authentication"
   ```

2. **Specification**

   ```bash
   dc create-spec "user-login" -d "User login functionality"
   ```

3. **Implementation** (Coming Soon)

   ```bash
   dc implement "spec-id"
   ```

4. **Review & Documentation**
   ```bash
   dc status
   dc review
   ```

### Project Analysis Workflow

1. **Initial Analysis**

   ```bash
   dc initialize
   dc analyze --depth=standard
   ```

2. **Regular Check-ins**

   ```bash
   dc status
   dc list-specs
   ```

3. **Deep Insights**
   ```bash
   dc analyze --depth=deep --focus=security,performance
   ```

## Interactive Mode

For guided assistance, use interactive mode:

```bash
dc interactive
```

This provides a menu-driven interface for:

- Project analysis
- Specification creation
- Status checking
- Help and guidance

## Directory Structure

After initialization, Cline Captain creates:

```
.cline-captain/
├── config.yaml              # Project configuration
├── dc.md                    # Main reference guide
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

- `dc initialize` - Set up Cline Captain workspace
- `dc install` - Install and configure for current workspace

### Analysis Commands

- `dc analyze` - Comprehensive codebase analysis
- `dc status` - Project status and progress tracking

### Planning Commands

- `dc create-spec <name>` - Create feature specification
- `dc list-specs` - List all specifications
- `dc research <topic>` - Research technical topics (Coming Soon)
- `dc create-adr <title>` - Create Architecture Decision Record (Coming Soon)

### Management Commands

- `dc interactive` - Start interactive mode
- `dc help [command]` - Get help information

## Configuration

Customize Cline Captain by editing `.cline-captain/config.yaml`:

```yaml
version: '1.0.0'
project:
  name: 'your-project'
  type: 'nodejs'
workflows:
  enabled: ['initialize', 'analyze', 'create-spec', 'status']
  default: 'analyze'
integrations:
  cline:
    enabled: true
    mcpEnabled: true
  vscode:
    enabled: true
    showNotifications: true
```

## VS Code Integration

Cline Captain provides VS Code commands adcessible via Command Palette (`Ctrl+Shift+P`):

- **Cline Captain: Initialize Project**
- **Cline Captain: Analyze Codebase**
- **Cline Captain: Create Feature Specification**
- **Cline Captain: Show Project Status**

## Cline Integration

Cline Captain integrates seamlessly with Cline through Model Context Protocol (MCP):

### Available MCP Tools

1. **cline_captain_execute** - Execute any Cline Captain command
2. **cline_captain_status** - Get project status
3. **cline_captain_specs** - Manage specifications
4. **cline_captain_analyze** - Run codebase analysis
5. **cline_captain_help** - Get help information

### Using with Cline

In Cline, you can use natural language commands like:

- "Initialize Cline Captain for this project"
- "Analyze the codebase structure"
- "Create a specification for user authentication"
- "Show me the project status"

## Tips & Best Practices

### 1. Regular Analysis

Run `dc analyze` regularly to keep insights up to date, especially after:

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

- Check `dc status` before starting new work
- Use summary format for quick overviews
- Address high-priority recommendations promptly

## Troubleshooting

### Common Issues

1. **Command not found**

   ```bash
   # Ensure Cline Captain is installed
   npm list -g @djsethi09/dev-captain
   ```

2. **Permission errors**

   ```bash
   # Check directory permissions
   ls -la .cline-captain/
   ```

3. **VS Code integration not working**
   - Restart VS Code after installation
   - Check extension is enabled
   - Verify workspace folder is open

### Getting Help

- Use `dc help` for command overview
- Use `dc help <command>` for specific command help
- Use `dc interactive` for guided assistance
- Check the generated documentation in `.cline-captain/docs/`

## Next Steps

1. **Explore Examples**: Check out the examples in `/docs/examples/`
2. **Customize Workflows**: Add custom workflows in `.cline-captain/workflows/`
3. **Integrate with Team**: Share configurations and best practices
4. **Advanced Features**: Explore deep analysis, security scanning, and performance insights

---

Happy coding with Cline Captain! 🚀
