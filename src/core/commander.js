const { Logger } = require('./logger');
const { InitializeWorkflow } = require('../workflows/initialize');
const { AnalyzeWorkflow } = require('../workflows/analyze');
const { CreateSpecWorkflow } = require('../workflows/createSpec');
const { CreateTodosWorkflow } = require('../workflows/createTodos');
const { StatusWorkflow } = require('../workflows/status');
const { ImplementWorkflow } = require('../workflows/implement');

/**
 * Command Registry and Execution Engine
 * Central hub for all Dev Jaanu commands and workflows
 */
class Commander {
	constructor(workspaceManager) {
		this.workspaceManager = workspaceManager;
		this.logger = new Logger('Commander');
		this.workflows = new Map();
		this.activeWorkflows = new Map();

		this.registerWorkflows();
	}

	/**
	 * Register all available workflows
	 */
	registerWorkflows() {
		const workflows = [
			new InitializeWorkflow(this.workspaceManager),
			new AnalyzeWorkflow(this.workspaceManager),
			new CreateSpecWorkflow(this.workspaceManager),
			new CreateTodosWorkflow(this.workspaceManager),
			new StatusWorkflow(this.workspaceManager),
			new ImplementWorkflow(this.workspaceManager),
		];

		workflows.forEach((workflow) => {
			this.workflows.set(workflow.name, workflow);
			this.logger.debug(`Registered workflow: ${workflow.name}`);
		});
	}

	/**
	 * Execute a command/workflow
	 * @param {string} commandName - Name of the command to execute
	 * @param {object} params - Parameters for the command
	 * @returns {Promise<object>} Result object with success/error status
	 */
	async execute(commandName, params = {}) {
		this.logger.info(`Executing command: ${commandName}`);

		try {
			// Check if workflow exists
			if (!this.workflows.has(commandName)) {
				throw new Error(`Unknown command: ${commandName}`);
			}

			const workflow = this.workflows.get(commandName);

			// Check if workflow is already running
			if (this.activeWorkflows.has(commandName)) {
				throw new Error(`Workflow ${commandName} is already running`);
			}

			// Mark workflow as active
			this.activeWorkflows.set(commandName, {
				startTime: Date.now(),
				params,
			});

			// Execute workflow
			const result = await workflow.execute(params);

			// Mark workflow as completed
			this.activeWorkflows.delete(commandName);

			this.logger.info(`Command ${commandName} completed successfully`);
			return {
				success: true,
				data: result,
				executionTime:
					Date.now() - this.activeWorkflows.get(commandName)?.startTime || 0,
			};
		} catch (error) {
			// Clean up active workflow tracking
			this.activeWorkflows.delete(commandName);

			this.logger.error(`Command ${commandName} failed:`, error);
			return {
				success: false,
				error: error.message,
				stack: error.stack,
			};
		}
	}

	/**
	 * Get list of available commands
	 * @returns {Array<object>} Array of command information
	 */
	getAvailableCommands() {
		return Array.from(this.workflows.values()).map((workflow) => ({
			name: workflow.name,
			description: workflow.description,
			category: workflow.category,
			parameters: workflow.parameters,
		}));
	}

	/**
	 * Get status of active workflows
	 * @returns {Array<object>} Array of active workflow status
	 */
	getActiveWorkflows() {
		return Array.from(this.activeWorkflows.entries()).map(([name, info]) => ({
			name,
			startTime: info.startTime,
			duration: Date.now() - info.startTime,
			params: info.params,
		}));
	}

	/**
	 * Cancel a running workflow
	 * @param {string} commandName - Name of the workflow to cancel
	 * @returns {boolean} True if workflow was cancelled
	 */
	async cancelWorkflow(commandName) {
		if (!this.activeWorkflows.has(commandName)) {
			return false;
		}

		const workflow = this.workflows.get(commandName);
		if (workflow && typeof workflow.cancel === 'function') {
			await workflow.cancel();
		}

		this.activeWorkflows.delete(commandName);
		this.logger.info(`Workflow ${commandName} cancelled`);
		return true;
	}

	/**
	 * Validate command parameters
	 * @param {string} commandName - Name of the command
	 * @param {object} params - Parameters to validate
	 * @returns {object} Validation result
	 */
	validateParameters(commandName, params) {
		if (!this.workflows.has(commandName)) {
			return {
				valid: false,
				error: `Unknown command: ${commandName}`,
			};
		}

		const workflow = this.workflows.get(commandName);

		if (typeof workflow.validateParameters === 'function') {
			return workflow.validateParameters(params);
		}

		return { valid: true };
	}

	/**
	 * Get workflow help information
	 * @param {string} commandName - Name of the command
	 * @returns {object} Help information
	 */
	getHelp(commandName) {
		if (!this.workflows.has(commandName)) {
			return null;
		}

		const workflow = this.workflows.get(commandName);
		return {
			name: workflow.name,
			description: workflow.description,
			category: workflow.category,
			parameters: workflow.parameters,
			examples: workflow.examples || [],
			usage: workflow.usage || `dj.${commandName}`,
		};
	}

	/**
	 * Register a new workflow dynamically
	 * @param {object} workflow - Workflow instance to register
	 */
	registerWorkflow(workflow) {
		if (!workflow.name) {
			throw new Error('Workflow must have a name');
		}

		this.workflows.set(workflow.name, workflow);
		this.logger.info(`Dynamically registered workflow: ${workflow.name}`);
	}

	/**
	 * Unregister a workflow
	 * @param {string} workflowName - Name of the workflow to unregister
	 */
	unregisterWorkflow(workflowName) {
		if (this.activeWorkflows.has(workflowName)) {
			this.cancelWorkflow(workflowName);
		}

		const removed = this.workflows.delete(workflowName);
		if (removed) {
			this.logger.info(`Unregistered workflow: ${workflowName}`);
		}
		return removed;
	}
}

module.exports = { Commander };
