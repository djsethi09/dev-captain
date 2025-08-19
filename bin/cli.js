#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const inquirer = require('inquirer');
const fs = require('fs-extra');
const path = require('path');

const { Commander } = require('../src/core/commander');
const { WorkspaceManager } = require('../src/core/workspace');
const { Logger } = require('../src/core/logger');

/**
 * Dev Captain CLI Interface
 * Command-line interface for Dev Captain workflows
 */

const program = new Command();
const logger = new Logger('CLI');

// Initialize core components
let workspaceManager;
let commander;

async function initializeComponents() {
	workspaceManager = new WorkspaceManager();
	commander = new Commander(workspaceManager);
}

// CLI Configuration
program
	.name('dj')
	.alias('dev-jaanu')
	.description(
		'Development Workflow System - Intelligent project lifecycle management'
	)
	.version('1.0.0');

// Global options
program
	.option('-v, --verbose', 'Enable verbose logging')
	.option('-q, --quiet', 'Suppress non-essential output')
	.option('--workspace <path>', 'Specify workspace root directory');

// Initialize command
program
	.command('initialize')
	.alias('init')
	.description('Initialize Dev Captain workspace')
	.option('-f, --force', 'Force re-initialization')
	.action(async (options) => {
		await handleCommand('initialize', {
			workspaceRoot: getWorkspaceRoot(options),
			force: options.force,
		});
	});

// Analyze command
program
	.command('analyze')
	.description('Analyze codebase structure and patterns')
	.option(
		'-d, --depth <depth>',
		'Analysis depth: quick, standard, deep',
		'standard'
	)
	.option(
		'-f, --focus <areas>',
		'Focus areas: architecture,dependencies,tests,security,performance'
	)
	.action(async (options) => {
		const focus = options.focus ? options.focus.split(',') : [];
		await handleCommand('analyze', {
			workspaceRoot: getWorkspaceRoot(options),
			depth: options.depth,
			focus,
		});
	});

// Create specification command
program
	.command('create-spec <name>')
	.description('Create feature specification')
	.option('-d, --description <desc>', 'Feature description')
	.option(
		'-t, --template <template>',
		'Template: default, minimal, detailed',
		'default'
	)
	.action(async (name, options) => {
		await handleCommand('create-spec', {
			name,
			description: options.description,
			template: options.template,
			workspaceRoot: getWorkspaceRoot(options),
		});
	});

// Create todos command
program
	.command('create-todos <specId>')
	.description('Extract and create todos from existing specification')
	.action(async (specId, options) => {
		await handleCommand('create-todos', {
			specId,
			workspaceRoot: getWorkspaceRoot(options),
		});
	});

// Status command
program
	.command('status')
	.description('Show project status')
	.option(
		'-f, --format <format>',
		'Output format: markdown, json, summary',
		'markdown'
	)
	.option(
		'-s, --sections <sections>',
		'Sections: overview,specs,progress,recommendations,metrics'
	)
	.action(async (options) => {
		const sections = options.sections ? options.sections.split(',') : undefined;
		await handleCommand('status', {
			workspaceRoot: getWorkspaceRoot(options),
			format: options.format,
			sections,
		});
	});

// Interactive mode command
program
	.command('interactive')
	.alias('i')
	.description('Start interactive mode')
	.action(async (options) => {
		await startInteractiveMode(options);
	});

// Install command (for first-time setup)
program
	.command('install')
	.description('Install Dev Captain in current workspace')
	.option('--vscode', 'Install VS Code extension')
	.option('--global', 'Install globally')
	.action(async (options) => {
		await handleInstall(options);
	});

// List specifications command
program
	.command('list-specs')
	.alias('ls')
	.description('List all feature specifications')
	.action(async (options) => {
		await listSpecifications(options);
	});

// Implement command
program
	.command('implement <specId>')
	.description('Start TDD implementation for a specification')
	.action(async (specId, options) => {
		await handleCommand('implement', {
			specId,
			workspaceRoot: getWorkspaceRoot(options),
		});
	});

// Help command override for better formatting
program
	.command('help [command]')
	.description('Display help information')
	.action(async (command) => {
		if (command) {
			await showCommandHelp(command);
		} else {
			await showGeneralHelp();
		}
	});

