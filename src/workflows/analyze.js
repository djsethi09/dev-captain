const { Logger } = require('../core/logger');
const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');

/**
 * Analyze Workflow
 * Comprehensive codebase analysis with AI-powered insights
 */
class AnalyzeWorkflow {
	constructor(workspaceManager) {
		this.name = 'analyze';
		this.description =
			'Comprehensive codebase analysis with structure, patterns, and recommendations';
		this.category = 'analysis';
		this.workspaceManager = workspaceManager;
		this.logger = new Logger('AnalyzeWorkflow');

		this.parameters = [
			{
				name: 'workspaceRoot',
				type: 'string',
				required: true,
				description: 'Root directory of the workspace',
			},
			{
				name: 'depth',
				type: 'string',
				required: false,
				description: 'Analysis depth: quick, standard, deep',
				default: 'standard',
			},
			{
				name: 'focus',
				type: 'array',
				required: false,
				description:
					'Focus areas: architecture, dependencies, tests, security, performance',
			},
		];

		this.examples = [
			'cc.analyze',
			'cc.analyze --depth=deep',
			'cc.analyze --focus=architecture,dependencies',
		];
	}

	/**
	 * Execute the analyze workflow
	 * @param {object} params - Workflow parameters
	 * @returns {object} Analysis results
	 */
	async execute(params) {
		const { workspaceRoot, depth = 'standard', focus = [] } = params;

		this.logger.workflow('analyze', 'start', 'start', {
			workspaceRoot,
			depth,
			focus,
		});

		try {
			const startTime = Date.now();

			// Load workspace configuration
			await this.workspaceManager.loadConfig(workspaceRoot);

			// Perform analysis based on depth
			const analysis = await this.performAnalysis(workspaceRoot, depth, focus);

			// Generate recommendations
			const recommendations = await this.generateRecommendations(analysis);

			// Create analysis report
			const report = await this.createAnalysisReport(analysis, recommendations);

			// Save analysis results
			const reportPath = await this.saveAnalysisReport(report);

			const executionTime = Date.now() - startTime;
			this.logger.workflow('analyze', 'complete', 'complete', {
				executionTime: `${executionTime}ms`,
			});

			return {
				status: 'completed',
				analysis,
				recommendations,
				reportPath,
				executionTime,
			};
		} catch (error) {
			this.logger.workflow('analyze', 'error', 'error', error);
			throw error;
		}
	}

	/**
	 * Perform comprehensive codebase analysis
	 * @param {string} workspaceRoot - Root directory
	 * @param {string} depth - Analysis depth
	 * @param {array} focus - Focus areas
	 * @returns {object} Analysis results
	 */
	async performAnalysis(workspaceRoot, depth, focus) {
		const analysis = {
			metadata: {
				analyzedAt: new Date().toISOString(),
				depth,
				focus,
				workspaceRoot,
			},
			structure: await this.analyzeStructure(workspaceRoot),
			dependencies: await this.analyzeDependencies(workspaceRoot),
			codeMetrics: await this.analyzeCodeMetrics(workspaceRoot),
			architecture:
				depth !== 'quick'
					? await this.analyzeArchitecture(workspaceRoot)
					: null,
			tests: await this.analyzeTests(workspaceRoot),
			security:
				depth === 'deep' ? await this.analyzeSecurity(workspaceRoot) : null,
			performance:
				depth === 'deep' ? await this.analyzePerformance(workspaceRoot) : null,
		};

		return analysis;
	}

