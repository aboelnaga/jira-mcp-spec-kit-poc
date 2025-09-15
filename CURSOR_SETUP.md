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
        "JIRA_API_TOKEN": "your-api-token-here",
        "CONFLUENCE_URL": "https://your-company.atlassian.net",
        "CONFLUENCE_USERNAME": "your-email@company.com",
        "CONFLUENCE_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

**Important**: Update the paths and credentials:
- Change `cwd` to your actual project path
- Update `JIRA_URL`, `JIRA_USERNAME`, and `JIRA_API_TOKEN` with your actual values
- Update `CONFLUENCE_URL`, `CONFLUENCE_USERNAME`, and `CONFLUENCE_API_TOKEN` (can be same as Jira)

### 3. Restart Cursor

Restart Cursor to load the MCP server.

### 4. Use the Tool

In Cursor, you can now use the Jira integration:

**Example prompts:**
- "Fetch Jira story PROJ-123 and create implementation plan"
- "Get GCSI-647 from Jira in spec-kit format for development"
- "Load Jira ticket ABC-456 and analyze requirements"
- "Fetch Confluence technical document for page ID 12345 and extract test scenarios"
- "Get technical details from Confluence page URL and create automation plan"
- "Load both Jira story and Confluence tech doc for comprehensive planning"

## Available Tools

### `jira_fetch_story`
- **Purpose**: Fetch a Jira story and format it for spec-kit workflow
- **Parameters**:
  - `story_key` (required): The Jira story key (e.g., "PROJ-123")
  - `format` (optional): Output format - "spec-kit" (default), "json", or "markdown"

### `confluence_fetch_tech_doc`
- **Purpose**: Fetch Confluence technical documentation and extract technical details, test scenarios, and automation requirements for /plan command
- **Parameters**:
  - `page_id` (optional): The Confluence page ID
  - `page_url` (optional): The Confluence page URL (alternative to page_id)
  - `format` (optional): Output format - "spec-kit" (default), "json", or "markdown"
- **Note**: Either `page_id` or `page_url` must be provided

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

4. **Fetch Confluence technical documentation:**
   ```
   "Use confluence_fetch_tech_doc to get page ID 12345 and extract test scenarios"
   ```

5. **Comprehensive planning with both tools:**
   ```
   "Fetch both Jira story PROJ-123 and Confluence technical doc from URL https://company.atlassian.net/wiki/spaces/DEV/pages/12345 to create a complete implementation and testing plan"
   ```

## Troubleshooting

### Server not starting
- Check that the `cwd` path is correct in your MCP config
- Ensure the project is built (`npm run build`)
- Verify environment variables are set correctly

### Authentication issues
- Double-check your Jira URL, username, and API token
- Test connection with: `npm start test-connection`
- Verify Confluence credentials if using separate tokens
- Ensure you have access to the Confluence pages you're trying to fetch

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

## What You Get from Confluence Integration

The Confluence integration extracts:

### Technical Flow
- **Frontend Implementation**: Step-by-step FE requirements and UI states
- **Backend Implementation**: API endpoints, data flow, and business logic
- **Prerequisites**: Setup requirements and dependencies

### Test Scenarios  
- **High-Level Scenarios**: User journey test cases
- **Frontend Tests**: UI validation and interaction tests
- **Backend Tests**: API and business logic tests
- **E2E Tests**: End-to-end workflow tests

### Automation Requirements
- **Test Automation**: Scenarios that need automated testing
- **API Endpoints**: Full endpoint documentation for API testing
- **Infrastructure**: Monitoring, alerts, and performance considerations

### Perfect for /plan Command
The extracted information is formatted specifically for development planning:
- Technical implementation details
- Comprehensive test scenarios
- Infrastructure considerations
- Automation requirements

This keeps your credentials out of Cursor's settings file.