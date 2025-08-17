const { Logger } = require('../core/logger');
const fs = require('fs-extra');
const path = require('path');

/**
 * AI Assistant Integration Layer
 * Handles Model Context Protocol (MCP) integration and AI assistant functionality
 */
class AIIntegration {
	constructor(commander) {
		this.commander = commander;
		this.logger = new Logger('AIIntegration');
		this.mcpTools = new Map();
		this.isInitialized = false;
		this.mcpServer = null;
	}

	/**
	 * Initialize AI assistant integration
	 */
	async initialize() {
		this.logger.info('Initializing AI assistant integration...');

		try {
			// Register MCP tools
			await this.registerMCPTools();

			// Set up MCP server if needed
			await this.setupMCPServer();

			// Configure AI assistant-specific settings
			await this.configureAISettings();

			this.isInitialized = true;
			this.logger.info('AI assistant integration initialized successfully');
		} catch (error) {
			this.logger.error('Failed to initialize AI assistant integration:', error);
			throw error;
		}
	}

	/**
	 * Register Model Context Protocol tools
	 */
	async registerMCPTools() {
		this.logger.debug('Registering MCP tools...');

		// Core workflow execution tool
		this.registerTool('dev_captain_execute', {
			description: 'Execute Dev Captain workflows and commands',
			parameters: {
				type: 'object',
				properties: {
					command: {
						type: 'string',
						description:
							'Command to execute (initialize, analyze, create-spec, implement, status, etc.)',
						enum: [
							'initialize',
							'analyze',
							'create-spec',
							'create-adr',
							'implement',
							'status',
							'research',
							'focus',
						],
					},
					params: {
						type: 'object',
						description: 'Command parameters',
						properties: {
							name: { type: 'string', description: 'Feature or item name' },
							description: {
								type: 'string',
								description: 'Description or details',
							},
							template: { type: 'string', description: 'Template to use' },
							depth: { type: 'string', description: 'Analysis depth' },
							format: { type: 'string', description: 'Output format' },
						},
					},
				},
				required: ['command'],
			},
			handler: this.handleExecuteCommand.bind(this),
		});

		// Project status tool
		this.registerTool('dev_captain_status', {
			description: 'Get comprehensive project status and progress information',
			parameters: {
				type: 'object',
				properties: {
					format: {
						type: 'string',
						description: 'Output format',
						enum: ['markdown', 'json', 'summary'],
						default: 'summary',
					},
					sections: {
						type: 'array',
						description: 'Sections to include',
						items: {
							type: 'string',
							enum: [
								'overview',
								'specs',
								'progress',
								'recommendations',
								'metrics',
							],
						},
					},
				},
			},
			handler: this.handleStatusCommand.bind(this),
		});

		// Specification management tool
		this.registerTool('dev_captain_specs', {
			description:
				'Manage feature specifications - list, create, or get details',
			parameters: {
				type: 'object',
				properties: {
					action: {
						type: 'string',
						description: 'Action to perform',
						enum: ['list', 'create', 'get', 'update'],
						default: 'list',
					},
					specId: {
						type: 'string',
						description: 'Specification ID (for get/update actions)',
					},
					name: {
						type: 'string',
						description: 'Feature name (for create action)',
					},
					description: {
						type: 'string',
						description: 'Feature description (for create action)',
					},
				},
			},
			handler: this.handleSpecsCommand.bind(this),
		});

		// Project analysis tool
		this.registerTool('dev_captain_analyze', {
			description: 'Analyze codebase structure, dependencies, and patterns',
			parameters: {
				type: 'object',
				properties: {
					depth: {
						type: 'string',
						description: 'Analysis depth',
						enum: ['quick', 'standard', 'deep'],
						default: 'standard',
					},
					focus: {
						type: 'array',
						description: 'Focus areas for analysis',
						items: {
							type: 'string',
							enum: [
								'architecture',
								'dependencies',
								'tests',
								'security',
								'performance',
							],
						},
					},
				},
			},
			handler: this.handleAnalyzeCommand.bind(this),
		});

		// Workflow help tool
		this.registerTool('dev_captain_help', {
			description:
				'Get help information about Dev Captain commands and workflows',
			parameters: {
				type: 'object',
				properties: {
					command: {
						type: 'string',
						description: 'Specific command to get help for',
					},
				},
			},
			handler: this.handleHelpCommand.bind(this),
		});

		this.logger.debug(`Registered ${this.mcpTools.size} MCP tools`);
	}

