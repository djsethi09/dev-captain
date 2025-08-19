const { Logger } = require('../core/logger');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs-extra');
const utils = require('../core/utils');

/**
 * Create Specification Workflow
 * Creates detailed feature specifications with AI assistance
 */
class CreateSpecWorkflow {
	constructor(workspaceManager) {
		this.name = 'create-spec';
		this.description =
			'Create detailed feature specification with requirements, acceptance criteria, and implementation plan';
		this.category = 'planning';
		this.workspaceManager = workspaceManager;
		this.logger = new Logger('CreateSpecWorkflow');

		this.parameters = [
			{
				name: 'name',
				type: 'string',
				required: true,
				description: 'Feature name (kebab-case recommended)',
			},
			{
				name: 'description',
				type: 'string',
				required: false,
				description: 'Brief feature description',
			},
			{
				name: 'workspaceRoot',
				type: 'string',
				required: true,
				description: 'Root directory of the workspace',
			},
			{
				name: 'template',
				type: 'string',
				required: false,
				description: 'Template to use (default, minimal, detailed)',
				default: 'default',
			},
		];

		this.examples = [
			'dj.create-spec "user-authentication"',
			'dj.create-spec "user-authentication" "JWT-based authentication system"',
			'dj.create-spec "dashboard" --template=detailed',
		];
	}

	/**
	 * Execute the create specification workflow
	 * @param {object} params - Workflow parameters
	 * @returns {object} Specification creation result
	 */
	async execute(params) {
		const {
			name,
			description = '',
			workspaceRoot,
			template = 'default',
		} = params;

		this.logger.workflow('create-spec', 'start', 'start', { name, template });

		try {
			// Load workspace configuration
			await this.workspaceManager.loadConfig(workspaceRoot);

			// Generate specification ID
			const specId = this.generateSpecId(name);

			// Create specification content
			const specContent = await this.createSpecificationContent(
				name,
				description,
				specId,
				template
			);

			// Save specification file
			const specFile = await this.saveSpecification(name, specContent, specId);

			// Update project tracking
			await this.updateProjectTracking(specFile);

			this.logger.workflow('create-spec', 'complete', 'complete', {
				specId,
				file: specFile.fileName,
			});

			// Generate todo instructions for return message
			const todos = this.extractTodosFromMarkdown(specContent);
			let todoInstructions = '';
			if (todos.length > 0) {
				const detectedIDEs = utils.detectIDE();
				const editor = detectedIDEs[0] || 'unknown';
				todoInstructions = this.generateTodoInstructions(
					todos,
					specId,
					name,
					editor
				);

				// Add suggestion to use create-todos command
				todoInstructions += `\n\n💡 **Tip:** Use \`dj create-todos ${specId}\` to create these todos in your editor automatically!`;
			}

			return {
				status: 'created',
				specId,
				name,
				filePath: specFile.filePath,
				fileName: specFile.fileName,
				nextSteps: [
					`Review and refine the specification at ${specFile.fileName}`,
					`Use \`dj implement ${specFile.fileName}\` to start TDD implementation`,
					`Create ADR with \`dj.create-adr\` for architectural decisions`,
				],
				todoInstructions: todoInstructions, // Add todo instructions to return object
			};
		} catch (error) {
			this.logger.workflow('create-spec', 'error', 'error', error);
			throw error;
		}
	}

	/**
	 * Generate unique specification ID
	 * @param {string} name - Feature name
	 * @returns {string} Unique specification ID
	 */
	generateSpecId(name) {
		const timestamp = Date.now().toString(36);
		const random = Math.random().toString(36).substr(2, 5);
		const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, '');

