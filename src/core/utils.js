const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

function isCursor() {
	// Cursor detection: global, env, or process signals
	return (
		typeof global.todo_write === 'function' ||
		process.env.CURSOR === '1' ||
		(process.env.VSCODE_PID && process.env.CURSOR_WORKSPACE)
	);
}

function isCline() {
	// Cline detection: env, global, or process signals
	return (
		!!process.env.CLINE ||
		!!process.env.CLINE_SESSION ||
		typeof global.track_progress === 'function' ||
		(process.env.TERM_PROGRAM &&
			process.env.TERM_PROGRAM.toLowerCase().includes('cline'))
	);
}

function detectEditor() {
	if (isCursor()) return 'cursor';
	if (isCline()) return 'cline';
	return 'unknown';
}

async function ensureDirExists(dir) {
	await fs.ensureDir(dir);
}

function getProjectRoot(workspaceRoot, captainDir = '.dev-jaanu') {
	// Prefer .dev-jaanu if it exists, else fallback to workspaceRoot
	const candidate = path.join(workspaceRoot, captainDir);
	if (fs.existsSync(candidate)) return candidate;
	return workspaceRoot;
}

function commandExists(cmd) {
	try {
		execSync(`command -v ${cmd}`, { stdio: 'ignore' });
		return true;
	} catch {
		return false;
	}
}

function detectIDE() {
	const detections = [];
	// Check for Cursor
	if (fs.existsSync('.cursor') || commandExists('cursor')) {
		detections.push('cursor');
	}
	// Check for VS Code
	if (commandExists('code')) {
		detections.push('copilot');
	}
	// Check for Windsurf
	if (fs.existsSync('.windsurf') || commandExists('windsurf')) {
		detections.push('windsurf');
	}
	// Check for Claude Code
	if (
		fs.existsSync('claude-code') ||
		fs.existsSync('.code-captain/claude') ||
		fs.existsSync('.claude')
	) {
		detections.push('claude');
	}
	return detections;
}

module.exports = {
	isCursor,
	isCline,
	detectEditor,
	ensureDirExists,
	getProjectRoot,
	commandExists,
	detectIDE,
};
