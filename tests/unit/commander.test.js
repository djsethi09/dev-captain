import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Commander } from '../../src/core/commander';
import { WorkspaceManager } from '../../src/core/workspace';

describe('Commander', () => {
	let commander;
	let workspaceManager;

	beforeEach(() => {
		workspaceManager = new WorkspaceManager();
		commander = new Commander(workspaceManager);
	});

	describe('initialization', () => {
		it('should initialize with workspace manager', () => {
			expect(commander.workspaceManager).toBe(workspaceManager);
			expect(commander.workflows).toBeInstanceOf(Map);
		});

		it('should register default workflows', () => {
			const workflows = commander.getAvailableCommands();

			expect(workflows).toBeInstanceOf(Array);
			expect(workflows.length).toBeGreaterThan(0);

			// Check for core workflows
			const workflowNames = workflows.map((w) => w.name);
			expect(workflowNames).toContain('initialize');
			expect(workflowNames).toContain('analyze');
			expect(workflowNames).toContain('create-spec');
			expect(workflowNames).toContain('status');
		});
	});

	describe('command execution', () => {
		it('should execute valid commands', async () => {
			const result = await commander.execute('status', {
				workspaceRoot: global.TEST_WORKSPACE_ROOT,
			});

			expect(result).toHaveProperty('success');
			expect(result).toHaveProperty('data');
			expect(result).toHaveProperty('executionTime');
		});

		it('should fail for invalid commands', async () => {
			const result = await commander.execute('invalid-command', {});

			expect(result.success).toBe(false);
			expect(result.error).toContain('Unknown command');
		});

		it('should track active workflows', async () => {
			// Start a command execution
			const executePromise = commander.execute('status', {
				workspaceRoot: global.TEST_WORKSPACE_ROOT,
			});

			// Check that it's tracked as active (this is a bit tricky with async)
			const activeWorkflows = commander.getActiveWorkflows();

			await executePromise;

			// After completion, should not be active
			const finalActiveWorkflows = commander.getActiveWorkflows();
			expect(finalActiveWorkflows).toHaveLength(0);
		});
	});

	describe('command validation', () => {
		it('should validate command parameters', () => {
			const validation = commander.validateParameters('create-spec', {
				name: 'test-feature',
				workspaceRoot: '/test/path',
			});

			expect(validation.valid).toBe(true);
		});

		it('should reject invalid parameters', () => {
			const validation = commander.validateParameters('create-spec', {
				// Missing required 'name' parameter
				workspaceRoot: '/test/path',
			});

			expect(validation.valid).toBe(false);
			expect(validation.error).toBeDefined();
		});
	});

	describe('help system', () => {
		it('should provide help for valid commands', () => {
			const help = commander.getHelp('initialize');

			expect(help).toBeDefined();
			expect(help).toHaveProperty('name');
			expect(help).toHaveProperty('description');
			expect(help).toHaveProperty('category');
		});

		it('should return null for invalid commands', () => {
			const help = commander.getHelp('invalid-command');
			expect(help).toBeNull();
		});
	});

	describe('dynamic workflow management', () => {
		it('should allow registering new workflows', () => {
			const mockWorkflow = {
				name: 'test-workflow',
				description: 'Test workflow',
				category: 'test',
				execute: vi.fn(),
			};

			commander.registerWorkflow(mockWorkflow);

			const workflows = commander.getAvailableCommands();
			const workflowNames = workflows.map((w) => w.name);
			expect(workflowNames).toContain('test-workflow');
		});

		it('should allow unregistering workflows', () => {
			const mockWorkflow = {
				name: 'temp-workflow',
				description: 'Temporary workflow',
				category: 'test',
				execute: vi.fn(),
			};

			commander.registerWorkflow(mockWorkflow);

			let workflows = commander.getAvailableCommands();
			let workflowNames = workflows.map((w) => w.name);
			expect(workflowNames).toContain('temp-workflow');

			const removed = commander.unregisterWorkflow('temp-workflow');
			expect(removed).toBe(true);

			workflows = commander.getAvailableCommands();
			workflowNames = workflows.map((w) => w.name);
			expect(workflowNames).not.toContain('temp-workflow');
		});
	});
});
