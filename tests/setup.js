// Test setup file for Vitest
import fs from 'fs-extra';
import path from 'path';
import { beforeEach, afterEach } from 'vitest';

// Global test configuration
global.TEST_WORKSPACE_ROOT = path.join(__dirname, 'fixtures', 'test-workspace');

// Setup before each test
beforeEach(async () => {
	// Ensure test workspace exists
	await fs.ensureDir(global.TEST_WORKSPACE_ROOT);

	// Set environment variables for testing
	process.env.CLINE_CAPTAIN_LOG_LEVEL = 'error'; // Suppress logs during tests
	process.env.NODE_ENV = 'test';
});

// Cleanup after each test
afterEach(async () => {
	// Clean up test workspace
	try {
		await fs.remove(global.TEST_WORKSPACE_ROOT);
	} catch (error) {
		// Ignore cleanup errors
	}
});