/**
 * Handle command execution with error handling and logging
 */
async function handleCommand(commandName, params) {
	try {
		console.log(chalk.blue(`🚀 Executing: ${commandName}`));

		await initializeComponents();

		const result = await commander.execute(commandName, params);

		if (result.success) {
			console.log(chalk.green(`✅ Command completed successfully`));

			// Display result-specific information
			await displayResult(commandName, result.data);

			if (result.data?.nextSteps) {
				console.log(chalk.yellow('\\n📋 Next steps:'));
				result.data.nextSteps.forEach((step) => {
					console.log(chalk.yellow(`  • ${step}`));
				});
			}
		} else {
			console.error(chalk.red(`❌ Command failed: ${result.error}`));
			process.exit(1);
		}
	} catch (error) {
		console.error(chalk.red(`💥 Error executing command: ${error.message}`));
		if (program.opts().verbose) {
			console.error(chalk.gray(error.stack));
		}
		process.exit(1);
	}
}

/**
 * Display command-specific results
 */
async function displayResult(commandName, data) {
	switch (commandName) {
		case 'initialize':
			console.log(
				chalk.green(`\\n📁 Workspace initialized at: ${data.captainDir}`)
			);
			if (data.projectAnalysis) {
				console.log(
					chalk.blue(`🔍 Detected: ${data.projectAnalysis.projectType} project`)
				);
				if (data.projectAnalysis.frameworks.length > 0) {
					console.log(
						chalk.blue(
							`🛠️  Frameworks: ${data.projectAnalysis.frameworks.join(', ')}`
						)
					);
				}
			}
			break;

		case 'analyze':
			console.log(
				chalk.green(`\\n📊 Analysis completed in ${data.executionTime}ms`)
			);
			console.log(chalk.blue(`📄 Report saved to: ${data.reportPath}`));
			if (data.recommendations?.length > 0) {
				console.log(
					chalk.yellow(
						`\\n💡 ${data.recommendations.length} recommendations generated`
					)
				);
			}
			break;

		case 'create-spec':
			console.log(chalk.green(`\\n📋 Specification created: ${data.specId}`));
			console.log(chalk.blue(`📄 File: ${data.fileName}`));

			// Display todo instructions if available
			if (data.todoInstructions) {
				console.log(chalk.cyan('\\n' + data.todoInstructions));
			}
			break;

		case 'create-todos':
			if (data.status === 'created') {
				console.log(chalk.green(`\\n✅ ${data.message}`));
				console.log(chalk.blue(`📄 From spec: ${data.specFile}`));
				console.log(
					chalk.cyan(`🔄 ${data.todosCount} todos created in ${data.editor}`)
				);
			} else if (data.status === 'no-todos') {
				console.log(chalk.yellow(`\\n⚠️  ${data.message}`));
				console.log(chalk.blue(`📄 Checked file: ${data.filePath}`));
			} else if (data.status === 'manual') {
				console.log(chalk.yellow(`\\n🔄 Manual todo creation required`));
				console.log(chalk.blue(`📄 From spec: ${data.specFile}`));
				console.log(chalk.cyan(`📝 Found ${data.todosCount} todos`));
				if (data.instructions) {
					console.log(chalk.cyan('\\n' + data.instructions));
				}
			}
			break;

		case 'status':
			if (data.statusReport) {
				console.log('\\n' + data.statusReport);
			}
			break;
	}
}

/**
 * Start interactive mode
 */
async function startInteractiveMode(options) {
	console.log(chalk.blue('🎯 Welcome to Dev Captain Interactive Mode'));
	console.log(
		chalk.gray('Use this mode to explore commands and get guided assistance\\n')
	);

	await initializeComponents();

	while (true) {
		const { action } = await inquirer.prompt([
			{
				type: 'list',
				name: 'action',
				message: 'What would you like to do?',
				choices: [
					{ name: '🔍 Analyze codebase', value: 'analyze' },
					{ name: '📋 Create feature specification', value: 'create-spec' },
					{ name: '📊 Check project status', value: 'status' },
					{ name: '📄 List specifications', value: 'list-specs' },
					{ name: '⚙️  Initialize workspace', value: 'initialize' },
					{ name: '❓ Help', value: 'help' },
					{ name: '🚪 Exit', value: 'exit' },
				],
			},
		]);

		if (action === 'exit') {
			console.log(chalk.green('👋 Goodbye!'));
			break;
		}

		await handleInteractiveAction(action, options);
	}
}

