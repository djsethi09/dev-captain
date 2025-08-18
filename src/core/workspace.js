const fs = require('fs-extra');
const path = require('path');
const yaml = require('yaml');
const { v4: uuidv4 } = require('uuid');
const { Logger } = require('./logger');

/**
 * Workspace Management System
 * Handles all file operations, configuration, and workspace structure
 */
class WorkspaceManager {
	constructor() {
		this.logger = new Logger('WorkspaceManager');
		this.config = null;
		this.workspaceRoot = null;
		this.captainDir = null;
	}

	/**
	 * Initialize workspace with Dev Jaanu structure
	 * @param {string} workspaceRoot - Root directory of the workspace
	 */
	async initialize(workspaceRoot) {
		this.workspaceRoot = workspaceRoot;
		this.captainDir = path.join(workspaceRoot, '.dev-jaanu');

		this.logger.info(`Initializing workspace at: ${workspaceRoot}`);

		try {
			// Create directory structure
			await this.createDirectoryStructure();

			// Create configuration file
			await this.createConfig();

			// Create initial documentation
			await this.createInitialDocs();

			// Create MCP configuration
			await this.createMCPConfig();

			this.logger.info('Workspace initialized successfully');
			return true;
		} catch (error) {
			this.logger.error('Failed to initialize workspace:', error);
			throw error;
		}
	}

	/**
	 * Create the complete directory structure
	 */
	async createDirectoryStructure() {
		const dirs = [
			'commands',
			'docs',
			'research',
			'decision-records',
			'specs',
			'workflows',
			'mcp/tools',
			'mcp/servers',
			'templates/specs',
			'templates/adrs',
			'templates/docs',
		];

		for (const dir of dirs) {
			const fullPath = path.join(this.captainDir, dir);
			await fs.ensureDir(fullPath);
			this.logger.debug(`Created directory: ${dir}`);
		}

		// Prepopulate commands if empty
		const commandsDir = path.join(this.captainDir, 'commands');
		const templateCommandsDir = path.join(__dirname, '../templates/commands');
		const commandFiles = await fs.readdir(commandsDir);
		if (
			commandFiles.length === 0 &&
			(await fs.pathExists(templateCommandsDir))
		) {
			const templates = await fs.readdir(templateCommandsDir);
			for (const file of templates) {
				const src = path.join(templateCommandsDir, file);
				const dest = path.join(commandsDir, file);
				await fs.copy(src, dest);
				this.logger.debug(`Prepopulated command: ${file}`);
			}
		}
	}

	/**
	 * Create initial configuration file
	 */
	async createConfig() {
		const config = {
			version: '1.0.0',
			created: new Date().toISOString(),
			project: {
				name: path.basename(this.workspaceRoot),
				id: uuidv4(),
				type: 'auto-detected',
			},
			workflows: {
				enabled: [
					'initialize',
					'analyze',
					'create-spec',
					'implement',
					'status',
				],
				default: 'analyze',
			},
			integrations: {
				ai: {
					enabled: true,
					mcpEnabled: true,
					autoRegisterTools: true,
				},
				vscode: {
					enabled: true,
					showNotifications: true,
					autoOpenDocs: true,
				},
			},
			directories: {
				specs: 'specs',
				docs: 'docs',
				research: 'research',
				adrs: 'decision-records',
				workflows: 'workflows',
			},
			templates: {
				spec: 'templates/specs/default.md',
				adr: 'templates/adrs/default.md',
				research: 'templates/docs/research.md',
			},
		};

		const configPath = path.join(this.captainDir, 'config.yaml');
		await fs.writeFile(configPath, yaml.stringify(config));
		this.config = config;

		this.logger.debug('Created configuration file');
	}

