const { Logger } = require('../core/logger');
const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');

/**
 * Status Workflow
 * Provides comprehensive project status and progress tracking
 */
class StatusWorkflow {
	constructor(workspaceManager) {
		this.name = 'status';
		this.description =
			'Generate comprehensive project status report with specifications, progress, and recommendations';
		this.category = 'management';
		this.workspaceManager = workspaceManager;
		this.logger = new Logger('StatusWorkflow');

		this.parameters = [
			{
				name: 'workspaceRoot',
				type: 'string',
				required: true,
				description: 'Root directory of the workspace',
			},
			{
				name: 'format',
				type: 'string',
				required: false,
				description: 'Output format: markdown, json, summary',
				default: 'markdown',
			},
			{
				name: 'sections',
				type: 'array',
				required: false,
				description:
					'Sections to include: overview, specs, progress, recommendations, metrics',
			},
		];

		this.examples = [
			'cc.status',
			'cc.status --format=json',
			'cc.status --sections=overview,specs,progress',
		];
	}

	/**
	 * Execute the status workflow
	 * @param {object} params - Workflow parameters
	 * @returns {object} Status report
	 */
	async execute(params) {
		const {
			workspaceRoot,
			format = 'markdown',
			sections = ['overview', 'specs', 'progress', 'recommendations'],
		} = params;

		this.logger.workflow('status', 'start', 'start', {
			workspaceRoot,
			format,
			sections,
		});

		try {
			// Load workspace configuration
			await this.workspaceManager.loadConfig(workspaceRoot);

			// Gather status information
			const statusData = await this.gatherStatusData(sections);

			// Format the report
			const report = await this.formatReport(statusData, format);

			this.logger.workflow(
				'status',
				'complete',
				'complete',
				'Status report generated'
			);

			return {
				status: 'completed',
				data: statusData,
				statusReport: report,
				format,
				generatedAt: new Date().toISOString(),
			};
		} catch (error) {
			this.logger.workflow('status', 'error', 'error', error);
			throw error;
		}
	}

	/**
	 * Gather comprehensive status data
	 * @param {array} sections - Sections to include in status
	 * @returns {object} Status data
	 */
	async gatherStatusData(sections) {
		const statusData = {
			generatedAt: new Date().toISOString(),
			workspace: this.workspaceManager.getWorkspaceInfo(),
		};

		// Gather data for each requested section
		if (sections.includes('overview')) {
			statusData.overview = await this.getProjectOverview();
		}

		if (sections.includes('specs')) {
			statusData.specifications = await this.getSpecificationStatus();
		}

		if (sections.includes('progress')) {
			statusData.progress = await this.getProgressMetrics();
		}

		if (sections.includes('recommendations')) {
			statusData.recommendations = await this.getRecommendations();
		}

		if (sections.includes('metrics')) {
			statusData.metrics = await this.getProjectMetrics();
		}

		return statusData;
	}

	/**
	 * Get project overview information
	 * @returns {object} Project overview
	 */
	async getProjectOverview() {
		const config = this.workspaceManager.config;

		const overview = {
			projectName: config?.project?.name || 'Unknown',
			projectId: config?.project?.id || 'Unknown',
			projectType: config?.project?.type || 'Unknown',
			created: config?.created || 'Unknown',
			lastAnalyzed: config?.project?.analysis?.analyzedAt || 'Never',
			version: config?.version || '1.0.0',
		};

		// Check for recent activity
		overview.recentActivity = await this.getRecentActivity();

		// Get configuration status
		overview.configuration = {
			workflowsEnabled: config?.workflows?.enabled?.length || 0,
			integrationsActive: this.getActiveIntegrations(config),
			directoriesConfigured: Object.keys(config?.directories || {}).length,
		};

		return overview;
	}