	/**
	 * Analyze project structure
	 * @param {string} workspaceRoot - Root directory
	 * @returns {object} Structure analysis
	 */
	async analyzeStructure(workspaceRoot) {
		this.logger.workflow(
			'analyze',
			'structure',
			'start',
			'Analyzing project structure'
		);

		const structure = {
			directories: {},
			files: {},
			patterns: {},
			organization: 'unknown',
		};

		try {
			// Get all files and directories
			const allFiles = glob.sync('**/*', {
				cwd: workspaceRoot,
				ignore: [
					'node_modules/**',
					'.git/**',
					'dist/**',
					'build/**',
					'.dev-captain/**',
				],
				dot: false,
			});

			// Categorize files
			const fileTypes = {};
			const directoryStructure = {};

			allFiles.forEach((filePath) => {
				const fullPath = path.join(workspaceRoot, filePath);
				const stats = fs.statSync(fullPath);

				if (stats.isFile()) {
					const ext = path.extname(filePath).toLowerCase();
					const dir = path.dirname(filePath);

					// Count file types
					fileTypes[ext] = (fileTypes[ext] || 0) + 1;

					// Track directory contents
					if (!directoryStructure[dir]) {
						directoryStructure[dir] = { files: 0, types: new Set() };
					}
					directoryStructure[dir].files++;
					directoryStructure[dir].types.add(ext);
				}
			});

			structure.files = {
				total: allFiles.filter((f) =>
					fs.statSync(path.join(workspaceRoot, f)).isFile()
				).length,
				byType: fileTypes,
			};

			// Detect organization patterns
			structure.organization =
				this.detectOrganizationPattern(directoryStructure);

			// Analyze common patterns
			structure.patterns = this.detectCommonPatterns(workspaceRoot, allFiles);

			this.logger.workflow(
				'analyze',
				'structure',
				'complete',
				`Analyzed ${structure.files.total} files`
			);
		} catch (error) {
			this.logger.workflow('analyze', 'structure', 'error', error);
			structure.error = error.message;
		}

		return structure;
	}

	/**
	 * Analyze dependencies
	 * @param {string} workspaceRoot - Root directory
	 * @returns {object} Dependencies analysis
	 */
	async analyzeDependencies(workspaceRoot) {
		this.logger.workflow(
			'analyze',
			'dependencies',
			'start',
			'Analyzing dependencies'
		);

		const dependencies = {
			packageManager: 'unknown',
			production: {},
			development: {},
			outdated: [],
			vulnerabilities: [],
			analysis: {},
		};

		try {
			// Check for package.json (Node.js)
			const packageJsonPath = path.join(workspaceRoot, 'package.json');
			if (await fs.pathExists(packageJsonPath)) {
				const packageJson = await fs.readJson(packageJsonPath);

				dependencies.packageManager = 'npm';
				dependencies.production = packageJson.dependencies || {};
				dependencies.development = packageJson.devDependencies || {};

				// Detect package manager
				if (await fs.pathExists(path.join(workspaceRoot, 'yarn.lock'))) {
					dependencies.packageManager = 'yarn';
				} else if (
					await fs.pathExists(path.join(workspaceRoot, 'pnpm-lock.yaml'))
				) {
					dependencies.packageManager = 'pnpm';
				}

				// Analyze dependency categories
				dependencies.analysis = this.categorizeDependencies({
					...dependencies.production,
					...dependencies.development,
				});
			}

			// Check for requirements.txt (Python)
			const requirementsPath = path.join(workspaceRoot, 'requirements.txt');
			if (await fs.pathExists(requirementsPath)) {
				const requirements = await fs.readFile(requirementsPath, 'utf8');
				dependencies.python = this.parseRequirements(requirements);
			}

			this.logger.workflow(
				'analyze',
				'dependencies',
				'complete',
				`Found ${Object.keys(dependencies.production).length} production dependencies`
			);
		} catch (error) {
			this.logger.workflow('analyze', 'dependencies', 'error', error);
			dependencies.error = error.message;
		}

		return dependencies;
	}