		return `${cleanName}-${timestamp}-${random}`;
	}

	/**
	 * Create specification content based on template
	 * @param {string} name - Feature name
	 * @param {string} description - Feature description
	 * @param {string} specId - Specification ID
	 * @param {string} template - Template type
	 * @returns {string} Specification content
	 */
	async createSpecificationContent(name, description, specId, template) {
		const currentDate = new Date().toISOString();
		const author = process.env.USER || process.env.USERNAME || 'Developer';

		// Analyze project context for better specification
		const projectContext = await this.analyzeProjectContext();

		switch (template) {
			case 'minimal':
				return this.createMinimalSpec(
					name,
					description,
					specId,
					currentDate,
					author
				);
			case 'detailed':
				return this.createDetailedSpec(
					name,
					description,
					specId,
					currentDate,
					author,
					projectContext
				);
			default:
				return this.createDefaultSpec(
					name,
					description,
					specId,
					currentDate,
					author,
					projectContext
				);
		}
	}

	/**
	 * Create default specification template
	 */
	createDefaultSpec(name, description, specId, currentDate, author, context) {
		return `# Feature Specification: ${name}

## Overview
${description || 'Feature description to be added...'}

## Context
${this.generateContextSection(context)}

## User Stories

### Primary User Story
- **As a** [user type]
- **I want** [functionality]
- **So that** [business value/benefit]

### Additional Stories
- [ ] Story 1: [Description]
- [ ] Story 2: [Description]
- [ ] Story 3: [Description]

## Acceptance Criteria

### Must Have
- [ ] Criterion 1: [Essential functionality]
- [ ] Criterion 2: [Essential functionality]
- [ ] Criterion 3: [Essential functionality]

### Should Have
- [ ] Criterion 4: [Important but not critical]
- [ ] Criterion 5: [Important but not critical]

### Could Have
- [ ] Criterion 6: [Nice to have]
- [ ] Criterion 7: [Nice to have]

## Technical Requirements

### Frontend Requirements
${this.generateFrontendRequirements(context)}

### Backend Requirements
${this.generateBackendRequirements(context)}

### Database Requirements
- [ ] Schema changes needed
- [ ] Migration scripts required
- [ ] Data validation rules
- [ ] Indexing considerations

### API Requirements
- [ ] New endpoints needed
- [ ] Authentication/authorization
- [ ] Rate limiting considerations
- [ ] Versioning strategy

## Implementation Plan

### Phase 1: Foundation
1. [ ] Set up basic structure
2. [ ] Implement core models/schemas
3. [ ] Create basic API endpoints
4. [ ] Write unit tests for core functionality

### Phase 2: Core Features
1. [ ] Implement main feature logic
2. [ ] Add frontend components
3. [ ] Integrate frontend with backend
4. [ ] Add integration tests

### Phase 3: Polish & Testing
1. [ ] Error handling and validation
2. [ ] Performance optimization
3. [ ] E2E testing
4. [ ] Documentation updates

## Dependencies

### Internal Dependencies
- [ ] Dependency 1: [Description and impact]
- [ ] Dependency 2: [Description and impact]

### External Dependencies
- [ ] New packages/libraries needed
- [ ] Third-party service integrations
- [ ] Infrastructure requirements

## Testing Strategy

### Unit Tests
- [ ] Model/service layer tests
- [ ] Utility function tests
- [ ] Component tests (if applicable)

### Integration Tests
- [ ] API endpoint tests
- [ ] Database integration tests
- [ ] Third-party service integration tests

### End-to-End Tests
- [ ] User workflow tests
- [ ] Cross-browser compatibility
- [ ] Mobile responsiveness

## Security Considerations

- [ ] Authentication requirements
- [ ] Authorization and permissions
- [ ] Data validation and sanitization
- [ ] HTTPS/encryption requirements
- [ ] Rate limiting and abuse prevention

## Performance Considerations

- [ ] Expected load and scalability
- [ ] Database query optimization
- [ ] Caching strategy
- [ ] Asset optimization (if frontend)

## Risks & Mitigation

### High Risk
- **Risk 1**: [Description]
  - *Mitigation*: [Strategy]
  
- **Risk 2**: [Description]
  - *Mitigation*: [Strategy]

### Medium Risk
- **Risk 3**: [Description]
  - *Mitigation*: [Strategy]

## Success Metrics

### Technical Metrics
- [ ] Performance benchmarks
- [ ] Error rate targets
- [ ] Test coverage goals

### Business Metrics
- [ ] User adoption targets
- [ ] Usage frequency goals
- [ ] Performance improvements

## Documentation Requirements

- [ ] API documentation updates
- [ ] User guide updates
- [ ] Developer documentation
- [ ] Deployment instructions

## Deployment Considerations

- [ ] Environment requirements
- [ ] Configuration changes needed
- [ ] Database migrations
- [ ] Rollback strategy

---

## Metadata

| Field | Value |
|-------|--------|
| **Spec ID** | ${specId} |
| **Created** | ${currentDate} |
| **Author** | ${author} |
| **Status** | Draft |
| **Priority** | To be determined |
| **Estimated Effort** | To be estimated |
| **Target Release** | To be planned |

---

## Notes

Add any additional notes, research links, or discussion points here.

## Related Documents

- [ ] Architecture Decision Records (ADRs)
- [ ] Design mockups/wireframes
- [ ] Research documents
- [ ] Related specifications

---

## 🔄 TODO Creation Instructions

${this.generateTodoInstructionsForTemplate(specId, name)}

---

*Generated by Dev Jaanu v1.0.0*
*Use \`dj.implement "${specId}"\` to start TDD implementation*
`;
	}

	/**
	 * Create minimal specification template
	 */
	createMinimalSpec(name, description, specId, currentDate, author) {
		return `# Feature: ${name}

## Description
${description || 'Feature description...'}

## Requirements
- [ ] Requirement 1
- [ ] Requirement 2
- [ ] Requirement 3

## Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2
- [ ] Criterion 3

## Implementation Notes
- Implementation approach
- Technical considerations
- Dependencies

---

**Spec ID**: ${specId}  
**Created**: ${currentDate}  
**Status**: Draft

## 🔄 TODO Creation Instructions

${this.generateTodoInstructionsForTemplate(specId, name)}

*Use \`dj.implement "${specId}"\` to start implementation*
`;
	}

	/**
	 * Create detailed specification template
	 */
	createDetailedSpec(name, description, specId, currentDate, author, context) {
		return `# Feature Specification: ${name}

## Executive Summary
${description || 'Executive summary of the feature...'}

## Business Context

### Problem Statement
[Describe the problem this feature solves]

### Business Value
[Quantify the expected business impact]

### Target Audience
[Define who will use this feature]

## Technical Context
${this.generateContextSection(context)}

## Detailed Requirements

### Functional Requirements
1. **FR-001**: [Functional requirement 1]
2. **FR-002**: [Functional requirement 2]
3. **FR-003**: [Functional requirement 3]

### Non-Functional Requirements
1. **NFR-001**: Performance - [Specific performance requirements]
2. **NFR-002**: Security - [Security requirements]
3. **NFR-003**: Usability - [Usability requirements]
4. **NFR-004**: Scalability - [Scalability requirements]

## User Experience Design

### User Personas
- **Primary Persona**: [Description]
- **Secondary Persona**: [Description]

### User Journeys
1. **Happy Path**: [Step-by-step user journey]
2. **Alternative Path**: [Alternative scenarios]
3. **Error Path**: [Error handling scenarios]

### Wireframes/Mockups
[Link to design files or embed simple ASCII mockups]

## Technical Architecture

### System Components
${this.generateDetailedArchitecture(context)}

### Data Model
[Describe data structures, relationships, and constraints]

### API Design
[Detailed API specification with endpoints, methods, and payloads]

### Security Architecture
[Authentication, authorization, and data protection strategies]

## Implementation Strategy

### Development Phases
[Detailed breakdown of development phases with timelines]

### Technology Stack
${this.generateTechStackSection(context)}

### Development Environment Setup
[Prerequisites and setup instructions]

## Quality Assurance

### Testing Pyramid
- **Unit Tests**: [Coverage and strategy]
- **Integration Tests**: [Scope and approach]
- **E2E Tests**: [Critical user flows]
- **Performance Tests**: [Load and stress testing]

### Quality Gates
[Define criteria for code review, testing, and deployment]

## Operations & Monitoring

### Deployment Strategy
[Blue-green, rolling updates, canary deployments]

### Monitoring & Alerting
[Metrics, logs, and alerts to implement]

### Maintenance Considerations
[Ongoing maintenance and support requirements]

---

## Project Management

| Aspect | Details |
|--------|---------|
| **Spec ID** | ${specId} |
| **Created** | ${currentDate} |
| **Author** | ${author} |
| **Status** | Draft |
| **Priority** | High/Medium/Low |
| **Estimated Effort** | [Story points or hours] |
| **Target Release** | [Version or date] |
| **Dependencies** | [List of blocking items] |

## Stakeholder Sign-off

- [ ] Product Owner: [Name]
- [ ] Technical Lead: [Name]
- [ ] UI/UX Designer: [Name]
- [ ] QA Lead: [Name]

---

## 🔄 TODO Creation Instructions

${this.generateTodoInstructionsForTemplate(specId, name)}

---

*Generated by Dev Jaanu v1.0.0*
*Next steps: Use \`dj.implement "${specId}"\` to start TDD implementation*
`;
	}

	/**
	 * Analyze project context for better specifications
	 */
	async analyzeProjectContext() {
		const context = {
			projectType: 'unknown',
			frontend: false,
			backend: false,
			database: false,
			testing: false,
			frameworks: [],
		};

		try {
			const config = this.workspaceManager.config;
			if (config && config.project) {
				context.projectType = config.project.type || 'unknown';
				context.frameworks = config.project.frameworks || [];

				// Determine project capabilities
				context.frontend = context.frameworks.some((fw) =>
					['React', 'Vue', 'Angular', 'Next.js', 'Nuxt.js'].includes(fw)
				);
				context.backend =
					context.projectType === 'nodejs' ||
					context.frameworks.includes('Express');
				context.testing = config.project.analysis?.hasTests || false;
			}
		} catch (error) {
			this.logger.debug('Could not analyze project context:', error);
		}

		return context;
	}

	/**
	 * Generate context section based on project analysis
	 */
	generateContextSection(context) {
		if (context.projectType === 'unknown') {
			return 'Project context analysis not available. Please review and add relevant technical context.';
		}

		let contextText = `This feature will be implemented in a ${context.projectType} project`;

		if (context.frameworks.length > 0) {
			contextText += ` using ${context.frameworks.join(', ')}`;
		}

		return contextText;
	}

	/**
	 * Generate frontend requirements based on project context
	 */
	generateFrontendRequirements(context) {
		if (!context.frontend) {
			return 'Frontend development is not applicable for this project.';
		}

		return `
### Frontend Requirements
- [ ] React/Vue/Angular/Next.js/Nuxt.js application structure
- [ ] Component library (if applicable)
- [ ] State management (Redux, Vuex, Context API)
- [ ] Routing setup
- [ ] Authentication/Authorization UI
- [ ] Error handling and loading states
- [ ] Responsive design
`;
	}

	/**
	 * Generate backend requirements based on project context
	 */
	generateBackendRequirements(context) {
		if (!context.backend) {
			return 'Backend development is not applicable for this project.';
		}

		return `
### Backend Requirements
- [ ] Node.js/Express.js server setup
- [ ] API routing and middleware
- [ ] Database connection (MongoDB, PostgreSQL, etc.)
- [ ] Authentication/Authorization logic
- [ ] Rate limiting
- [ ] Error handling and logging
`;
	}

	/**
	 * Generate detailed architecture based on project context
	 */
	generateDetailedArchitecture(context) {
		if (!context.backend) {
			return 'Backend development is not applicable for this project.';
		}

		return `
### System Components
- **API Layer**: Express.js routes, middleware, and controllers
- **Service Layer**: Business logic, data processing, and validation
- **Repository Layer**: Data access, caching, and persistence
- **Database**: MongoDB, PostgreSQL, or other (depending on project)
- **Authentication**: JWT, OAuth, or other (depending on project)
- **Authorization**: Role-based access control (RBAC)
- **Caching**: Redis, Memcached, or in-memory (depending on project)
`;
	}

	/**
	 * Generate tech stack section based on project context
	 */
	generateTechStackSection(context) {
		if (!context.backend) {
			return 'Backend development is not applicable for this project.';
		}

		return `
### Technology Stack
- **Backend**: Node.js, Express.js, MongoDB, PostgreSQL, Redis
- **Frontend**: React, Vue, Next.js, Tailwind CSS
- **State Management**: Redux, Vuex, Context API
- **Routing**: React Router, Vue Router, Next.js Router
- **Authentication**: JWT, OAuth, Passport.js
- **Authorization**: RBAC, Role-based access control
- **Caching**: Redis, Memcached, In-memory
`;
	}

	/**
	 * Save the generated specification to a file
	 * @param {string} name - Feature name
	 * @param {string} content - Specification content
	 * @param {string} specId - Specification ID
	 * @returns {object} File details (filePath, fileName)
	 */
	async saveSpecification(name, content, specId) {
		const fileName = `${specId}.md`;
		// Always use .dev-jaanu/specs for specs
		const specsDir = path.join(this.workspaceManager.captainDir, 'specs');
		await utils.ensureDirExists(specsDir);
		const filePath = path.join(specsDir, fileName);
		try {
			await fs.promises.writeFile(filePath, content);
			this.logger.info('Specification saved successfully', {
				filePath,
				fileName,
			});
			return { filePath, fileName };
		} catch (error) {
			this.logger.error('Failed to save specification file', error);
			throw new Error(`Failed to save specification file: ${error.message}`);
		}
	}

	/**
	 * Update project tracking in the workspace configuration
	 * @param {object} specFile - File details (filePath, fileName)
	 */
	async updateProjectTracking(specFile) {
		const projectConfig = this.workspaceManager.config.project;
		if (projectConfig && projectConfig.specs) {
			projectConfig.specs.push({
				id: specFile.fileName.replace('.md', ''),
				name: specFile.fileName.replace('.md', ''),
				filePath: specFile.filePath,
				createdAt: new Date().toISOString(),
				status: 'Draft',
				priority: 'To be determined',
				estimatedEffort: 'To be estimated',
				targetRelease: 'To be planned',
				dependencies: [],
			});
			await this.workspaceManager.saveConfig();
			this.logger.info('Project tracking updated', {
				specId: specFile.fileName.replace('.md', ''),
			});
		} else {
			this.logger.warn('Project tracking not found, skipping update.');
		}
	}

	/**
	 * Extract todos (checkboxes) from markdown content
	 * @param {string} markdown
	 * @returns {Array<string>} Array of todo strings
	 */
	extractTodosFromMarkdown(markdown) {
		// More robust: allow for any whitespace and both - or *
		const todoRegex = /^\s*[-*]\s*\[\s*\]\s+(.+)$/gm;
		const todos = [];
		let match;
		while ((match = todoRegex.exec(markdown)) !== null) {
			todos.push(match[1].trim());
		}
		return todos;
	}

	/**
	 * Generate todo creation instructions for embedding in template
	 */
	generateTodoInstructionsForTemplate(specId, specName) {
		const detectedIDEs = utils.detectIDE();
		const editor = detectedIDEs[0] || 'unknown';

		let instructions = `📋 **Auto-Generated Todo Instructions**\n\nThis specification contains checkboxes (todos) that can be automatically created in your editor.\n\n`;

		if (editor.includes('cursor') || editor.includes('copilot')) {
			instructions += `🎯 **For Cursor Users:**\nAfter reviewing this spec, use the todo_write function to create todos:\n\n\`\`\`javascript\ntodo_write({\n  merge: true,\n  todos: [\n    // All checkboxes from this spec will be extracted automatically\n    // Example: { content: "Story 1: Description", status: "pending", id: "${specId}-0" }\n  ]\n});\n\`\`\`\n\n`;
		} else if (editor.includes('cline')) {
			instructions += `🎯 **For Cline Users:**\nAfter reviewing this spec, use the track_progress function to create todos:\n\n\`\`\`javascript\ntrack_progress({\n  spec_id: "${specId}",\n  spec_name: "${specName}",\n  todos: [\n    // All checkboxes from this spec will be extracted automatically\n  ]\n});\n\`\`\`\n\n`;
		} else {
			instructions += `🎯 **Manual Todo Creation:**\nExtract all checkboxes from this specification and create them manually in your todo management system.\n\n`;
		}

		instructions += `💡 **Note:** When you see this specification, the system will automatically extract all \`- [ ]\` checkboxes and provide the exact code to create them in your editor.`;

		return instructions;
	}

	/**
	 * Generate simple todo creation instructions for LLM
	 */
	generateTodoInstructions(todos, specId, specName, editor) {
		const todoList = todos.map((todo, idx) => `${idx + 1}. ${todo}`).join('\n');

		let instructions = `🔄 TODO CREATION REQUEST\n\nI've extracted ${todos.length} todos from the specification "${specName}" (ID: ${specId}):\n\n${todoList}\n`;

		if (editor.includes('cursor') || editor.includes('copilot')) {
			instructions += `\n💡 Please use the todo_write function to create these todos:\n\n`;
			instructions += `todo_write({\n  merge: true,\n  todos: [\n`;
			instructions += todos
				.map(
					(todo, idx) =>
						`    { content: "${todo.replace(/"/g, '\\"')}", status: "pending", id: "${specId}-${idx}" }`
				)
				.join(',\n');
			instructions += `\n  ]\n});`;
		} else if (editor.includes('cline')) {
			instructions += `\n💡 Please use the track_progress function to create these todos:\n\n`;
			instructions += `track_progress({\n  spec_id: "${specId}",\n  spec_name: "${specName}",\n  todos: ${JSON.stringify(todos, null, 2)}\n});`;
		} else {
			instructions += `\n💡 Please create these todos manually in your editor or todo management system.`;
		}

		return instructions;
	}
}

module.exports = { CreateSpecWorkflow };
