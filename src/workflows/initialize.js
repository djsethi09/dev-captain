const { Logger } = require('../core/logger');

/**
 * Initialize Workflow
 * Sets up Cline Captain workspace structure and configuration
 */
class InitializeWorkflow {
	constructor(workspaceManager) {
		this.name = 'initialize';
		this.description =
			'Initialize Cline Captain workspace with documentation structure';
		this.category = 'setup';
		this.workspaceManager = workspaceManager;
		this.logger = new Logger('InitializeWorkflow');

		this.parameters = [
			{
				name: 'workspaceRoot',
				type: 'string',
				required: true,
				description: 'Root directory of the workspace',
			},
			{
				name: 'force',
				type: 'boolean',
				required: false,
				description: 'Force re-initialization even if already initialized',
			},
		];

		this.examples = ['cc.initialize', 'cc.initialize --force'];
	}

	/**
	 * Execute the initialize workflow
	 * @param {object} params - Workflow parameters
	 * @returns {object} Workflow result
	 */
	async execute(params) {
		const { workspaceRoot, force = false } = params;

		this.logger.workflow('initialize', 'start', 'start', {
			workspaceRoot,
			force,
		});

		try {
			// Check if already initialized
			const isInitialized =
				await this.workspaceManager.isInitialized(workspaceRoot);

			if (isInitialized && !force) {
				this.logger.workflow(
					'initialize',
					'check',
					'complete',
					'Already initialized'
				);
				return {
					status: 'already_initialized',
					message: 'Workspace is already initialized',
					captainDir: `${workspaceRoot}/.dev-captain`,
				};
			}

			// Initialize workspace
			this.logger.workflow(
				'initialize',
				'setup',
				'start',
				'Setting up workspace structure'
			);
			await this.workspaceManager.initialize(workspaceRoot);

			// Analyze existing project structure
			this.logger.workflow(
				'initialize',
				'analyze',
				'start',
				'Analyzing project structure'
			);
			const projectAnalysis = await this.analyzeProject(workspaceRoot);

			// Update configuration with project analysis
			await this.updateConfigWithAnalysis(projectAnalysis);

			// Generate initial documentation
			this.logger.workflow(
				'initialize',
				'docs',
				'start',
				'Generating documentation'
			);
			await this.generateInitialDocs(projectAnalysis);

			this.logger.workflow(
				'initialize',
				'complete',
				'complete',
				'Initialization completed'
			);

			return {
				status: 'initialized',
				message: 'Workspace initialized successfully',
				captainDir: `${workspaceRoot}/.dev-captain`,
				projectAnalysis,
				nextSteps: [
					'Run `cc.analyze` to get detailed codebase insights',
					'Use `cc.create-spec` to plan new features',
					'Check `cc.status` for project overview',
				],
			};
		} catch (error) {
			this.logger.workflow('initialize', 'error', 'error', error);
			throw error;
		}
	}

	/**
	 * Analyze existing project structure
	 * @param {string} workspaceRoot - Root directory of the workspace
	 * @returns {object} Project analysis results
	 */
	async analyzeProject(workspaceRoot) {
		const fs = require('fs-extra');
		const path = require('path');
		const glob = require('glob');

		const analysis = {
			projectType: 'unknown',
			languages: [],
			frameworks: [],
			packageManager: 'unknown',
			hasTests: false,
			hasCI: false,
			fileCount: 0,
			directories: [],
			mainFiles: [],
		};

		try {
			// Check for package.json (Node.js project)
			const packageJsonPath = path.join(workspaceRoot, 'package.json');
			if (await fs.pathExists(packageJsonPath)) {
				analysis.projectType = 'nodejs';
				analysis.packageManager = 'npm';

				const packageJson = await fs.readJson(packageJsonPath);

				// Detect frameworks from dependencies
				const allDeps = {
					...packageJson.dependencies,
					...packageJson.devDependencies,
				};

				if (allDeps.react) analysis.frameworks.push('React');
				if (allDeps.vue) analysis.frameworks.push('Vue');
				if (allDeps.angular) analysis.frameworks.push('Angular');
				if (allDeps.express) analysis.frameworks.push('Express');
				if (allDeps.next) analysis.frameworks.push('Next.js');
				if (allDeps.nuxt) analysis.frameworks.push('Nuxt.js');

				// Check for test frameworks
				if (allDeps.jest || allDeps.vitest || allDeps.mocha) {
					analysis.hasTests = true;
				}
			}

			// Check for yarn.lock or pnpm-lock.yaml
			if (await fs.pathExists(path.join(workspaceRoot, 'yarn.lock'))) {
				analysis.packageManager = 'yarn';
			} else if (
				await fs.pathExists(path.join(workspaceRoot, 'pnpm-lock.yaml'))
			) {
				analysis.packageManager = 'pnpm';
			}

			// Check for Python project
			if (
				(await fs.pathExists(path.join(workspaceRoot, 'requirements.txt'))) ||
				(await fs.pathExists(path.join(workspaceRoot, 'pyproject.toml')))
			) {
				analysis.projectType = 'python';
				analysis.languages.push('Python');
			}

			// Check for CI/CD
			const ciPaths = [
				'.github/workflows',
				'.gitlab-ci.yml',
				'azure-pipelines.yml',
				'.travis.yml',
			];

			for (const ciPath of ciPaths) {
				if (await fs.pathExists(path.join(workspaceRoot, ciPath))) {
					analysis.hasCI = true;
					break;
				}
			}

			// Count files and analyze structure
			const allFiles = glob.sync('**/*', {
				cwd: workspaceRoot,
				ignore: ['node_modules/**', '.git/**', 'dist/**', 'build/**'],
				nodir: true,
			});

			analysis.fileCount = allFiles.length;

			// Detect languages from file extensions
			const extensions = new Set();
			allFiles.forEach((file) => {
				const ext = path.extname(file).toLowerCase();
				if (ext) extensions.add(ext);
			});

			if (extensions.has('.js') || extensions.has('.mjs'))
				analysis.languages.push('JavaScript');
			if (extensions.has('.ts')) analysis.languages.push('TypeScript');
			if (extensions.has('.py')) analysis.languages.push('Python');
			if (extensions.has('.java')) analysis.languages.push('Java');
			if (extensions.has('.go')) analysis.languages.push('Go');
			if (extensions.has('.rs')) analysis.languages.push('Rust');
			if (extensions.has('.php')) analysis.languages.push('PHP');

			// Get main directories
			const dirs = await fs.readdir(workspaceRoot);
			analysis.directories = dirs.filter(async (dir) => {
				const dirPath = path.join(workspaceRoot, dir);
				return (
					(await fs.stat(dirPath)).isDirectory() &&
					!dir.startsWith('.') &&
					!['node_modules', 'dist', 'build'].includes(dir)
				);
			});

			// Identify main files
			const mainFileNames = [
				'index.js',
				'main.js',
				'app.js',
				'server.js',
				'index.ts',
				'main.ts',
			];
			for (const fileName of mainFileNames) {
				if (await fs.pathExists(path.join(workspaceRoot, fileName))) {
					analysis.mainFiles.push(fileName);
				}
			}
		} catch (error) {
			this.logger.warn('Error during project analysis:', error);
		}

		return analysis;
	}