	/**
	 * Get specification status
	 * @returns {object} Specification status
	 */
	async getSpecificationStatus() {
		const specs = await this.workspaceManager.getSpecs();

		const specStatus = {
			total: specs.length,
			byStatus: {},
			recent: specs.slice(0, 5),
			summary: {},
		};

		// Analyze specification content to determine status
		for (const spec of specs) {
			try {
				const content = await fs.readFile(spec.filePath, 'utf8');
				const status = this.extractSpecificationStatus(content);

				specStatus.byStatus[status] = (specStatus.byStatus[status] || 0) + 1;
			} catch (error) {
				this.logger.debug(
					`Could not read specification: ${spec.fileName}`,
					error
				);
			}
		}

		// Generate summary
		specStatus.summary = {
			activeSpecs: specStatus.byStatus.draft || 0,
			completedSpecs: specStatus.byStatus.completed || 0,
			inProgressSpecs: specStatus.byStatus['in-progress'] || 0,
		};

		return specStatus;
	}

	/**
	 * Get progress metrics
	 * @returns {object} Progress metrics
	 */
	async getProgressMetrics() {
		const progress = {
			specifications: await this.getSpecificationProgress(),
			implementation: await this.getImplementationProgress(),
			testing: await this.getTestingProgress(),
			documentation: await this.getDocumentationProgress(),
		};

		// Calculate overall progress
		progress.overall = this.calculateOverallProgress(progress);

		return progress;
	}

	/**
	 * Get project recommendations
	 * @returns {array} Recommendations
	 */
	async getRecommendations() {
		const recommendations = [];
		const specs = await this.workspaceManager.getSpecs();
		const config = this.workspaceManager.config;

		// Check for stale specifications
		const staleSpecs = specs.filter((spec) => {
			const daysSinceModified =
				(Date.now() - spec.lastModified.getTime()) / (1000 * 60 * 60 * 24);
			return daysSinceModified > 30;
		});

		if (staleSpecs.length > 0) {
			recommendations.push({
				type: 'specifications',
				priority: 'medium',
				title: 'Review stale specifications',
				description: `${staleSpecs.length} specifications haven't been updated in over 30 days`,
				action: 'Review and update or archive outdated specifications',
			});
		}

		// Check for missing analysis
		if (!config?.project?.analysis?.analyzedAt) {
			recommendations.push({
				type: 'analysis',
				priority: 'high',
				title: 'Run codebase analysis',
				description: 'No recent codebase analysis found',
				action: 'Run `cc.analyze` to get project insights',
			});
		}

		// Check for incomplete specifications
		const incompleteSpecs = await this.findIncompleteSpecs(specs);
		if (incompleteSpecs.length > 0) {
			recommendations.push({
				type: 'specifications',
				priority: 'medium',
				title: 'Complete specification details',
				description: `${incompleteSpecs.length} specifications are missing important details`,
				action:
					'Review and complete specification requirements and acceptance criteria',
			});
		}

		// Check for test coverage
		const testingRecommendation = await this.getTestingRecommendation();
		if (testingRecommendation) {
			recommendations.push(testingRecommendation);
		}

		return recommendations;
	}

	/**
	 * Get project metrics
	 * @returns {object} Project metrics
	 */
	async getProjectMetrics() {
		const captainDir = this.workspaceManager.captainDir;

		const metrics = {
			files: {},
			activity: {},
			productivity: {},
		};

		try {
			// Count files by type
			const allFiles = glob.sync('**/*', { cwd: captainDir, nodir: true });

			metrics.files = {
				total: allFiles.length,
				specifications: allFiles.filter((f) => f.startsWith('specs/')).length,
				documentation: allFiles.filter((f) => f.startsWith('docs/')).length,
				research: allFiles.filter((f) => f.startsWith('research/')).length,
				adrs: allFiles.filter((f) => f.startsWith('decision-records/')).length,
			};

			// Calculate activity metrics
			metrics.activity = await this.calculateActivityMetrics(allFiles);

			// Calculate productivity metrics
			metrics.productivity = await this.calculateProductivityMetrics();
		} catch (error) {
			this.logger.debug('Error calculating metrics:', error);
			metrics.error = error.message;
		}

		return metrics;
	}

