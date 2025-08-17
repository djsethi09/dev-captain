const chalk = require('chalk');
const fs = require('fs-extra');
const path = require('path');

/**
 * Logging System for Cline Captain
 * Provides structured logging with different levels and output formats
 */
class Logger {
	constructor(module = 'ClineCaptain') {
		this.module = module;
		this.logLevel = process.env.CLINE_CAPTAIN_LOG_LEVEL || 'info';
		this.logFile = null;
		this.enableConsole = true;
		this.enableFile = false;

		// Log levels
		this.levels = {
			error: 0,
			warn: 1,
			info: 2,
			debug: 3,
		};

		this.colors = {
			error: chalk.red,
			warn: chalk.yellow,
			info: chalk.blue,
			debug: chalk.gray,
		};
	}

	/**
	 * Set up file logging
	 * @param {string} logFilePath - Path to log file
	 */
	setupFileLogging(logFilePath) {
		this.logFile = logFilePath;
		this.enableFile = true;

		// Ensure log directory exists
		fs.ensureDirSync(path.dirname(logFilePath));
	}

	/**
	 * Set log level
	 * @param {string} level - Log level (error, warn, info, debug)
	 */
	setLevel(level) {
		if (this.levels.hasOwnProperty(level)) {
			this.logLevel = level;
		}
	}

	/**
	 * Check if a message should be logged based on current level
	 * @param {string} level - Message level
	 * @returns {boolean} Whether to log the message
	 */
	shouldLog(level) {
		return this.levels[level] <= this.levels[this.logLevel];
	}

	/**
	 * Format log message
	 * @param {string} level - Log level
	 * @param {string} message - Log message
	 * @param {any} data - Additional data
	 * @returns {string} Formatted message
	 */
	formatMessage(level, message, data) {
		const timestamp = new Date().toISOString();
		const levelStr = level.toUpperCase().padEnd(5);
		const moduleStr = this.module.padEnd(15);

		let formattedMessage = `[${timestamp}] ${levelStr} ${moduleStr} ${message}`;

		if (data !== undefined) {
			if (typeof data === 'object') {
				formattedMessage += `\\n${JSON.stringify(data, null, 2)}`;
			} else {
				formattedMessage += ` ${data}`;
			}
		}

		return formattedMessage;
	}

	/**
	 * Format console message with colors
	 * @param {string} level - Log level
	 * @param {string} message - Log message
	 * @param {any} data - Additional data
	 * @returns {string} Colored message
	 */
	formatConsoleMessage(level, message, data) {
		const timestamp = chalk.gray(new Date().toLocaleTimeString());
		const levelStr = this.colors[level](level.toUpperCase().padEnd(5));
		const moduleStr = chalk.cyan(this.module.padEnd(15));

		let formattedMessage = `${timestamp} ${levelStr} ${moduleStr} ${message}`;

		if (data !== undefined) {
			if (typeof data === 'object') {
				formattedMessage += `\\n${this.colors[level](JSON.stringify(data, null, 2))}`;
			} else {
				formattedMessage += ` ${this.colors[level](data)}`;
			}
		}

		return formattedMessage;
	}

	/**
	 * Log a message
	 * @param {string} level - Log level
	 * @param {string} message - Log message
	 * @param {any} data - Additional data
	 */
	log(level, message, data) {
		if (!this.shouldLog(level)) {
			return;
		}

		// Console output
		if (this.enableConsole) {
			const consoleMessage = this.formatConsoleMessage(level, message, data);
			console.log(consoleMessage);
		}

		// File output
		if (this.enableFile && this.logFile) {
			const fileMessage = this.formatMessage(level, message, data);
			try {
				fs.appendFileSync(this.logFile, fileMessage + '\\n');
			} catch (error) {
				// Fallback to console if file writing fails
				console.error('Failed to write to log file:', error.message);
			}
		}
	}

	/**
	 * Log error message
	 * @param {string} message - Error message
	 * @param {any} data - Additional data (often an error object)
	 */
	error(message, data) {
		// Extract error details if data is an Error object
		if (data instanceof Error) {
			const errorData = {
				message: data.message,
				stack: data.stack,
				name: data.name,
			};
			this.log('error', message, errorData);
		} else {
			this.log('error', message, data);
		}
	}

	/**
	 * Log warning message
	 * @param {string} message - Warning message
	 * @param {any} data - Additional data
	 */
	warn(message, data) {
		this.log('warn', message, data);
	}

	/**
	 * Log info message
	 * @param {string} message - Info message
	 * @param {any} data - Additional data
	 */
	info(message, data) {
		this.log('info', message, data);
	}

	/**
	 * Log debug message
	 * @param {string} message - Debug message
	 * @param {any} data - Additional data
	 */
	debug(message, data) {
		this.log('debug', message, data);
	}

	/**
	 * Create a child logger with a different module name
	 * @param {string} childModule - Child module name
	 * @returns {Logger} Child logger instance
	 */
	child(childModule) {
		const childLogger = new Logger(`${this.module}:${childModule}`);
		childLogger.logLevel = this.logLevel;
		childLogger.logFile = this.logFile;
		childLogger.enableConsole = this.enableConsole;
		childLogger.enableFile = this.enableFile;
		return childLogger;
	}

	/**
	 * Log a workflow step
	 * @param {string} workflow - Workflow name
	 * @param {string} step - Step name
	 * @param {string} status - Step status (start, complete, error)
	 * @param {any} data - Additional data
	 */
	workflow(workflow, step, status, data) {
		const message = `${workflow} → ${step} [${status}]`;

		switch (status) {
			case 'start':
				this.info(message, data);
				break;
			case 'complete':
				this.info(message, data);
				break;
			case 'error':
				this.error(message, data);
				break;
			default:
				this.debug(message, data);
		}
	}

	/**
	 * Log performance metrics
	 * @param {string} operation - Operation name
	 * @param {number} duration - Duration in milliseconds
	 * @param {any} metadata - Additional metadata
	 */
	performance(operation, duration, metadata) {
		const message = `Performance: ${operation} took ${duration}ms`;
		this.debug(message, metadata);
	}

	/**
	 * Disable console output
	 */
	disableConsole() {
		this.enableConsole = false;
	}

	/**
	 * Enable console output
	 */
	enableConsoleOutput() {
		this.enableConsole = true;
	}

	/**
	 * Get current configuration
	 * @returns {object} Logger configuration
	 */
	getConfig() {
		return {
			module: this.module,
			logLevel: this.logLevel,
			logFile: this.logFile,
			enableConsole: this.enableConsole,
			enableFile: this.enableFile,
		};
	}
}

module.exports = { Logger };