	/**
	 * Register a single MCP tool
	 * @param {string} name - Tool name
	 * @param {object} definition - Tool definition
	 */
	registerTool(name, definition) {
		this.mcpTools.set(name, definition);
		this.logger.debug(`Registered MCP tool: ${name}`);
	}

	/**
	 * Set up MCP server for AI assistant communication
	 */
	async setupMCPServer() {
		// This would set up a local MCP server if needed
		// For now, we'll create the MCP configuration files
		await this.createMCPConfiguration();
	}

	/**
	 * Create MCP configuration files for AI assistants
	 */
	async createMCPConfiguration() {
		const mcpConfig = {
			tools: Array.from(this.mcpTools.entries()).map(([name, definition]) => ({
				name,
				description: definition.description,
				parameters: definition.parameters,
			})),
			servers: [
				{
					name: 'dev-captain',
					description: 'Dev Captain workflow system',
					endpoint: 'local://dev-captain',
					tools: Array.from(this.mcpTools.keys()),
				},
			],
			version: '1.0.0',
			protocol: 'mcp',
		};

		// Save MCP configuration (this would be read by AI assistants)
		const mcpPath = path.join(
			process.cwd(),
			'.dev-captain',
			'mcp',
			'tools.json'
		);
		await fs.ensureDir(path.dirname(mcpPath));
		await fs.writeJson(mcpPath, mcpConfig, { spaces: 2 });

		this.logger.debug('Created MCP configuration file');
	}

	/**
	 * Configure AI assistant-specific settings
	 */
	async configureAISettings() {
		// Create AI assistant configuration that integrates with Dev Captain
		const aiConfig = {
			name: 'Dev Captain Integration',
			description: 'Development Workflow System',
			commands: {
				prefix: 'dc.',
				aliases: {
					init: 'initialize',
					spec: 'create-spec',
					adr: 'create-adr',
					impl: 'implement',
				},
			},
			workflows: {
				'feature-development': {
					steps: ['research', 'create-spec', 'implement', 'review'],
					description: 'Complete feature development workflow',
				},
				'bug-fix': {
					steps: ['analyze', 'create-spec', 'implement'],
					description: 'Bug fix workflow',
				},
			},
			integrations: {
				vscode: true,
				mcp: true,
				fileSystem: true,
			},
		};

		const aiConfigPath = path.join(
			process.cwd(),
			'.dev-captain',
			'ai-config.json'
		);
		await fs.writeJson(aiConfigPath, aiConfig, { spaces: 2 });

		this.logger.debug('Created AI assistant configuration');
	}

	// MCP Tool Handlers

	/**
	 * Handle execute command tool
	 * @param {object} params - Tool parameters
	 * @returns {object} Execution result
	 */
	async handleExecuteCommand(params) {
		const { command, params: commandParams = {} } = params;

		this.logger.info(`Executing command via MCP: ${command}`);

		try {
			// Add workspace root if not provided
			if (!commandParams.workspaceRoot) {
				commandParams.workspaceRoot = process.cwd();
			}

			// Execute command through commander
			const result = await this.commander.execute(command, commandParams);

			return {
				success: result.success,
				data: result.data,
				message: result.success
					? `Command '${command}' executed successfully`
					: `Command '${command}' failed: ${result.error}`,
				executionTime: result.executionTime,
			};
		} catch (error) {
			this.logger.error(`MCP command execution failed: ${command}`, error);
			return {
				success: false,
				error: error.message,
				message: `Failed to execute command '${command}': ${error.message}`,
			};
		}
	}

