# create-spec Command

The `create-spec` command generates a new specification file for a given feature or component. It also integrates with supported editors to create and manage todos based on the spec content.

## Usage

```bash
dj create-spec "<spec_name>" [--description "desc"] [--template default|minimal|detailed]
```

- `<spec_name>`: The name of the specification to be created. This will be used as the filename and spec ID.
- `--description`, `-d`: Brief description of the feature (optional).
- `--template`: Choose a template style: `default` (rich), `minimal` (simple), or `detailed` (comprehensive). Default is `default`.

## Features

- **Spec File Creation**: Generates a new spec file named `<spec_name>.md` in the `.dev-jaanu/specs` directory.
- **Editor Integration**: Automatically detects the active editor and utilizes its built-in tools to create and manage todos:
  - **Cursor**: Uses the `todo_write` tool to create todos.
  - **Cline**: Uses the `task_progress` tool to create a todos list.
- **Automatic Directory Creation**: Ensures that the `.dev-jaanu/specs` directory exists in your project root. If not, the command will create it.
- **Spec ID and Filename**: Both are derived from your provided feature name, making it easy to find and reference.

## Example

```bash
dj create-spec "list-page for users"
```

This command will:

1. Create a new spec file named `list-page for users.md` in the `.dev-jaanu/specs` directory.
2. Detect the active editor:
   - If **Cursor** is active, it will use the `todo_write` tool to create todos.
   - If **Cline** is active, it will use the `task_progress` tool to create a todos list.

## Integration Details

- **Automatic Todo Extraction:**
  - After creating a spec, Dev Jaanu will auto-extract todos (checkboxes) from the generated markdown and send them to supported editors (e.g., Cursor, Cline) if integration is detected.
  - In Cursor, todos appear in the todo panel via the inbuilt `todo_write` tool.
  - In Cline, todos are sent to the `task_progress` integration.
- **Manual Integration:**
  - If you are using **Cursor**, you can also manually use the `todo_write` tool to create or update your todo list from the spec.
  - If you are using **Cline**, use the `task_progress` integration to create and manage your todo list from the spec.

## Notes

- Ensure that the `.dev-jaanu/specs` directory exists in your project root. If not, the command will create it automatically.
- The command relies on environment variables or other methods to detect the active editor. Ensure that your editor is properly configured to be detected.
- Use `create-spec` at the start of a new feature or improvement. Follow up with `dj implement <spec-id>` to start TDD implementation, and check progress with `dj status`.

---

For more, see the full documentation and workflow examples.