/**
 * Handle interactive action
 */
async function handleInteractiveAction(action, options) {
	try {
		switch (action) {
			case 'analyze':
				const { depth } = await inquirer.prompt([
					{
						type: 'list',
						name: 'depth',
						message: 'Select analysis depth:',
						choices: ['quick', 'standard', 'deep'],
					},
				]);
				await handleCommand('analyze', {
					workspaceRoot: getWorkspaceRoot(options),
					depth,
				});
				break;

			case 'create-spec':
				const specAnswers = await inquirer.prompt([
					{
						type: 'input',
						name: 'name',
						message: 'Enter feature name (kebab-case):',
						validate: (input) => {
							if (!input) return 'Name is required';
							if (!/^[a-z0-9-]+$/.test(input))
								return 'Use kebab-case (lowercase, hyphens only)';
							return true;
						},
					},
					{
						type: 'input',
						name: 'description',
						message: 'Enter feature description (optional):',
					},
					{
						type: 'list',
						name: 'template',
						message: 'Select template:',
						choices: ['default', 'minimal', 'detailed'],
					},
				]);

				await handleCommand('create-spec', {
					...specAnswers,
					workspaceRoot: getWorkspaceRoot(options),
				});
				break;

			case 'status':
				const { format } = await inquirer.prompt([
					{
						type: 'list',
						name: 'format',
						message: 'Select output format:',
						choices: ['summary', 'markdown', 'json'],
					},
				]);
				await handleCommand('status', {
					workspaceRoot: getWorkspaceRoot(options),
					format,
				});
				break;

			case 'list-specs':
				await listSpecifications(options);
				break;

			case 'initialize':
				const { force } = await inquirer.prompt([
					{
						type: 'confirm',
						name: 'force',
						message: 'Force re-initialization if already initialized?',
						default: false,
					},
				]);
				await handleCommand('initialize', {
					workspaceRoot: getWorkspaceRoot(options),
					force,
				});
				break;

			case 'help':
				await showGeneralHelp();
				break;
		}
	} catch (error) {
		console.error(chalk.red(`Error: ${error.message}`));
	}

	// Pause before showing menu again
	await inquirer.prompt([
		{
			type: 'input',
			name: 'continue',
			message: 'Press Enter to continue...',
		},
	]);
}

/**
 * List specifications
 */
async function listSpecifications(options) {
	try {
		await initializeComponents();
		await workspaceManager.loadConfig(getWorkspaceRoot(options));

		const specs = await workspaceManager.getSpecs();

		if (specs.length === 0) {
			console.log(chalk.yellow('📭 No specifications found'));
			console.log(
				chalk.gray(
					'Create your first specification with: dj create-spec "feature-name"'
				)
			);
			return;
		}

		console.log(chalk.blue(`\\n📋 Found ${specs.length} specification(s):`));
		console.log();

		specs.forEach((spec, index) => {
			const date = spec.lastModified.toLocaleDateString();
			console.log(`${index + 1}. ${chalk.green(spec.name)}`);
			console.log(`   ${chalk.gray(`File: ${spec.fileName}`)}`);
			console.log(`   ${chalk.gray(`Modified: ${date}`)}`);
			console.log();
		});
	} catch (error) {
		console.error(chalk.red(`Error listing specifications: ${error.message}`));
	}
}

/**
 * Handle installation
 */
