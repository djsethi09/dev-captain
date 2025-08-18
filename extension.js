const vscode = require('vscode');
const path = require('path');
const fs = require('fs-extra');
const { Commander } = require('./src/core/commander');
const { WorkspaceManager } = require('./src/core/workspace');
const { AIIntegration } = require('./src/integrations/ai');
const { Logger } = require('./src/core/logger');

/**
 * VS Code Extension Entry Point for Dev Jaanu
 * Handles activation, command registration, and workspace management
 */

let commander;
let workspaceManager;
let aiIntegration;
let logger;

/**
 * Extension activation function
 * Called when the extension is activated
 */
async function activate(context) {
	logger = new Logger('DevJaanu');
	logger.info('Activating Dev Jaanu extension...');

	try {
		// Initialize core components
		workspaceManager = new WorkspaceManager();
		commander = new Commander(workspaceManager);
		aiIntegration = new AIIntegration(commander);

		// Check if workspace is available
		const workspaceFolders = vscode.workspace.workspaceFolders;
		if (!workspaceFolders) {
			logger.warn('No workspace folder found');
			vscode.window.showWarningMessage(
				'Dev Jaanu requires an open workspace folder to function properly.'
			);
			return;
		}

		// Initialize workspace if configured
		const config = vscode.workspace.getConfiguration('dev-jaanu');
		if (config.get('autoInitialize', true)) {
			await initializeWorkspaceIfNeeded();
		}

		// Register all commands
		registerCommands(context);

		// Set up workspace watchers
		setupWorkspaceWatchers(context);

		// Initialize AI assistant integration
		await aiIntegration.initialize();

		logger.info('Dev Jaanu extension activated successfully');
		vscode.window.showInformationMessage(
			'Dev Jaanu is ready! Use Ctrl+Shift+P and search for "Dev Jaanu" commands.'
		);
	} catch (error) {
		logger.error('Failed to activate Dev Jaanu:', error);
		vscode.window.showErrorMessage(
			`Failed to activate Dev Jaanu: ${error.message}`
		);
	}
}

/**
 * Register all VS Code commands
 */
function registerCommands(context) {
	const commands = [
		// Project Setup & Analysis
		{
			command: 'dj.initialize',
			handler: handleInitialize,
		},
		{
			command: 'dj.analyze',
			handler: handleAnalyze,
		},
		{
			command: 'dj.setup-docs',
			handler: handleSetupDocs,
		},

		// Requirements & Planning
		{
			command: 'dj.create-spec',
			handler: handleCreateSpec,
		},
		{
			command: 'dj.create-adr',
			handler: handleCreateADR,
		},
		{
			command: 'dj.create-stories',
			handler: handleCreateStories,
		},
		{
			command: 'dj.research',
			handler: handleResearch,
		},

		// Implementation
		{
			command: 'dj.implement',
			handler: handleImplement,
		},
		{
			command: 'dj.focus',
			handler: handleFocus,
		},
		{
			command: 'dj.review',
			handler: handleReview,
		},

		// Management
		{
			command: 'dj.status',
			handler: handleStatus,
		},
		{
			command: 'dj.sync-issues',
			handler: handleSyncIssues,
		},
		{
			command: 'dj.update-roadmap',
			handler: handleUpdateRoadmap,
		},
	];

	// Register each command
	commands.forEach(({ command, handler }) => {
		const disposable = vscode.commands.registerCommand(command, handler);
		context.subscriptions.push(disposable);
		logger.debug(`Registered command: ${command}`);
	});
}

/**
 * Set up workspace file watchers
 */
function setupWorkspaceWatchers(context) {
	// Watch for changes to Dev Jaanu configuration files
	const watcher =
		vscode.workspace.createFileSystemWatcher('**/.dev-jaanu/**/*');

	watcher.onDidChange(async (uri) => {
		logger.debug(`Dev Jaanu file changed: ${uri.fsPath}`);
		// Handle configuration changes
		await workspaceManager.handleConfigChange(uri.fsPath);
	});

	context.subscriptions.push(watcher);
}

/**
 * Initialize workspace if needed
 */
async function initializeWorkspaceIfNeeded() {
	const workspaceRoot = vscode.workspace.workspaceFolders[0].uri.fsPath;
	const captainDir = path.join(workspaceRoot, '.dj');

	if (!(await fs.pathExists(captainDir))) {
		logger.info('Auto-initializing Dev Jaanu workspace...');
		await workspaceManager.initialize(workspaceRoot);
	}
}

// Command Handlers