	/**
	 * Handle status command tool
	 * @param {object} params - Tool parameters
	 * @returns {object} Status information
	 */
	async handleStatusCommand(params) {
		const { format = 'summary', sections } = params;

		try {
			const result = await this.commander.execute('status', {
				workspaceRoot: process.cwd(),
				format,
				sections,
			});

			return {
				success: true,
				status: result.data,
				report: result.data.statusReport,
				format,
			};
		} catch (error) {
			this.logger.error('MCP status command failed:', error);
			return {
				success: false,
				error: error.message,
			};
		}
	}

	/**
	 * Handle specifications management tool
	 * @param {object} params - Tool parameters
	 * @returns {object} Specifications result
	 */
	async handleSpecsCommand(params) {
		const { action = 'list', specId, name, description } = params;

		try {
			switch (action) {
				case 'list':
					// Get list of all specifications
					const workspaceManager = this.commander.workspaceManager;
					await workspaceManager.loadConfig(process.cwd());
					const specs = await workspaceManager.getSpecs();

					return {
						success: true,
						action: 'list',
						specifications: specs.map((spec) => ({
							id: spec.id,
							name: spec.name,
							fileName: spec.fileName,
							lastModified: spec.lastModified,
						})),
					};

				case 'create':
					if (!name) {
						return {
							success: false,
							error: 'Name is required for create action',
						};
					}

					const createResult = await this.commander.execute('create-spec', {
						name,
						description,
						workspaceRoot: process.cwd(),
					});

					return {
						success: createResult.success,
						action: 'create',
						specification: createResult.data,
					};

				case 'get':
					if (!specId) {
						return {
							success: false,
							error: 'Spec ID is required for get action',
						};
					}

					// Find and return specific specification
					// This would be implemented based on how specs are stored
					return {
						success: true,
						action: 'get',
						specId,
						message: 'Get specification functionality not yet implemented',
					};

				default:
					return {
						success: false,
						error: `Unknown action: ${action}`,
					};
			}
		} catch (error) {
			this.logger.error('MCP specs command failed:', error);
			return {
				success: false,
				error: error.message,
			};
		}
	}

	/**
	 * Handle analyze command tool
	 * @param {object} params - Tool parameters
	 * @returns {object} Analysis result
	 */
	async handleAnalyzeCommand(params) {
		const { depth = 'standard', focus } = params;

		try {
			const result = await this.commander.execute('analyze', {
				workspaceRoot: process.cwd(),
				depth,
				focus,
			});

			return {
				success: result.success,
				analysis: result.data.analysis,
				recommendations: result.data.recommendations,
				reportPath: result.data.reportPath,
				executionTime: result.executionTime,
			};
		} catch (error) {
			this.logger.error('MCP analyze command failed:', error);
			return {
				success: false,
				error: error.message,
			};
		}
	}

	/**
	 * Handle help command tool
	 * @param {object} params - Tool parameters
	 * @returns {object} Help information
	 */
	async handleHelpCommand(params) {
		const { command } = params;

		try {
			if (command) {
				// Get help for specific command
				const help = this.commander.getHelp(command);
				if (help) {
					return {
						success: true,
						command,
						help,
					};
				} else {
					return {
						success: false,
						error: `Unknown command: ${command}`,
					};
				}
			} else {
				// Get list of all available commands
				const commands = this.commander.getAvailableCommands();
				return {
					success: true,
					commands: commands.map((cmd) => ({
						name: cmd.name,
						description: cmd.description,
						category: cmd.category,
						usage: `dc.${cmd.name}`,
					})),
					overview: this.getOverviewHelp(),
				};
			}
		} catch (error) {
			this.logger.error('MCP help command failed:', error);
			return {
				success: false,
				error: error.message,
			};
		}
	}

