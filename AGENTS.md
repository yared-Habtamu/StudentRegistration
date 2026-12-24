## Architecture

- Use TanStack Start server functions for privileged workflow and payment actions; keep browser Supabase access behind row-level security so role checks cannot be bypassed by the UI.
- Keep shared portal shells and workflow UI in `src/components`, domain types and validation in `src/lib`, and one file-based route per screen in `src/routes` to preserve clear component boundaries.

