const fs = require('fs-extra');
const path = require('path');
const { Logger } = require('../core/logger');
const utils = require('../core/utils');

/**
 * CreateTodosWorkflow - Extract and create todos from existing specifications
 */
class CreateTodosWorkflow {
	constructor(workspaceManager) {
		this.name = 'create-todos';
		this.description =
			'Extract and create todos from existing specifications in your editor';
		this.category = 'productivity';
		this.workspaceManager = workspaceManager;
		this.logger = new Logger('CreateTodosWorkflow');

		this.parameters = [
			{
				name: 'specId',
				type: 'string',
				required: true,
				description: 'Specification ID, filename, or file path',
			},
		];
	}

	/**
	 * Execute create-todos workflow
	 * @param {Object} options - Workflow options
	 * @param {string} options.specId - Specification ID or file path
	 * @returns {Promise<Object>} Workflow result
	 */
	async execute(options) {
		try {
			this.logger.workflow('create-todos', 'start', 'start', options);

			const { specId, workspaceRoot } = options;
			if (!specId) {
				throw new Error('Specification ID or file path is required');
			}

			// Find and read the specification file
			const specFile = await this.findSpecFile(specId, workspaceRoot);
			const specContent = await fs.readFile(specFile, 'utf8');

			// Extract todos from the specification
			const todos = this.extractTodosFromMarkdown(specContent);

			if (todos.length === 0) {
				this.logger.warn('No todos found in specification');
				return {
					status: 'no-todos',
					message: 'No checkboxes found in the specification',
					filePath: specFile,
				};
			}

			// Detect editor and create todos
			const detectedIDEs = utils.detectIDE();
			const editor = detectedIDEs[0] || 'unknown';

			this.logger.info(
				`Found ${todos.length} todos, detected editor: ${editor}`
			);

			// Generate spec name from file for todo creation
			const specName = path.basename(specFile, '.md');
			const actualSpecId = this.extractSpecIdFromFile(specFile);

			// Try to auto-create todos
			const success = await this.createTodosInEditor(
				todos,
				actualSpecId,
				specName,
				editor
			);

			let result = {
				status: success ? 'created' : 'manual',
				todosCount: todos.length,
				editor: editor,
				specFile: specFile,
				specId: actualSpecId,
				todos: todos,
			};

			if (success) {
				result.message = `Successfully created ${todos.length} todos in ${editor}`;
			} else {
				result.instructions = this.generateManualInstructions(
					todos,
					actualSpecId,
					specName,
					editor
				);
			}

			this.logger.workflow('create-todos', 'complete', 'complete', {
				todosCount: todos.length,
				success: success,
			});

			return result;
		} catch (error) {
			this.logger.workflow('create-todos', 'error', 'error', error);
			throw error;
		}
	}

	/**
	 * Find specification file by ID or path
	 */
	async findSpecFile(specId, workspaceRoot) {
		// If it's already a full path and exists, use it
		if (path.isAbsolute(specId) && (await fs.pathExists(specId))) {
			return specId;
		}

		// If it's a relative path and exists, use it
		if (await fs.pathExists(specId)) {
			return path.resolve(specId);
		}

		// Look in specs directory
		const captainDir =
			this.workspaceManager.captainDir ||
			(this.workspaceManager.workspaceRoot &&
				path.join(this.workspaceManager.workspaceRoot, '.dev-jaanu')) ||
			(workspaceRoot && path.join(workspaceRoot, '.dev-jaanu')) ||
			path.join(process.cwd(), '.dev-jaanu');
		const specsDir = path.join(captainDir, 'specs');

		// Try exact filename
		let specFile = path.join(specsDir, specId);
		if (await fs.pathExists(specFile)) {
			return specFile;
		}

		// Try with .md extension
		specFile = path.join(specsDir, `${specId}.md`);
		if (await fs.pathExists(specFile)) {
			return specFile;
		}

		// Search for files containing the specId
		const files = await fs.readdir(specsDir);
		const matchingFiles = files.filter(
			(file) => file.includes(specId) && file.endsWith('.md')
		);

		if (matchingFiles.length === 1) {
			return path.join(specsDir, matchingFiles[0]);
		}

		if (matchingFiles.length > 1) {
			throw new Error(
				`Multiple specs found matching "${specId}": ${matchingFiles.join(', ')}`
			);
		}

		throw new Error(`Specification not found: ${specId}`);
	}

