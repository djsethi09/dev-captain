# Cursor Integration with Dev Jaanu

## Overview

This guide explains how to use Dev Jaanu with the Cursor editor, focusing on managing todos using the `to_do` integration after creating a specification.

## Prerequisites

- Dev Jaanu is installed and initialized in your project.
- Cursor editor is installed and set up.

## Workflow

1. **Create a Feature Specification**
   - Use Dev Jaanu to generate a new spec:
     ```bash
     dj create-spec "feature-name"
     ```
   - Review the generated specification in your `.dev-jaanu/specs/` directory.

2. **Manage Todos in Cursor**
   - Open the specification file in Cursor.
   - Use the Cursor `to_do` integration to add, check off, or update todos directly from the editor.
   - You can sync your progress with Dev Jaanu by updating the spec file and running:
     ```bash
     dj status
     ```

## Best Practices

- Keep todos in sync between Dev Jaanu and Cursor for accurate project tracking.
- Use Cursor's UI to quickly update task status as you work.

---

For more information, see the Dev Jaanu documentation or the Cursor integration guide.