	/**
	 * Create initial documentation files
	 */
	async createInitialDocs() {
		// Main reference guide
		const mainDoc = `# Dev Jaanu - Project Guide

## Project: ${this.config.project.name}

Created: ${this.config.created}
Project ID: ${this.config.project.id}

## Available Commands

### Project Setup & Analysis
- \`dj.initialize\` - Initialize project documentation
- \`dj.analyze\` - Analyze codebase structure and patterns
- \`dj.setup-docs\` - Set up documentation structure

### Requirements & Planning
- \`dj.create-spec "feature-name"\` - Create detailed feature specification
- \`dj.create-adr "decision-title"\` - Create Architecture Decision Record
- \`dj.research "topic"\` - Conduct systematic technical research

### Implementation
- \`dj.implement "spec-id"\` - Execute TDD implementation workflow
- \`dj.focus "task"\` - Start focused development session
- \`dj.review\` - Prepare code for review

### Management
- \`dj.status\` - Show comprehensive project status
- \`dj.sync-issues\` - Synchronize with external project management
- \`dj.update-roadmap\` - Update project roadmap

## Directory Structure

\`\`\`
.dev-jaanu/
├── commands/           # Command definitions and extensions
├── docs/              # Generated documentation
├── research/          # Technical research reports
├── decision-records/  # Architecture Decision Records (ADRs)
├── specs/            # Feature specifications
├── workflows/        # Custom workflow definitions
├── mcp/             # Model Context Protocol configurations
└── templates/       # Document templates
\`\`\`

## Getting Started

1. Run \`dj.analyze\` to understand your codebase
2. Use \`dj.create-spec\` to plan new features
3. Execute \`dj.implement\` for TDD development
4. Check \`dj.status\` for project overview

## Configuration

Edit \`config.yaml\` to customize workflows and integrations.

---
Generated by Dev Jaanu v${this.config.version}
`;

		await fs.writeFile(path.join(this.captainDir, 'dj.md'), mainDoc);

		// Create template files
		await this.createTemplates();

		this.logger.debug('Created initial documentation');
	}

	/**
	 * Create document templates
	 */
	async createTemplates() {
		// Feature specification template
		const specTemplate = `# Feature Specification: {{name}}

## Overview
{{description}}

## User Stories
- As a [user type], I want [functionality] so that [benefit]

## Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2

## Technical Requirements
### Frontend
- [ ] Component requirements
- [ ] State management

### Backend
- [ ] API endpoints
- [ ] Database changes

### Testing
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests

## Implementation Plan
1. Step 1
2. Step 2
3. Step 3

## Dependencies
- External dependencies
- Internal dependencies

## Risks & Considerations
- Risk 1: Mitigation strategy
- Risk 2: Mitigation strategy

---
Created: {{date}}
Spec ID: {{id}}
Status: draft
`;

		await fs.writeFile(
			path.join(this.captainDir, 'templates/specs/default.md'),
			specTemplate
		);

		// ADR template
		const adrTemplate = `# ADR-{{number}}: {{title}}

## Status
{{status}}

## Context
What is the issue that we're seeing that is motivating this decision or change?

## Decision
What is the change that we're proposing and/or doing?

## Consequences
What becomes easier or more difficult to do because of this change?

## Research
- Research item 1
- Research item 2

## Alternatives Considered
- Alternative 1: Pros/Cons
- Alternative 2: Pros/Cons

---
Date: {{date}}
Author: {{author}}
`;

		await fs.writeFile(
			path.join(this.captainDir, 'templates/adrs/default.md'),
			adrTemplate
		);

		this.logger.debug('Created templates');
	}

	/**
	 * Create MCP configuration for AI assistant integration
	 */
	async createMCPConfig() {
		const mcpConfig = {
			tools: [
				{
					name: 'dev_captain_execute',
					description: 'Execute Dev Jaanu workflows',
					parameters: {
						type: 'object',
						properties: {
							command: {
								type: 'string',
								description: 'Command to execute',
							},
							params: {
								type: 'object',
								description: 'Command parameters',
							},
						},
						required: ['command'],
					},
				},
				{
					name: 'dev_captain_status',
					description: 'Get Dev Jaanu project status',
					parameters: {
						type: 'object',
						properties: {},
					},
				},
			],
			servers: [],
		};

		await fs.writeFile(
			path.join(this.captainDir, 'mcp/tools.json'),
			JSON.stringify(mcpConfig, null, 2)
		);

		this.logger.debug('Created MCP configuration');
	}