	/**
	 * Extract spec ID from filename
	 */
	extractSpecIdFromFile(filePath) {
		const filename = path.basename(filePath, '.md');
		// Extract the generated ID part (everything after the last dash sequence)
		const parts = filename.split('-');
		if (parts.length >= 3) {
			// Return the full generated filename as ID
			return filename;
		}
		return filename;
	}

	/**
	 * Extract todos from markdown content
	 */
	extractTodosFromMarkdown(markdown) {
		// More robust: allow for any whitespace and both - or *
		const todoRegex = /^\s*[-*]\s*\[\s*\]\s+(.+)$/gm;
		const todos = [];
		let match;

		while ((match = todoRegex.exec(markdown)) !== null) {
			const todoText = match[1].trim();
			if (todoText) {
				todos.push(todoText);
			}
		}

		return todos;
	}

	/**
	 * Create todos in the detected editor
	 */
	async createTodosInEditor(todos, specId, specName, editor) {
		try {
			if (editor.includes('cursor') || editor.includes('copilot')) {
				// Check if todo_write is available
				if (typeof todo_write === 'function') {
					this.logger.info(`Creating ${todos.length} todos in Cursor...`);

					const todoObjects = todos.map((todo, idx) => ({
						content: todo,
						status: 'pending',
						id: `${specId}-${idx}`,
					}));

					await todo_write({
						merge: true,
						todos: todoObjects,
					});

					this.logger.info(
						`✅ Successfully created ${todos.length} todos in Cursor`
					);
					return true;
				} else {
					this.logger.warn(
						'todo_write function not available in current context'
					);
				}
			} else if (editor.includes('cline')) {
				// Check if track_progress is available
				if (typeof track_progress === 'function') {
					this.logger.info(`Creating ${todos.length} todos in Cline...`);

					await track_progress({
						spec_id: specId,
						spec_name: specName,
						todos: todos,
					});

					this.logger.info(
						`✅ Successfully created ${todos.length} todos in Cline`
					);
					return true;
				} else {
					this.logger.warn(
						'track_progress function not available in current context'
					);
				}
			}
		} catch (error) {
			this.logger.error('Failed to create todos in editor:', error);
		}

		return false;
	}

	/**
	 * Generate manual instructions for todo creation
	 */
	generateManualInstructions(todos, specId, specName, editor) {
		const todoList = todos.map((todo, idx) => `${idx + 1}. ${todo}`).join('\n');

		let instructions = `🔄 TODO CREATION INSTRUCTIONS\n\nExtracted ${todos.length} todos from specification "${specName}" (ID: ${specId}):\n\n${todoList}\n\n`;

		if (editor.includes('cursor') || editor.includes('copilot')) {
			instructions += `🎯 **For Cursor Users:**\nExecute this code to create todos:\n\n`;
			instructions += `todo_write({\n  merge: true,\n  todos: [\n`;
			todos.forEach((todo, idx) => {
				instructions += `    { content: "${todo.replace(/"/g, '\\"')}", status: "pending", id: "${specId}-${idx}" },\n`;
			});
			instructions += `  ]\n});`;
		} else if (editor.includes('cline')) {
			instructions += `🎯 **For Cline Users:**\nExecute this code to create todos:\n\n`;
			instructions += `track_progress({\n  spec_id: "${specId}",\n  spec_name: "${specName}",\n  todos: ${JSON.stringify(todos, null, 2)}\n});`;
		} else {
			instructions += `🎯 **Manual Todo Creation:**\nCreate these todos manually in your todo management system.`;
		}

		return instructions;
	}
}

module.exports = { CreateTodosWorkflow };