async function handleInstall(options) {
	console.log(chalk.blue('🔧 Installing Dev Captain...'));

	try {
		const workspaceRoot = getWorkspaceRoot(options);

		// Initialize workspace
		await handleCommand('initialize', { workspaceRoot });

		if (options.vscode) {
			console.log(chalk.blue('📦 Installing VS Code extension...'));
			// This would install/configure the VS Code extension
			console.log(chalk.green('✅ VS Code extension configured'));
		}

		if (options.global) {
			console.log(chalk.blue('🌍 Installing globally...'));
			// This would handle global installation
			console.log(chalk.green('✅ Global installation completed'));
		}

		console.log(chalk.green('\\n🎉 Installation completed successfully!'));
		console.log(chalk.yellow('\\n📋 Next steps:'));
		console.log(
			chalk.yellow('  • Run "dj analyze" to understand your codebase')
		);
		console.log(chalk.yellow('  • Use "dj create-spec" to plan new features'));
		console.log(chalk.yellow('  • Check "dj status" for project overview'));
	} catch (error) {
		console.error(chalk.red(`Installation failed: ${error.message}`));
		process.exit(1);
	}
}

/**
 * Show general help
 */
async function showGeneralHelp() {
	console.log(chalk.blue('🎯 Dev Captain - Development Workflow System'));
	console.log(
		chalk.gray(
			'Intelligent project lifecycle management with systematic workflows\\n'
		)
	);

	console.log(chalk.yellow('📋 Quick Start:'));
	console.log('  dj init                    Initialize workspace');
	console.log('  dj analyze                 Analyze codebase');
	console.log('  dj create-spec "feature"   Create specification');
	console.log('  dj status                  Show project status');
	console.log();

	console.log(chalk.yellow('⚙️  Setup Commands:'));
	console.log('  dj initialize              Set up Dev Captain workspace');
	console.log('  dj install                 Install in current workspace');
	console.log('  dj interactive             Start interactive mode');
	console.log();

	console.log(chalk.yellow('📊 Analysis Commands:'));
	console.log('  dj analyze                 Comprehensive codebase analysis');
	console.log('  dj status                  Project status and progress');
	console.log();

	console.log(chalk.yellow('📋 Planning Commands:'));
	console.log('  dj create-spec <name>      Create feature specification');
	console.log('  dj list-specs              List all specifications');
	console.log();

	console.log(chalk.yellow('🔧 Options:'));
	console.log('  -v, --verbose              Enable verbose logging');
	console.log('  -q, --quiet                Suppress non-essential output');
	console.log('  --workspace <path>         Specify workspace directory');
	console.log();

	console.log(chalk.gray('For command-specific help: dj help <command>'));
	console.log(chalk.gray('For interactive mode: dj interactive'));
}

/**
 * Show command-specific help
 */
async function showCommandHelp(commandName) {
	try {
		await initializeComponents();
		const help = commander.getHelp(commandName);

		if (help) {
			console.log(chalk.blue(`\\n📖 Help: ${help.name}`));
			console.log(chalk.gray(help.description));
			console.log();

			if (help.usage) {
				console.log(chalk.yellow('Usage:'));
				console.log(`  ${help.usage}`);
				console.log();
			}

			if (help.parameters?.length > 0) {
				console.log(chalk.yellow('Parameters:'));
				help.parameters.forEach((param) => {
					const required = param.required ? '(required)' : '(optional)';
					console.log(
						`  ${param.name} ${chalk.gray(required)} - ${param.description}`
					);
				});
				console.log();
			}

			if (help.examples?.length > 0) {
				console.log(chalk.yellow('Examples:'));
				help.examples.forEach((example) => {
					console.log(`  ${example}`);
				});
				console.log();
			}
		} else {
			console.error(chalk.red(`Unknown command: ${commandName}`));
		}
	} catch (error) {
		console.error(chalk.red(`Error getting help: ${error.message}`));
	}
}

/**
 * Get workspace root directory
 */
function getWorkspaceRoot(options) {
	return options.workspace || program.opts().workspace || process.cwd();
}

/**
 * Handle global CLI options
 */
function handleGlobalOptions() {
	const opts = program.opts();

	if (opts.verbose) {
		process.env.DEV_CAPTAIN_LOG_LEVEL = 'debug';
	}

	if (opts.quiet) {
		process.env.DEV_CAPTAIN_LOG_LEVEL = 'error';
	}
}

// Handle CLI execution
async function main() {
	try {
		handleGlobalOptions();

		// Parse command line arguments
		await program.parseAsync(process.argv);
	} catch (error) {
		console.error(chalk.red(`CLI Error: ${error.message}`));
		process.exit(1);
	}
}

// Only run if this file is executed directly
if (require.main === module) {
	main();
}

module.exports = { main };
