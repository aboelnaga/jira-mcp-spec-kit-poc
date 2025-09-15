#!/usr/bin/env node

import { Command } from 'commander';
import * as dotenv from 'dotenv';
import { JiraClient } from './jira-client.js';
import { StoryProcessor } from './story-processor.js';
import { OutputFormatter } from './output-formatter.js';
import { JiraConfig, OutputOptions } from './types.js';

// Load environment variables
dotenv.config();

const program = new Command();

program
  .name('jira-spec-kit')
  .description('Jira to Spec-Kit POC - Retrieve and format Jira stories for Cursor spec-kit workflow')
  .version('1.0.0');

program
  .command('fetch')
  .description('Fetch a Jira story and format it for spec-kit')
  .argument('<story-key>', 'Jira story key (e.g., PROJ-123)')
  .option('-f, --format <format>', 'Output format: json, markdown, or both', 'both')
  .option('-o, --output <directory>', 'Output directory', './output')
  .option('-d, --debug', 'Enable debug logging', false)
  .option('--spec-kit', 'Output in spec-kit compatible format', false)
  .action(async (storyKey: string, options) => {
    try {
      // Validate environment variables
      const config = getJiraConfig();
      
      if (options.debug) {
        console.log(`Fetching story: ${storyKey}`);
        console.log(`Output format: ${options.format}`);
        console.log(`Output directory: ${options.output}`);
        console.log(`Spec-kit mode: ${options.specKit}`);
      }

      // Initialize clients
      const jiraClient = new JiraClient(config);
      const storyProcessor = new StoryProcessor();
      const outputFormatter = new OutputFormatter();

      // Test connection
      if (options.debug) {
        console.log('Testing Jira connection...');
      }
      
      const connectionOk = await jiraClient.testConnection();
      if (!connectionOk) {
        throw new Error('Failed to connect to Jira. Check your configuration.');
      }

      if (options.debug) {
        console.log('Jira connection successful');
      }

      // Fetch and process story
      console.log(`Fetching story ${storyKey}...`);
      const issue = await jiraClient.getIssue(storyKey);
      
      if (options.debug) {
        console.log(`Retrieved issue: ${issue.fields.summary}`);
      }

      const processedStory = storyProcessor.processStory(issue, config.url);

      // Output results
      const outputOptions: OutputOptions = {
        format: options.format as 'json' | 'markdown' | 'both',
        outputDir: options.output,
        debug: options.debug,
      };

      if (options.specKit) {
        // Output spec-kit compatible format
        const specKitOutput = outputFormatter.createSpecKitCompatibleOutput(processedStory);
        console.log('Spec-Kit Compatible Output:');
        console.log(JSON.stringify(specKitOutput, null, 2));
      } else {
        // Write to files
        await outputFormatter.writeOutput(processedStory, outputOptions);
        console.log(`Story ${storyKey} processed successfully!`);
        
        if (options.format === 'markdown' || options.format === 'both') {
          console.log(`\\nMarkdown preview:`);
          console.log('='.repeat(50));
          console.log(outputFormatter.formatAsMarkdown(processedStory));
        }
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error(`Error: ${errorMessage}`);
      if (options.debug && error instanceof Error && error.stack) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

program
  .command('test-connection')
  .description('Test connection to Jira')
  .action(async () => {
    try {
      const config = getJiraConfig();
      const jiraClient = new JiraClient(config);
      
      console.log('Testing Jira connection...');
      const success = await jiraClient.testConnection();
      
      if (success) {
        console.log('✅ Connection successful!');
      } else {
        console.log('❌ Connection failed!');
        process.exit(1);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error(`Error: ${errorMessage}`);
      process.exit(1);
    }
  });

function getJiraConfig(): JiraConfig {
  const url = process.env.JIRA_URL;
  const username = process.env.JIRA_USERNAME;
  const apiToken = process.env.JIRA_API_TOKEN;

  if (!url || !username || !apiToken) {
    throw new Error(
      'Missing required environment variables. Please set JIRA_URL, JIRA_USERNAME, and JIRA_API_TOKEN'
    );
  }

  return { url, username, apiToken };
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

program.parse();