#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import * as dotenv from 'dotenv';
import { JiraClient } from './jira-client.js';
import { StoryProcessor } from './story-processor.js';
import { OutputFormatter } from './output-formatter.js';
import { JiraConfig } from './types.js';

// Load environment variables
dotenv.config();

class JiraSpecKitServer {
  private server: Server;
  private jiraClient: JiraClient | null = null;
  private storyProcessor: StoryProcessor;
  private outputFormatter: OutputFormatter;

  constructor() {
    this.server = new Server(
      {
        name: 'jira-spec-kit',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.storyProcessor = new StoryProcessor();
    this.outputFormatter = new OutputFormatter();
    this.setupToolHandlers();
  }

  private getJiraConfig(): JiraConfig {
    const url = process.env.JIRA_URL;
    const username = process.env.JIRA_USERNAME;
    const apiToken = process.env.JIRA_API_TOKEN;

    if (!url || !username || !apiToken) {
      throw new McpError(
        ErrorCode.InvalidRequest,
        'Missing required environment variables: JIRA_URL, JIRA_USERNAME, JIRA_API_TOKEN'
      );
    }

    return { url, username, apiToken };
  }

  private async ensureJiraClient(): Promise<JiraClient> {
    if (!this.jiraClient) {
      const config = this.getJiraConfig();
      this.jiraClient = new JiraClient(config);
      
      // Test connection
      const connectionOk = await this.jiraClient.testConnection();
      if (!connectionOk) {
        throw new McpError(
          ErrorCode.InternalError,
          'Failed to connect to Jira. Check your configuration.'
        );
      }
    }
    return this.jiraClient;
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'jira_fetch_story',
            description: 'Fetch a Jira story and format it for spec-kit workflow in Cursor',
            inputSchema: {
              type: 'object',
              properties: {
                story_key: {
                  type: 'string',
                  description: 'The Jira story key (e.g., "PROJ-123")',
                },
                format: {
                  type: 'string',
                  enum: ['spec-kit', 'json', 'markdown'],
                  description: 'Output format',
                  default: 'spec-kit',
                },
              },
              required: ['story_key'],
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      switch (request.params.name) {
        case 'jira_fetch_story':
          return this.handleFetchStory(request.params.arguments);
        default:
          throw new McpError(
            ErrorCode.MethodNotFound,
            `Unknown tool: ${request.params.name}`
          );
      }
    });
  }

  private async handleFetchStory(args: any) {
    try {
      const { story_key, format = 'spec-kit' } = args;

      if (!story_key || typeof story_key !== 'string') {
        throw new McpError(
          ErrorCode.InvalidParams,
          'story_key is required and must be a string'
        );
      }

      // Ensure Jira client is initialized and connected
      const jiraClient = await this.ensureJiraClient();

      // Fetch the story
      const issue = await jiraClient.getIssue(story_key);
      
      // Process the story
      const config = this.getJiraConfig();
      const processedStory = this.storyProcessor.processStory(issue, config.url);

      // Format output based on requested format
      let content: string;
      let contentType = 'text/plain';

      switch (format) {
        case 'spec-kit':
          const specKitOutput = this.outputFormatter.createSpecKitCompatibleOutput(processedStory);
          content = JSON.stringify(specKitOutput, null, 2);
          contentType = 'application/json';
          break;
        case 'json':
          content = this.outputFormatter.formatAsJson(processedStory);
          contentType = 'application/json';
          break;
        case 'markdown':
          content = this.outputFormatter.formatAsMarkdown(processedStory);
          contentType = 'text/markdown';
          break;
        default:
          throw new McpError(
            ErrorCode.InvalidParams,
            `Invalid format: ${format}. Must be one of: spec-kit, json, markdown`
          );
      }

      return {
        content: [
          {
            type: 'text',
            text: `Successfully fetched Jira story ${story_key}:\n\n${content}`,
          },
        ],
      };

    } catch (error) {
      if (error instanceof McpError) {
        throw error;
      }
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to fetch Jira story: ${errorMessage}`
      );
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
  }
}

// Start the server
const server = new JiraSpecKitServer();
server.run().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});