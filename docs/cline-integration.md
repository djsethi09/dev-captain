# Cline Integration with Dev Jaanu

## Overview

This guide explains how to use Dev Jaanu with Cline, focusing on tracking progress using the `track_progress` integration after creating a specification.

## Prerequisites

- Dev Jaanu is installed and initialized in your project.
- Cline is installed and set up (optional integration).

## Workflow

1. **Create a Feature Specification**
   - Use Dev Jaanu to generate a new spec:
     ```bash
     dj create-spec "feature-name"
     ```
   - Review the generated specification in your `.dev-jaanu/specs/` directory.

2. **Track Progress in Cline**
   - Use the Cline `track_progress` integration to monitor and update the status of your tasks and features.
   - You can link Cline progress updates to your Dev Jaanu specs for unified tracking.
   - To check project status, run:
     ```bash
     dj status
     ```

## Best Practices

- Use Cline's progress tracking to complement Dev Jaanu's specification-driven workflow.
- Regularly sync progress between Cline and Dev Jaanu for up-to-date project management.

---

For more information, see the Dev Jaanu documentation or the Cline integration guide.