	/**
	 * Load configuration from workspace
	 */
	async loadConfig(workspaceRoot) {
		this.workspaceRoot = workspaceRoot;
		this.captainDir = path.join(workspaceRoot, '.dev-jaanu');

		const configPath = path.join(this.captainDir, 'config.yaml');

		if (await fs.pathExists(configPath)) {
			const configContent = await fs.readFile(configPath, 'utf8');
			this.config = yaml.parse(configContent);
			this.logger.debug('Loaded configuration');
		} else {
			this.logger.warn('No configuration file found');
		}
	}

	/**
	 * Save configuration to workspace
	 */
	async saveConfig() {
		if (!this.config || !this.captainDir) {
			throw new Error('No configuration to save');
		}

		const configPath = path.join(this.captainDir, 'config.yaml');
		await fs.writeFile(configPath, yaml.stringify(this.config));
		this.logger.debug('Saved configuration');
	}

	/**
	 * Create a new specification file
	 */
	async createSpec(name, description = '') {
		const specId = `spec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
		const fileName = `${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`;
		const filePath = path.join(this.captainDir, 'specs', fileName);

		// Load template
		const templatePath = path.join(
			this.captainDir,
			'templates/specs/default.md'
		);
		let template = await fs.readFile(templatePath, 'utf8');

		// Replace placeholders
		template = template
			.replace(/{{name}}/g, name)
			.replace(/{{description}}/g, description)
			.replace(/{{date}}/g, new Date().toISOString())
			.replace(/{{id}}/g, specId);

		await fs.writeFile(filePath, template);

		this.logger.info(`Created specification: ${fileName}`);
		return {
			id: specId,
			name,
			fileName,
			filePath,
		};
	}

	/**
	 * Get all specifications
	 */
	async getSpecs() {
		const specsDir = path.join(this.captainDir, 'specs');

		if (!(await fs.pathExists(specsDir))) {
			return [];
		}

		const files = await fs.readdir(specsDir);
		const specs = [];

		for (const file of files) {
			if (file.endsWith('.md')) {
				const filePath = path.join(specsDir, file);
				const content = await fs.readFile(filePath, 'utf8');

				// Extract metadata from content
				const idMatch = content.match(/Spec ID: (.+)/);
				const nameMatch = content.match(/# Feature Specification: (.+)/);

				specs.push({
					id: idMatch ? idMatch[1] : file,
					name: nameMatch ? nameMatch[1] : file.replace('.md', ''),
					fileName: file,
					filePath,
					lastModified: (await fs.stat(filePath)).mtime,
				});
			}
		}

		return specs.sort((a, b) => b.lastModified - a.lastModified);
	}

	/**
	 * Handle configuration file changes
	 */
	async handleConfigChange(filePath) {
		this.logger.debug(`Configuration file changed: ${filePath}`);

		if (filePath.endsWith('config.yaml')) {
			await this.loadConfig(this.workspaceRoot);
		}
	}

	/**
	 * Check if workspace is initialized
	 */
	async isInitialized(workspaceRoot) {
		const captainDir = path.join(workspaceRoot, '.dev-jaanu');
		const configPath = path.join(captainDir, 'config.yaml');

		return await fs.pathExists(configPath);
	}

	/**
	 * Get workspace information
	 */
	getWorkspaceInfo() {
		return {
			root: this.workspaceRoot,
			captainDir: this.captainDir,
			config: this.config,
			initialized: !!this.config,
		};
	}
}

module.exports = { WorkspaceManager };
