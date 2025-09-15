# Jira-Confluence Spec-Kit Integration

A comprehensive MCP server that connects to Jira and Confluence, retrieving stories and technical documentation to create complete specifications for Cursor's spec-driven development workflow.

## Features

### 🎯 **Dual Integration**
- 🔗 **Jira Integration**: Connect to Jira Cloud using REST API with email + API token authentication
- 📚 **Confluence Integration**: Fetch technical documentation and extract implementation details
- 🤖 **MCP Server**: Full Model Context Protocol server for seamless Cursor integration

### 📊 **Comprehensive Data Extraction**
- **Jira Stories**: Summary, description, acceptance criteria, components, labels, assignee, and status
- **Confluence Docs**: Technical flow, test scenarios, API endpoints, and automation requirements
- 🧠 **Smart Processing**: Extract keywords, context, and relevance scoring from both sources

### 🎯 **Spec-Kit Optimized**
- **Multiple Output Formats**: JSON, Markdown, and Spec-Kit compatible formats
- **Technical Implementation Details**: Frontend/backend flows and prerequisites
- **Test Scenario Extraction**: Automated test requirements and validation criteria
- **API Documentation**: Complete endpoint specifications for development planning

### 🛠️ **Flexible Usage**
- **CLI Interface**: Command-line tool for standalone usage
- **MCP Integration**: Direct integration with Cursor for AI-assisted development
- **Batch Processing**: Handle multiple stories and documents efficiently

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd jira-spec-kit-poc
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

## Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Configure your Jira credentials in `.env`:
```env
JIRA_URL=https://your-company.atlassian.net
JIRA_USERNAME=your-email@company.com
JIRA_API_TOKEN=your-api-token-here
```

### Getting a Jira API Token

1. Log in to your Jira instance
2. Go to Account Settings → Security → API Tokens
3. Create a new API token
4. Copy the token and use it as `JIRA_API_TOKEN`

## Usage

### Test Connection
```bash
npm start test-connection
```

### Fetch a Story
```bash
# Basic usage - outputs both JSON and Markdown to ./output directory
npm start fetch PROJ-123

# Specify output format
npm start fetch PROJ-123 -- --format json
npm start fetch PROJ-123 -- --format markdown
npm start fetch PROJ-123 -- --format both

# Specify output directory
npm start fetch PROJ-123 -- --output ./my-specs

# Enable debug logging
npm start fetch PROJ-123 -- --debug

# Get spec-kit compatible output (prints to console)
node dist/index.js fetch PROJ-123 --spec-kit

# Or use npm with -- separator
npm start fetch PROJ-123 -- --spec-kit
```

**Note**: When using flags with `npm start`, you need to use `--` to separate npm arguments from script arguments, or use `node dist/index.js` directly.

## 🎯 **Cursor Integration (Recommended)**

For the best experience, use the MCP server integration with Cursor:

1. **Follow the setup guide**: [CURSOR_SETUP.md](./CURSOR_SETUP.md)
2. **Configure your credentials** in Cursor's MCP settings
3. **Start using in Cursor**:
   - "Fetch Jira story PROJ-123 and create implementation plan"
   - "Get Confluence technical doc and extract test scenarios"
   - "Load both Jira story and Confluence doc for comprehensive planning"

### 🚀 **Available MCP Tools**

#### `jira_fetch_story`
Fetch Jira stories with complete metadata, acceptance criteria, and business context.

#### `confluence_fetch_tech_doc`  
Extract technical implementation details, test scenarios, and automation requirements from Confluence documentation.

**Perfect for**:
- `/plan` command implementation planning
- Test automation scenario generation
- API documentation and endpoint specifications
- Complete technical requirement analysis

### 📋 **Example: Confluence Technical Document Extraction**

Here's what the Confluence integration extracts from a technical document (like the TDD example you provided):

#### Input: Confluence TDD Document
```
Technical Flow*

FE:
once build step succeed, a pusher event will be received on private-application-{application_id}-crash-{crash_number}-agent that upload_to_store will be pending_action

and the accordion header will be Uploading build to the store is starting

once upload to store step changes to in_progress through a pusher event will be received on private-application-{application_id}-crash-{crash_number}-agent

Test instructions

Prerequisites
Smart resolve flag is enable 
Codebase access is gained 
There are app versions and crashes reported on the application 

High-level scenarios
Validate that build accordion will be collapsed and upload to store accordion will be expanded when build step has succeeded.
Validate that BE error state will be shown in upload to store accordion when GET /upload_to_store_status request fails

BE:
Building step completed
Preconditions: Verify that once Build = Completed
Expected flow: The upload_to_store step status will be pending_action

Endpoints
GET /api/web/applications/<app-slug>/<application_mode>/crashes/<crash-id>/upload_to_store_status
```