	/**
	 * Format report based on requested format
	 * @param {object} statusData - Status data to format
	 * @param {string} format - Output format
	 * @returns {string} Formatted report
	 */
	async formatReport(statusData, format) {
		switch (format) {
			case 'json':
				return JSON.stringify(statusData, null, 2);
			case 'summary':
				return this.createSummaryReport(statusData);
			default:
				return this.createMarkdownReport(statusData);
		}
	}

	/**
	 * Create markdown status report
	 * @param {object} statusData - Status data
	 * @returns {string} Markdown report
	 */
	createMarkdownReport(statusData) {
		let report = `# Project Status Report

Generated: ${statusData.generatedAt}

`;

		// Overview section
		if (statusData.overview) {
			report += `## 📊 Project Overview

| Metric | Value |
|--------|-------|
| **Project Name** | ${statusData.overview.projectName} |
| **Project Type** | ${statusData.overview.projectType} |
| **Created** | ${new Date(statusData.overview.created).toLocaleDateString()} |
| **Last Analyzed** | ${statusData.overview.lastAnalyzed !== 'Never' ? new Date(statusData.overview.lastAnalyzed).toLocaleDateString() : 'Never'} |
| **Dev Captain Version** | ${statusData.overview.version} |

### Configuration Status
- **Workflows Enabled**: ${statusData.overview.configuration.workflowsEnabled}
- **Active Integrations**: ${statusData.overview.configuration.integrationsActive.join(', ') || 'None'}
- **Directories Configured**: ${statusData.overview.configuration.directoriesConfigured}

`;
		}

		// Specifications section
		if (statusData.specifications) {
			report += `## 📋 Specifications Status

| Status | Count |
|--------|--------|
| **Total** | ${statusData.specifications.total} |
| **Draft** | ${statusData.specifications.byStatus.draft || 0} |
| **In Progress** | ${statusData.specifications.byStatus['in-progress'] || 0} |
| **Completed** | ${statusData.specifications.byStatus.completed || 0} |

### Recent Specifications
${
	statusData.specifications.recent
		.map(
			(spec) =>
				`- **${spec.name}** (${spec.fileName}) - ${spec.lastModified.toLocaleDateString()}`
		)
		.join('\\n') || 'No specifications found'
}

`;
		}

		// Progress section
		if (statusData.progress) {
			report += `## 🚀 Progress Metrics

### Overall Progress: ${statusData.progress.overall.percentage}%

${this.createProgressBar(statusData.progress.overall.percentage)}

| Area | Progress |
|------|----------|
| **Specifications** | ${statusData.progress.specifications.percentage || 0}% |
| **Implementation** | ${statusData.progress.implementation.percentage || 0}% |
| **Testing** | ${statusData.progress.testing.percentage || 0}% |
| **Documentation** | ${statusData.progress.documentation.percentage || 0}% |

`;
		}

		// Recommendations section
		if (statusData.recommendations && statusData.recommendations.length > 0) {
			report += `## 💡 Recommendations

`;
			statusData.recommendations.forEach((rec, index) => {
				const priorityEmoji =
					rec.priority === 'high'
						? '🔴'
						: rec.priority === 'medium'
							? '🟡'
							: '🟢';
				report += `### ${priorityEmoji} ${rec.title}

**Priority**: ${rec.priority.toUpperCase()}  
**Category**: ${rec.type}

${rec.description}

**Action**: ${rec.action}

`;
			});
		}

		// Metrics section
		if (statusData.metrics) {
			report += `## 📈 Project Metrics

### File Distribution
- **Total Files**: ${statusData.metrics.files.total}
- **Specifications**: ${statusData.metrics.files.specifications}
- **Documentation**: ${statusData.metrics.files.documentation}
- **Research**: ${statusData.metrics.files.research}
- **ADRs**: ${statusData.metrics.files.adrs}

`;

			if (statusData.metrics.activity) {
				report += `### Recent Activity
- **Files Modified Today**: ${statusData.metrics.activity.today || 0}
- **Files Modified This Week**: ${statusData.metrics.activity.thisWeek || 0}
- **Most Active Day**: ${statusData.metrics.activity.mostActiveDay || 'N/A'}

`;
			}
		}

		report += `## 🎯 Next Steps

Based on the current status, here are recommended next actions:

1. **Immediate**: ${this.getImmediateActions(statusData)}
2. **Short-term**: ${this.getShortTermActions(statusData)}
3. **Long-term**: ${this.getLongTermActions(statusData)}

---

*Report generated by Dev Captain v${statusData.overview?.version || '1.0.0'}*

**Quick Commands**:
- \`dc analyze\` - Update codebase analysis
- \`dc create-spec "feature-name"\` - Create new specification
- \`dc implement "spec-id"\` - Start TDD implementation
`;

		return report;
	}

