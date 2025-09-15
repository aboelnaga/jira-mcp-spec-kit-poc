# Jira Spec-Kit POC

A proof of concept tool that connects to Jira, retrieves story data, and formats it for Cursor's spec-kit workflow.

## Features

- 🔗 **Jira Integration**: Connect to Jira Cloud using REST API with email + API token authentication
- 📊 **Story Data Retrieval**: Get comprehensive story metadata including summary, description, acceptance criteria, components, labels, assignee, and status
- 🧠 **Context Assembly**: Extract keywords from story content and identify relevant technical components
- 📝 **Multiple Output Formats**: Generate JSON and Markdown outputs compatible with spec-kit workflows
- 🎯 **Spec-Kit Compatible**: Structured output designed for Cursor's spec-driven development
- 🛠️ **CLI Interface**: Simple command-line interface for easy integration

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