#### Output: Structured Spec-Kit Format
```json
{
  "title": "Agent - Upload to Store Step",
  "source": "confluence",
  "url": "https://company.atlassian.net/wiki/pages/12345",
  "technicalImplementation": {
    "frontend": [
      "once build step succeed, a pusher event will be received on private-application-{application_id}-crash-{crash_number}-agent that upload_to_store will be pending_action",
      "and the accordion header will be Uploading build to the store is starting",
      "once upload to store step changes to in_progress through a pusher event will be received on private-application-{application_id}-crash-{crash_number}-agent"
    ],
    "backend": [
      "Building step completed",
      "Preconditions: Verify that once Build = Completed",
      "Expected flow: The upload_to_store step status will be pending_action"
    ],
    "prerequisites": [
      "Smart resolve flag is enable",
      "Codebase access is gained",
      "There are app versions and crashes reported on the application"
    ]
  },
  "testingStrategy": {
    "highLevelScenarios": [
      "Validate that build accordion will be collapsed and upload to store accordion will be expanded when build step has succeeded.",
      "Validate that BE error state will be shown in upload to store accordion when GET /upload_to_store_status request fails"
    ],
    "frontendTests": [
      "Validate that build accordion will be collapsed and upload to store accordion will be expanded when build step has succeeded.",
      "Validate that upload to store starting state will be shown in upload to store accordion, when the build step has succeeded and is matching design"
    ],
    "backendTests": [
      "Verify that once Build = Completed",
      "Expected flow: The upload_to_store step status will be pending_action"
    ],
    "e2eTests": [
      "Need to do E2E of the full sanity flow, since we have third party tools integrated in this step and pre-conditions (fastlane).",
      "Need to do ui visual exploratory testing."
    ]
  },
  "apiEndpoints": [
    {
      "path": "/api/web/applications/<app-slug>/<application_mode>/crashes/<crash-id>/upload_to_store_status",
      "method": "GET",
      "description": "Upload to store status",
      "authentication": true
    }
  ],
  "infrastructure": {
    "monitoring": [],
    "alerts": [],
    "performance": []
  },
  "automationScenarios": [
    "Validate that build accordion will be collapsed and upload to store accordion will be expanded when build step has succeeded.",
    "Validate that BE error state will be shown in upload to store accordion when GET /upload_to_store_status request fails",
    "Validate that upload to store starting state will be shown in upload to store accordion, when the build step has succeeded and is matching design",
    "Verify that once Build = Completed"
  ]
}
```

#### 🎯 **What Gets Extracted**
- **✅ Technical Implementation**: Separate frontend and backend flows
- **✅ Test Scenarios**: Organized by type (high-level, FE, BE, E2E)  
- **✅ API Endpoints**: Complete endpoint documentation
- **✅ Prerequisites**: Setup and dependency requirements
- **✅ Automation Scenarios**: Test cases that need automated validation
- **✅ Infrastructure Notes**: Monitoring, alerts, performance considerations

This structured output is perfect for Cursor's `/plan` command to generate comprehensive implementation and testing strategies!

### Environment Variable Usage
You can also pass configuration via environment variables:
```bash
JIRA_URL=https://company.atlassian.net JIRA_USERNAME=user@company.com JIRA_API_TOKEN=token npm start fetch PROJ-123
```

## Output Formats

### JSON Output
Structured JSON format with all story data:
```json
{
  "metadata": {
    "key": "PROJ-123",
    "summary": "Implement user authentication",
    "description": "...",
    "status": "In Progress",
    "assignee": "John Doe",
    "storyType": "Story",
    "components": ["Backend", "API"],
    "labels": ["security", "authentication"]
  },
  "requirements": {
    "acceptanceCriteria": [...],
    "businessValue": "..."
  },
  "technicalContext": {
    "keywords": [...],
    "relevantComponents": [...],
    "suggestedApproach": "..."
  },
  "references": {
    "jiraUrl": "...",
    "relatedStories": []
  }
}
```

### Markdown Output
Human-readable markdown format with all sections:
- Story metadata
- Description
- Requirements (business value, acceptance criteria)
- Technical context (keywords, components, suggested approach)
- References

### Spec-Kit Compatible Output
Structured format optimized for Cursor's spec-kit workflow with additional fields for implementation guidance and testing strategy.

## Architecture

The POC consists of several key components:

- **JiraClient** (`src/jira-client.ts`): Handles Jira API communication and authentication
- **StoryProcessor** (`src/story-processor.ts`): Processes raw Jira data and extracts meaningful context
- **OutputFormatter** (`src/output-formatter.ts`): Formats processed data into various output formats
- **CLI Interface** (`src/index.ts`): Command-line interface for user interaction

## Development

### Running in Development Mode
```bash
npm run dev fetch PROJ-123
```

### Building
```bash
npm run build
```

### Cleaning
```bash
npm run clean
```

## Error Handling

The tool includes comprehensive error handling for:
- Invalid Jira credentials
- Network connectivity issues
- Non-existent stories
- Permission denied errors
- Malformed responses

## Limitations & Future Enhancements

### Current Limitations
- No support for linked issues retrieval
- Basic keyword extraction algorithm
- Limited acceptance criteria pattern matching
- No caching mechanism

### Potential Enhancements
- Support for Jira Server (on-premise)
- Advanced NLP for better context extraction
- Integration with other project management tools
- Batch processing multiple stories
- Template-based output customization
- Integration with git/GitHub for automated spec generation

## Contributing

This is a proof of concept. For production use, consider:
1. Adding comprehensive tests
2. Implementing proper logging framework
3. Adding configuration validation
4. Enhanced error handling and recovery
5. Performance optimizations
6. Security hardening

## License

MIT