	/**
	 * Create summary report
	 * @param {object} statusData - Status data
	 * @returns {string} Summary report
	 */
	createSummaryReport(statusData) {
		let summary = `CLINE CAPTAIN STATUS SUMMARY\\n`;
		summary += `Generated: ${new Date(statusData.generatedAt).toLocaleString()}\\n\\n`;

		if (statusData.overview) {
			summary += `PROJECT: ${statusData.overview.projectName} (${statusData.overview.projectType})\\n`;
		}

		if (statusData.specifications) {
			summary += `SPECS: ${statusData.specifications.total} total (${statusData.specifications.byStatus.draft || 0} draft, ${statusData.specifications.byStatus.completed || 0} completed)\\n`;
		}

		if (statusData.progress) {
			summary += `PROGRESS: ${statusData.progress.overall.percentage}% overall\\n`;
		}

		if (statusData.recommendations) {
			const highPriority = statusData.recommendations.filter(
				(r) => r.priority === 'high'
			).length;
			summary += `RECOMMENDATIONS: ${statusData.recommendations.length} total (${highPriority} high priority)\\n`;
		}

		return summary;
	}

	// Helper methods

	createProgressBar(percentage) {
		const barLength = 20;
		const filledLength = Math.round((percentage / 100) * barLength);
		const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);
		return `[${bar}] ${percentage}%`;
	}

	async getRecentActivity() {
		try {
			const captainDir = this.workspaceManager.captainDir;
			const files = glob.sync('**/*', { cwd: captainDir, nodir: true });

			const recentFiles = [];
			const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;

			for (const file of files) {
				const filePath = path.join(captainDir, file);
				const stats = await fs.stat(filePath);

				if (stats.mtime.getTime() > oneDayAgo) {
					recentFiles.push({
						file,
						modified: stats.mtime,
					});
				}
			}

			return recentFiles.sort((a, b) => b.modified - a.modified);
		} catch (error) {
			return [];
		}
	}

	getActiveIntegrations(config) {
		const integrations = [];

		if (config?.integrations?.ai?.enabled) integrations.push('AI Assistant');
		if (config?.integrations?.vscode?.enabled) integrations.push('VS Code');

		return integrations;
	}

	extractSpecificationStatus(content) {
		const statusMatch = content.match(/\*\*Status\*\*[:\s]*([^\n]+)/i);
		if (statusMatch) {
			return statusMatch[1].trim().toLowerCase();
		}

		// Check for completion indicators
		if (content.includes('✅') || content.match(/\[x\]/g)) {
			return 'in-progress';
		}

		return 'draft';
	}

	async getSpecificationProgress() {
		const specs = await this.workspaceManager.getSpecs();
		let totalTasks = 0;
		let completedTasks = 0;

		for (const spec of specs) {
			try {
				const content = await fs.readFile(spec.filePath, 'utf8');
				const checkboxes = content.match(/\[[ x]\]/g) || [];
				const completed = content.match(/\[x\]/g) || [];

				totalTasks += checkboxes.length;
				completedTasks += completed.length;
			} catch (error) {
				// Skip files that can't be read
			}
		}

		return {
			totalSpecs: specs.length,
			totalTasks,
			completedTasks,
			percentage:
				totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
		};
	}

	async getImplementationProgress() {
		// This would analyze git commits, code changes, etc.
		// For now, return placeholder data
		return {
			percentage: 0,
			details: 'Implementation tracking not yet available',
		};
	}

	async getTestingProgress() {
		// This would analyze test files, coverage, etc.
		return {
			percentage: 0,
			details: 'Test progress tracking not yet available',
		};
	}

	async getDocumentationProgress() {
		const captainDir = this.workspaceManager.captainDir;
		const docsDir = path.join(captainDir, 'docs');

		try {
			const docFiles = glob.sync('**/*.md', { cwd: docsDir });
			return {
				fileCount: docFiles.length,
				percentage: docFiles.length > 0 ? 50 : 0, // Placeholder calculation
			};
		} catch (error) {
			return { percentage: 0 };
		}
	}

	calculateOverallProgress(progress) {
		const weights = {
			specifications: 0.3,
			implementation: 0.4,
			testing: 0.2,
			documentation: 0.1,
		};

		let weightedSum = 0;
		let totalWeight = 0;

		Object.entries(weights).forEach(([key, weight]) => {
			if (progress[key] && typeof progress[key].percentage === 'number') {
				weightedSum += progress[key].percentage * weight;
				totalWeight += weight;
			}
		});

		return {
			percentage: totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0,
		};
	}

	async findIncompleteSpecs(specs) {
		const incomplete = [];

		for (const spec of specs) {
			try {
				const content = await fs.readFile(spec.filePath, 'utf8');

				// Check for placeholder text
				if (
					content.includes('to be added') ||
					content.includes('TBD') ||
					content.includes('[Description]')
				) {
					incomplete.push(spec);
				}
			} catch (error) {
				// Skip files that can't be read
			}
		}

		return incomplete;
	}

	async getTestingRecommendation() {
		// Check if project has testing setup
		const config = this.workspaceManager.config;

		if (!config?.project?.analysis?.hasTests) {
			return {
				type: 'testing',
				priority: 'high',
				title: 'Set up testing framework',
				description: 'No testing framework detected in the project',
				action: 'Add a testing framework like Jest, Vitest, or Mocha',
			};
		}

		return null;
	}

	async calculateActivityMetrics(files) {
		const now = Date.now();
		const oneDayAgo = now - 24 * 60 * 60 * 1000;
		const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;

		let today = 0;
		let thisWeek = 0;

		for (const file of files) {
			try {
				const filePath = path.join(this.workspaceManager.captainDir, file);
				const stats = await fs.stat(filePath);

				if (stats.mtime.getTime() > oneDayAgo) today++;
				if (stats.mtime.getTime() > oneWeekAgo) thisWeek++;
			} catch (error) {
				// Skip files that can't be read
			}
		}

		return { today, thisWeek };
	}

	async calculateProductivityMetrics() {
		// Placeholder for productivity metrics
		return {
			specsPerWeek: 0,
			avgImplementationTime: 'N/A',
		};
	}

	getImmediateActions(statusData) {
		if (statusData.recommendations?.length > 0) {
			const highPriority = statusData.recommendations.filter(
				(r) => r.priority === 'high'
			);
			if (highPriority.length > 0) {
				return highPriority[0].action;
			}
		}
		return 'Review current specifications and plan next features';
	}

	getShortTermActions(statusData) {
		return 'Complete in-progress specifications and begin implementation';
	}

	getLongTermActions(statusData) {
		return 'Establish regular analysis and review cycles';
	}

	/**
	 * Validate workflow parameters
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
		this.logger.info('Status workflow cancelled');
	}
}

module.exports = { StatusWorkflow };