	/**
	 * Get overview help information
	 * @returns {object} Overview help
	 */
	getOverviewHelp() {
		return {
			description:
				'Dev Captain is a development workflow system compatible with AI assistants',
			quickStart: [
				'1. Run `dc.initialize` to set up your project',
				'2. Use `dc.analyze` to understand your codebase',
				'3. Create specifications with `dc.create-spec "feature-name"`',
				'4. Implement with `dc.implement "spec-id"`',
			],
			categories: {
				setup: ['initialize', 'analyze'],
				planning: ['create-spec', 'create-adr', 'research'],
				implementation: ['implement', 'focus', 'review'],
				management: ['status', 'sync-issues'],
			},
		};
	}

	/**
	 * Execute a workflow through AI assistant context
	 * @param {string} workflowName - Name of workflow to execute
	 * @param {object} context - AI assistant context information
	 * @param {object} params - Workflow parameters
	 * @returns {object} Execution result
	 */
	async executeWorkflowWithContext(workflowName, context, params) {
		this.logger.info(`Executing workflow with AI context: ${workflowName}`);

		try {
			// Enhance parameters with AI assistant context
			const enhancedParams = {
				...params,
				aiContext: context,
				workspaceRoot: context.workspaceRoot || process.cwd(),
			};

			// Execute through commander
			const result = await this.commander.execute(workflowName, enhancedParams);

			// Post-process for AI assistant integration
			if (result.success && result.data) {
				await this.postProcessForAI(workflowName, result.data, context);
			}

			return result;
		} catch (error) {
			this.logger.error(
				`Workflow execution with context failed: ${workflowName}`,
				error
			);
			throw error;
		}
	}

	/**
	 * Post-process workflow results for AI assistant integration
	 * @param {string} workflowName - Name of executed workflow
	 * @param {object} data - Workflow result data
	 * @param {object} context - AI assistant context
	 */
	async postProcessForAI(workflowName, data, context) {
		switch (workflowName) {
			case 'initialize':
				// Suggest next actions to AI assistant
				await this.suggestNextActions([
					'Run analysis: dc.analyze',
					'Create first specification: dc.create-spec "feature-name"',
				]);
				break;

			case 'analyze':
				// Highlight important findings
				if (data.recommendations?.length > 0) {
					await this.highlightRecommendations(data.recommendations);
				}
				break;

			case 'create-spec':
				// Suggest implementation
				await this.suggestNextActions([
					`Start implementation: dc.implement "${data.specId}"`,
				]);
				break;
		}
	}

	/**
	 * Suggest next actions to AI assistant
	 * @param {array} actions - Array of suggested actions
	 */
	async suggestNextActions(actions) {
		this.logger.info('Suggested next actions:', actions);
		// In a real implementation, this would send suggestions to the AI assistant's UI
	}

	/**
	 * Highlight recommendations to AI assistant
	 * @param {array} recommendations - Array of recommendations
	 */
	async highlightRecommendations(recommendations) {
		const highPriority = recommendations.filter((r) => r.priority === 'high');
		if (highPriority.length > 0) {
			this.logger.info(
				'High priority recommendations:',
				highPriority.map((r) => r.title)
			);
		}
	}

	/**
	 * Check if AI assistant integration is available
	 * @returns {boolean} True if AI assistant is available
	 */
	isAIAvailable() {
		// Check for AI assistant environment indicators
		return (
			process.env.AI_ASSISTANT_AVAILABLE === 'true' ||
			process.env.MCP_SERVER === 'true' ||
			this.isInitialized
		);
	}

	/**
	 * Get MCP tool definitions for external consumption
	 * @returns {array} Array of MCP tool definitions
	 */
	getMCPToolDefinitions() {
		return Array.from(this.mcpTools.entries()).map(([name, definition]) => ({
			name,
			description: definition.description,
			parameters: definition.parameters,
		}));
	}

	/**
	 * Cleanup integration resources
	 */
	cleanup() {
		this.logger.info('Cleaning up AI assistant integration...');

		if (this.mcpServer) {
			// Clean up MCP server if running
			this.mcpServer = null;
		}

		this.mcpTools.clear();
		this.isInitialized = false;

		this.logger.info('AI assistant integration cleanup completed');
	}
}

module.exports = { AIIntegration };