	/**
	 * Update configuration with project analysis
	 * @param {object} analysis - Project analysis results
	 */
	async updateConfigWithAnalysis(analysis) {
		const config = this.workspaceManager.config;

		config.project.type = analysis.projectType;
		config.project.languages = analysis.languages;
		config.project.frameworks = analysis.frameworks;
		config.project.packageManager = analysis.packageManager;
		config.project.analysis = {
			...analysis,
			analyzedAt: new Date().toISOString(),
		};

		await this.workspaceManager.saveConfig();
	}

	/**
	 * Generate initial documentation based on project analysis
	 * @param {object} analysis - Project analysis results
	 */
	async generateInitialDocs(analysis) {
		const fs = require('fs-extra');
		const path = require('path');

		// Create project overview document
		const overview = `# Project Overview

## Project Information
- **Type**: ${analysis.projectType}
- **Languages**: ${analysis.languages.join(', ') || 'Not detected'}
- **Frameworks**: ${analysis.frameworks.join(', ') || 'None detected'}
- **Package Manager**: ${analysis.packageManager}
- **File Count**: ${analysis.fileCount}

## Features Detected
- **Tests**: ${analysis.hasTests ? '✅' : '❌'}
- **CI/CD**: ${analysis.hasCI ? '✅' : '❌'}

## Directory Structure
${analysis.directories.map((dir) => `- ${dir}/`).join('\\n')}

## Main Files
${analysis.mainFiles.map((file) => `- ${file}`).join('\\n')}

## Recommended Next Steps

### Immediate Actions
1. **Analyze Codebase**: Run \`cc.analyze\` for detailed insights
2. **Plan Features**: Use \`cc.create-spec\` for new development
3. **Check Status**: Run \`cc.status\` for project overview

### Development Workflow
1. **Research**: \`cc.research "topic"\` for technical exploration
2. **Plan**: \`cc.create-spec "feature-name"\` for detailed planning
3. **Implement**: \`cc.implement "spec-id"\` for TDD development
4. **Review**: \`cc.review\` before merging

### Documentation
- All specifications will be stored in \`specs/\`
- Architecture decisions in \`decision-records/\`
- Research reports in \`research/\`

---
Generated: ${new Date().toISOString()}
Cline Captain v${this.workspaceManager.config.version}
`;

		const overviewPath = path.join(
			this.workspaceManager.captainDir,
			'docs',
			'project-overview.md'
		);
		await fs.writeFile(overviewPath, overview);

		this.logger.debug('Generated project overview documentation');
	}

	/**
	 * Validate workflow parameters
	 * @param {object} params - Parameters to validate
	 * @returns {object} Validation result
	 */
	validateParameters(params) {
		const { workspaceRoot } = params;

		if (!workspaceRoot) {
			return {
				valid: false,
				error: 'workspaceRoot is required',
			};
		}

		return { valid: true };
	}

	/**
	 * Cancel the workflow (if running)
	 */
	async cancel() {
		this.logger.info('Initialize workflow cancelled');
	}
}

module.exports = { InitializeWorkflow };