async function handleInitialize() {
	try {
		const workspaceRoot = vscode.workspace.workspaceFolders[0].uri.fsPath;

		const result = await vscode.window.withProgress(
			{
				location: vscode.ProgressLocation.Notification,
				title: 'Initializing Dev Jaanu',
				cancellable: false,
			},
			async (progress) => {
				progress.report({
					increment: 0,
					message: 'Setting up workspace structure...',
				});
				return await commander.execute('initialize', { workspaceRoot });
			}
		);

		if (result.success) {
			vscode.window.showInformationMessage(
				'Dev Jaanu initialized successfully!'
			);
			// Open the main documentation file
			const docPath = path.join(workspaceRoot, '.dev-jaanu', 'dj.md');
			if (await fs.pathExists(docPath)) {
				const doc = await vscode.workspace.openTextDocument(docPath);
				await vscode.window.showTextDocument(doc);
			}
		} else {
			throw new Error(result.error);
		}
	} catch (error) {
		logger.error('Initialize command failed:', error);
		vscode.window.showErrorMessage(`Failed to initialize: ${error.message}`);
	}
}

async function handleAnalyze() {
	try {
		const result = await vscode.window.withProgress(
			{
				location: vscode.ProgressLocation.Notification,
				title: 'Analyzing codebase',
				cancellable: true,
			},
			async (progress, token) => {
				return await commander.execute('analyze', {
					workspaceRoot: vscode.workspace.workspaceFolders[0].uri.fsPath,
					cancellationToken: token,
				});
			}
		);

		if (result.success) {
			vscode.window.showInformationMessage('Codebase analysis completed!');
			// Show analysis results
			if (result.data.reportPath) {
				const doc = await vscode.workspace.openTextDocument(
					result.data.reportPath
				);
				await vscode.window.showTextDocument(doc);
			}
		} else {
			throw new Error(result.error);
		}
	} catch (error) {
		logger.error('Analyze command failed:', error);
		vscode.window.showErrorMessage(`Analysis failed: ${error.message}`);
	}
}

async function handleCreateSpec() {
	try {
		const featureName = await vscode.window.showInputBox({
			prompt: 'Enter feature name',
			placeholder: 'e.g., user-authentication',
		});

		if (!featureName) return;

		const description = await vscode.window.showInputBox({
			prompt: 'Enter feature description',
			placeholder: 'Brief description of the feature',
		});

		const result = await commander.execute('create-spec', {
			name: featureName,
			description: description || '',
			workspaceRoot: vscode.workspace.workspaceFolders[0].uri.fsPath,
		});

		if (result.success) {
			vscode.window.showInformationMessage(
				`Feature specification created: ${result.data.specId}`
			);
			// Open the created specification
			if (result.data.filePath) {
				const doc = await vscode.workspace.openTextDocument(
					result.data.filePath
				);
				await vscode.window.showTextDocument(doc);
			}
		} else {
			throw new Error(result.error);
		}
	} catch (error) {
		logger.error('Create spec command failed:', error);
		vscode.window.showErrorMessage(
			`Failed to create specification: ${error.message}`
		);
	}
}

async function handleStatus() {
	try {
		const result = await commander.execute('status', {
			workspaceRoot: vscode.workspace.workspaceFolders[0].uri.fsPath,
		});

		if (result.success) {
			// Show status in a new editor
			const doc = await vscode.workspace.openTextDocument({
				content: result.data.statusReport,
				language: 'markdown',
			});
			await vscode.window.showTextDocument(doc);
		} else {
			throw new Error(result.error);
		}
	} catch (error) {
		logger.error('Status command failed:', error);
		vscode.window.showErrorMessage(`Failed to get status: ${error.message}`);
	}
}

// Placeholder handlers for other commands
async function handleSetupDocs() {
	await showNotImplemented('setup-docs');
}
async function handleCreateADR() {
	await showNotImplemented('create-adr');
}
async function handleCreateStories() {
	await showNotImplemented('create-stories');
}
async function handleResearch() {
	await showNotImplemented('research');
}
async function handleImplement() {
	await showNotImplemented('implement');
}
async function handleFocus() {
	await showNotImplemented('focus');
}
async function handleReview() {
	await showNotImplemented('review');
}
async function handleSyncIssues() {
	await showNotImplemented('sync-issues');
}
async function handleUpdateRoadmap() {
	await showNotImplemented('update-roadmap');
}

async function showNotImplemented(commandName) {
	vscode.window.showInformationMessage(
		`Command '${commandName}' is not yet implemented. Coming soon!`
	);
}

/**
 * Extension deactivation function
 */
function deactivate() {
	logger.info('Deactivating Dev Jaanu extension...');

	if (aiIntegration) {
		aiIntegration.cleanup();
	}

	logger.info('Dev Jaanu extension deactivated');
}

module.exports = {
	activate,
	deactivate,
};
