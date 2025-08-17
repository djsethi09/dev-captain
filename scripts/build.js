#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

/**
 * Build Script for Cline Captain
 * Handles build preparation and validation
 */

async function build() {
	console.log(chalk.blue('🔨 Building Dev Captain...'));

	try {
		// Ensure all required directories exist
		const requiredDirs = [
			'src/core',
			'src/workflows',
			'src/integrations',
			'bin',
			'mcp',
			'tests',
		];

		for (const dir of requiredDirs) {
			await fs.ensureDir(dir);
		}

		// Make CLI executable
		const cliPath = path.join(__dirname, '..', 'bin', 'cli.js');
		if (await fs.pathExists(cliPath)) {
			await fs.chmod(cliPath, '755');
			console.log(chalk.green('✅ Made CLI executable'));
		}

		// Validate package.json
		const packagePath = path.join(__dirname, '..', 'package.json');
		const packageJson = await fs.readJson(packagePath);

		console.log(
			chalk.green(`✅ Package: ${packageJson.name}@${packageJson.version}`)
		);

		// Create any missing template directories
		const templateDirs = [
			'src/templates/specs',
			'src/templates/adrs',
			'src/templates/docs',
		];

		for (const dir of templateDirs) {
			await fs.ensureDir(dir);
		}

		console.log(chalk.green('🎉 Build completed successfully!'));
	} catch (error) {
		console.error(chalk.red('❌ Build failed:', error.message));
		process.exit(1);
	}
}

// Run build if this script is executed directly
if (require.main === module) {
	build();
}

module.exports = { build };
