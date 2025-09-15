# Cursor MCP Integration Setup

## Quick Setup for Cursor

### 1. Build the Project
```bash
npm run build
```

### 2. Configure Cursor MCP Settings

Add this to your Cursor MCP settings (⌘+, → Extensions → MCP):

```json
{
  "mcpServers": {
    "jira-spec-kit": {
      "command": "node",
      "args": ["dist/mcp-server.js"],
      "cwd": "/Users/mohamedaboelnaga/github/claudmcp",
      "env": {
        "JIRA_URL": "https://your-company.atlassian.net",
        "JIRA_USERNAME": "your-email@company.com", 
        "JIRA_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

**Important**: Update the paths and credentials:
- Change `cwd` to your actual project path
- Update `JIRA_URL`, `JIRA_USERNAME`, and `JIRA_API_TOKEN` with your actual values

### 3. Restart Cursor

Restart Cursor to load the MCP server.

### 4. Use the Tool

In Cursor, you can now use the Jira integration:

**Example prompts:**
- "Fetch Jira story PROJ-123 and create implementation plan"
- "Get GCSI-647 from Jira in spec-kit format for development"
- "Load Jira ticket ABC-456 and analyze requirements"

## Available Tool

### `jira_fetch_story`
- **Purpose**: Fetch a Jira story and format it for spec-kit workflow
- **Parameters**:
  - `story_key` (required): The Jira story key (e.g., "PROJ-123")
  - `format` (optional): Output format - "spec-kit" (default), "json", or "markdown"

## Example Usage in Cursor

1. **Ask Cursor to fetch a story:**
   ```
   "Use the jira_fetch_story tool to get story GCSI-647"
   ```

2. **Get spec-kit format for development:**
   ```
   "Fetch PROJ-123 from Jira in spec-kit format and help me plan the implementation"
   ```

3. **Analysis and planning:**
   ```
   "Get Jira story ABC-456 and create a development checklist based on the requirements"
   ```

## Troubleshooting

### Server not starting
- Check that the `cwd` path is correct in your MCP config
- Ensure the project is built (`npm run build`)
- Verify environment variables are set correctly

### Authentication issues
- Double-check your Jira URL, username, and API token
- Test connection with: `npm start test-connection`

### Tool not appearing
- Restart Cursor completely
- Check the MCP settings syntax is valid JSON
- Look at Cursor's MCP logs in the developer console

## Advanced Configuration

### Using .env file instead of MCP config
Instead of putting credentials in MCP config, you can use a `.env` file:

1. Copy `.env.example` to `.env`
2. Fill in your Jira credentials
3. Remove the `env` section from MCP config:

```json
{
  "mcpServers": {
    "jira-spec-kit": {
      "command": "node",
      "args": ["dist/mcp-server.js"],
      "cwd": "/Users/mohamedaboelnaga/github/claudmcp"
    }
  }
}
```

This keeps your credentials out of Cursor's settings file.