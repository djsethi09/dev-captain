# Create Todos Command

Extract and create todos from existing specifications in your editor.

## Overview

The `create-todos` command reads an existing specification file, extracts all checkbox todos (`- [ ]` items), and creates them in your editor's todo management system. This provides a seamless way to convert specification requirements into actionable tasks.

## Usage

```bash
dj create-todos <specId>
```

## Parameters

- **specId** (required): Specification ID, filename, or file path
  - Can be a full specification ID: `myfeature-abc123-xyz789`
  - Can be a partial match: `myfeature`
  - Can be a filename: `myfeature-abc123-xyz789.md`
  - Can be a file path: `.dev-jaanu/specs/myfeature-abc123-xyz789.md`

## Examples

### Basic Usage

```bash
# Using full spec ID
dj create-todos user-auth-me5x7k9p-qw8rt

# Using partial spec ID (fuzzy matching)
dj create-todos user-auth

# Using filename
dj create-todos user-auth-me5x7k9p-qw8rt.md
```

### With File Path

```bash
# Relative path
dj create-todos .dev-jaanu/specs/user-auth-me5x7k9p-qw8rt.md

# Absolute path
dj create-todos /path/to/project/.dev-jaanu/specs/user-auth-me5x7k9p-qw8rt.md
```

## Features

### Editor Detection

The command automatically detects your editor environment:

- **Cursor**: Uses `todo_write` function
- **Cline**: Uses `track_progress` function
- **Other**: Provides manual instructions

### Todo Extraction

Extracts all checkbox items from the specification:

- `- [ ] Task description`
- `* [ ] Another task`
- Works with any indentation level
- Preserves task descriptions exactly

### Flexible File Finding

The command intelligently finds specification files:

1. **Exact Path**: If you provide a full path that exists
2. **Relative Path**: If you provide a relative path that exists
3. **Specs Directory**: Searches in `.dev-jaanu/specs/`
4. **Fuzzy Matching**: Finds files containing your search term

## Integration Details

### Automatic Todo Creation

#### For Cursor Users

When `todo_write` function is available, todos are created automatically:

```javascript
todo_write({
	merge: true,
	todos: [
		{ content: 'Task description', status: 'pending', id: 'spec-id-0' },
		// ... all extracted todos
	],
});
```

#### For Cline Users

When `track_progress` function is available, todos are created automatically:

```javascript
track_progress({
	spec_id: 'spec-id',
	spec_name: 'spec-name',
	todos: ['Task 1', 'Task 2', '...'],
});
```

### Manual Integration

If automatic creation isn't available, the command provides ready-to-execute code that you can run manually.

## Output

The command provides different outputs based on the result:

### Successful Auto-Creation

```
✅ Successfully created 25 todos in cursor
📄 From spec: /path/to/spec.md
🔄 25 todos created in cursor
```

### Manual Creation Required

```
🔄 Manual todo creation required
📄 From spec: /path/to/spec.md
📝 Found 25 todos

🎯 For Cursor Users:
Execute this code to create todos:
[ready-to-execute code]
```

### No Todos Found

```
⚠️ No checkboxes found in the specification
📄 Checked file: /path/to/spec.md
```

## Error Handling

### File Not Found

- Clear error message indicating the spec wasn't found
- Suggestions for correct file paths or spec IDs

### Multiple Matches

- Error message listing all matching files
- Request for more specific spec ID

### No Todos

- Informative message when no checkboxes are found
- Confirmation of which file was checked

## Notes

- The command preserves todo content exactly as written in the specification
- Todo IDs are generated as `{specId}-{index}` for uniqueness
- The command works with any markdown file containing checkboxes
- Editor detection is based on available global functions and environment variables

## Related Commands

- `dj create-spec` - Create a new specification with todos
- `dj status` - View project status and todo progress
- `dj implement` - Start TDD implementation from specification

---

_This command is part of the Dev Jaanu productivity suite for development workflow management._