	/**
	 * Analyze code metrics
	 * @param {string} workspaceRoot - Root directory
	 * @returns {object} Code metrics
	 */
	async analyzeCodeMetrics(workspaceRoot) {
		this.logger.workflow(
			'analyze',
			'metrics',
			'start',
			'Analyzing code metrics'
		);

		const metrics = {
			linesOfCode: 0,
			files: 0,
			functions: 0,
			classes: 0,
			complexity: 'unknown',
			maintainability: 'unknown',
		};

		try {
			const codeFiles = glob.sync('**/*.{js,ts,jsx,tsx,py,java,go,rs}', {
				cwd: workspaceRoot,
				ignore: ['node_modules/**', '.git/**', 'dist/**', 'build/**'],
			});

			metrics.files = codeFiles.length;

			for (const file of codeFiles.slice(0, 100)) {
				// Limit for performance
				const filePath = path.join(workspaceRoot, file);
				const content = await fs.readFile(filePath, 'utf8');

				// Count lines of code (excluding empty lines and comments)
				const lines = content.split('\\n').filter((line) => {
					const trimmed = line.trim();
					return (
						trimmed && !trimmed.startsWith('//') && !trimmed.startsWith('#')
					);
				});
				metrics.linesOfCode += lines.length;

				// Basic function/class counting (rough approximation)
				const functionMatches = content.match(/function\s+\w+|\w+\s*\(/g) || [];
				const classMatches = content.match(/class\s+\w+/g) || [];

				metrics.functions += functionMatches.length;
				metrics.classes += classMatches.length;
			}

			// Calculate basic complexity score
			if (metrics.linesOfCode > 0) {
				const complexityScore =
					((metrics.functions + metrics.classes) / metrics.linesOfCode) * 1000;
				if (complexityScore < 10) metrics.complexity = 'low';
				else if (complexityScore < 25) metrics.complexity = 'medium';
				else metrics.complexity = 'high';
			}

			this.logger.workflow(
				'analyze',
				'metrics',
				'complete',
				`Analyzed ${metrics.files} files, ${metrics.linesOfCode} LOC`
			);
		} catch (error) {
			this.logger.workflow('analyze', 'metrics', 'error', error);
			metrics.error = error.message;
		}

		return metrics;
	}

	/**
	 * Analyze architecture patterns
	 * @param {string} workspaceRoot - Root directory
	 * @returns {object} Architecture analysis
	 */
	async analyzeArchitecture(workspaceRoot) {
		this.logger.workflow(
			'analyze',
			'architecture',
			'start',
			'Analyzing architecture'
		);

		const architecture = {
			patterns: [],
			layers: {},
			modularity: 'unknown',
			coupling: 'unknown',
		};

		try {
			// Detect common architectural patterns
			const files = glob.sync('**/*.{js,ts,jsx,tsx}', {
				cwd: workspaceRoot,
				ignore: ['node_modules/**', '.git/**'],
			});

			// Detect MVC pattern
			const hasControllers = files.some((f) => f.includes('controller'));
			const hasModels = files.some((f) => f.includes('model'));
			const hasViews = files.some(
				(f) => f.includes('view') || f.includes('component')
			);

			if (hasControllers && hasModels && hasViews) {
				architecture.patterns.push('MVC');
			}

			// Detect component-based architecture
			const componentFiles = files.filter(
				(f) =>
					f.includes('component') || f.match(/.*Component\.(js|ts|jsx|tsx)$/)
			);

			if (componentFiles.length > 5) {
				architecture.patterns.push('Component-Based');
			}

			// Detect microservices indicators
			const serviceFiles = files.filter((f) => f.includes('service'));
			if (serviceFiles.length > 3) {
				architecture.patterns.push('Service-Oriented');
			}

			this.logger.workflow(
				'analyze',
				'architecture',
				'complete',
				`Detected patterns: ${architecture.patterns.join(', ')}`
			);
		} catch (error) {
			this.logger.workflow('analyze', 'architecture', 'error', error);
			architecture.error = error.message;
		}

		return architecture;
	}

	/**
	 * Analyze tests
	 * @param {string} workspaceRoot - Root directory
	 * @returns {object} Test analysis
	 */
	async analyzeTests(workspaceRoot) {
		const tests = {
			frameworks: [],
			coverage: 'unknown',
			testFiles: 0,
			types: [],
		};

		try {
			const testFiles = glob.sync('**/*.{test,spec}.{js,ts,jsx,tsx}', {
				cwd: workspaceRoot,
				ignore: ['node_modules/**'],
			});

			tests.testFiles = testFiles.length;

			// Detect test frameworks
			const packageJsonPath = path.join(workspaceRoot, 'package.json');
			if (await fs.pathExists(packageJsonPath)) {
				const packageJson = await fs.readJson(packageJsonPath);
				const allDeps = {
					...packageJson.dependencies,
					...packageJson.devDependencies,
				};

				if (allDeps.jest) tests.frameworks.push('Jest');
				if (allDeps.vitest) tests.frameworks.push('Vitest');
				if (allDeps.mocha) tests.frameworks.push('Mocha');
				if (allDeps.cypress) tests.frameworks.push('Cypress');
				if (allDeps.playwright) tests.frameworks.push('Playwright');
			}

			// Detect test types
			if (
				testFiles.some((f) => f.includes('e2e') || f.includes('integration'))
			) {
				tests.types.push('Integration/E2E');
			}
			if (testFiles.some((f) => f.includes('unit'))) {
				tests.types.push('Unit');
			}
		} catch (error) {
			tests.error = error.message;
		}

		return tests;
	}

	/**
	 * Analyze security (deep analysis only)
	 * @param {string} workspaceRoot - Root directory
	 * @returns {object} Security analysis
	 */
	async analyzeSecurity(workspaceRoot) {
		const security = {
			vulnerabilities: [],
			practices: [],
			recommendations: [],
		};

		// Placeholder for security analysis
		// In a real implementation, this would integrate with security scanning tools

		return security;
	}

	/**
	 * Analyze performance (deep analysis only)
	 * @param {string} workspaceRoot - Root directory
	 * @returns {object} Performance analysis
	 */
	async analyzePerformance(workspaceRoot) {
		const performance = {
			bundleSize: 'unknown',
			loadTime: 'unknown',
			recommendations: [],
		};

		// Placeholder for performance analysis
		// In a real implementation, this would analyze bundle sizes, load times, etc.

		return performance;
	}

	/**
	 * Generate recommendations based on analysis
	 * @param {object} analysis - Analysis results
	 * @returns {array} Recommendations
	 */
	async generateRecommendations(analysis) {
		const recommendations = [];

		// Structure recommendations
		if (
			analysis.structure.files.total > 100 &&
			!analysis.structure.patterns.modular
		) {
			recommendations.push({
				type: 'structure',
				priority: 'medium',
				title: 'Consider modular organization',
				description:
					'Large codebase would benefit from better modular organization',
			});
		}

		// Test recommendations
		if (analysis.tests.testFiles < 5) {
			recommendations.push({
				type: 'testing',
				priority: 'high',
				title: 'Add more tests',
				description:
					'Low test coverage detected. Consider implementing comprehensive testing strategy',
			});
		}

		// Dependency recommendations
		const depCount = Object.keys(analysis.dependencies.production).length;
		if (depCount > 50) {
			recommendations.push({
				type: 'dependencies',
				priority: 'medium',
				title: 'Review dependencies',
				description:
					'High number of dependencies. Consider auditing for unused packages',
			});
		}

		return recommendations;
	}

	/**
	 * Create comprehensive analysis report
	 * @param {object} analysis - Analysis results
	 * @param {array} recommendations - Recommendations
	 * @returns {string} Formatted report
	 */
	async createAnalysisReport(analysis, recommendations) {
		const report = `# Codebase Analysis Report

Generated: ${analysis.metadata.analyzedAt}
Analysis Depth: ${analysis.metadata.depth}

## Executive Summary

### Project Overview
- **Total Files**: ${analysis.structure.files.total}
- **Lines of Code**: ${analysis.codeMetrics.linesOfCode.toLocaleString()}
- **Organization**: ${analysis.structure.organization}
- **Complexity**: ${analysis.codeMetrics.complexity}

### Key Metrics
- **Functions**: ${analysis.codeMetrics.functions}
- **Classes**: ${analysis.codeMetrics.classes}
- **Test Files**: ${analysis.tests.testFiles}
- **Dependencies**: ${Object.keys(analysis.dependencies.production).length} production, ${Object.keys(analysis.dependencies.development).length} development

## Detailed Analysis

### 📁 Project Structure
- **Total Files**: ${analysis.structure.files.total}
- **File Types**: ${Object.entries(analysis.structure.files.byType)
			.map(([ext, count]) => `${ext}: ${count}`)
			.join(', ')}
- **Organization Pattern**: ${analysis.structure.organization}

### 📦 Dependencies
- **Package Manager**: ${analysis.dependencies.packageManager}
- **Production Dependencies**: ${Object.keys(analysis.dependencies.production).length}
- **Development Dependencies**: ${Object.keys(analysis.dependencies.development).length}

#### Key Dependencies
${Object.entries(analysis.dependencies.production)
	.slice(0, 10)
	.map(([name, version]) => `- ${name}: ${version}`)
	.join('\\n')}

### 🏗️ Architecture
${
	analysis.architecture
		? `
- **Patterns Detected**: ${analysis.architecture.patterns.join(', ') || 'None identified'}
- **Modularity**: ${analysis.architecture.modularity}
- **Coupling**: ${analysis.architecture.coupling}
`
		: 'Architecture analysis not performed (quick mode)'
}

### 🧪 Testing
- **Test Framework**: ${analysis.tests.frameworks.join(', ') || 'None detected'}
- **Test Files**: ${analysis.tests.testFiles}
- **Test Types**: ${analysis.tests.types.join(', ') || 'Not categorized'}

### 📊 Code Metrics
- **Lines of Code**: ${analysis.codeMetrics.linesOfCode.toLocaleString()}
- **Functions**: ${analysis.codeMetrics.functions}
- **Classes**: ${analysis.codeMetrics.classes}
- **Complexity**: ${analysis.codeMetrics.complexity}

## Recommendations

${recommendations
	.map(
		(rec) => `
### ${rec.priority.toUpperCase()}: ${rec.title}
${rec.description}
`
	)
	.join('\\n')}

## Next Steps

1. **Immediate Actions**
   - Review high-priority recommendations
   - Consider implementing missing testing framework
   - Audit dependencies for security vulnerabilities

2. **Medium-term Goals**
   - Improve code organization if recommended
   - Enhance test coverage
   - Document architecture decisions

3. **Long-term Improvements**
   - Consider performance optimizations
   - Implement security best practices
   - Set up automated code quality checks

---

**Note**: This analysis was generated by Cline Captain. For more detailed insights, consider running \`cc.analyze --depth=deep\`.

To act on these recommendations:
- Use \`cc.create-spec\` to plan improvements
- Use \`cc.create-adr\` to document architectural decisions
- Use \`cc.implement\` for TDD development of improvements
`;

		return report;
	}

	/**
	 * Save analysis report to workspace
	 * @param {string} report - Report content
	 * @returns {string} Report file path
	 */
	async saveAnalysisReport(report) {
		const timestamp = new Date().toISOString().split('T')[0];
		const fileName = `analysis-${timestamp}.md`;
		const reportPath = path.join(
			this.workspaceManager.captainDir,
			'docs',
			fileName
		);

		await fs.writeFile(reportPath, report);

		// Also update the latest analysis link
		const latestPath = path.join(
			this.workspaceManager.captainDir,
			'docs',
			'latest-analysis.md'
		);
		await fs.writeFile(latestPath, report);

		this.logger.debug(`Saved analysis report: ${fileName}`);
		return reportPath;
	}

	// Helper methods

	detectOrganizationPattern(directoryStructure) {
		const dirs = Object.keys(directoryStructure);

		if (dirs.includes('src') || dirs.includes('lib')) return 'source-based';
		if (dirs.includes('components') && dirs.includes('pages'))
			return 'react-like';
		if (dirs.includes('controllers') && dirs.includes('models')) return 'mvc';
		if (dirs.length > 10) return 'feature-based';

		return 'flat';
	}

	detectCommonPatterns(workspaceRoot, files) {
		const patterns = {};

		// Detect barrel exports
		const indexFiles = files.filter(
			(f) => path.basename(f) === 'index.js' || path.basename(f) === 'index.ts'
		);
		if (indexFiles.length > 3) {
			patterns.barrelExports = true;
		}

		// Detect configuration files
		const configFiles = files.filter(
			(f) => f.includes('config') || f.includes('.config.')
		);
		patterns.configurationFiles = configFiles.length;

		return patterns;
	}

	categorizeDependencies(dependencies) {
		const categories = {
			ui: [],
			testing: [],
			build: [],
			utilities: [],
			frameworks: [],
		};

		Object.keys(dependencies).forEach((dep) => {
			if (['react', 'vue', 'angular'].some((fw) => dep.includes(fw))) {
				categories.frameworks.push(dep);
			} else if (
				['jest', 'mocha', 'cypress', 'vitest'].some((test) =>
					dep.includes(test)
				)
			) {
				categories.testing.push(dep);
			} else if (
				['webpack', 'vite', 'rollup', 'babel'].some((build) =>
					dep.includes(build)
				)
			) {
				categories.build.push(dep);
			} else if (
				['lodash', 'axios', 'moment'].some((util) => dep.includes(util))
			) {
				categories.utilities.push(dep);
			}
		});

		return categories;
	}

	parseRequirements(requirements) {
		return requirements
			.split('\\n')
			.filter((line) => line.trim() && !line.startsWith('#'))
			.map((line) => {
				const [name, version] = line.split('==');
				return { name: name.trim(), version: version?.trim() };
			});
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
	 * Cancel the workflow
	 */
	async cancel() {
		this.logger.info('Analyze workflow cancelled');
	}
}

module.exports = { AnalyzeWorkflow };
