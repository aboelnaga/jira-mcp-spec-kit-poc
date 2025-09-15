import axios, { AxiosInstance } from 'axios';
import { JiraConfig, JiraIssue } from './types.js';

export class JiraClient {
  private client: AxiosInstance;
  private config: JiraConfig;

  constructor(config: JiraConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: `${config.url}/rest/api/3`,
      auth: {
        username: config.username,
        password: config.apiToken,
      },
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });
  }

  async getIssue(issueKey: string): Promise<JiraIssue> {
    try {
      const response = await this.client.get(`/issue/${issueKey}`, {
        params: {
          expand: 'renderedFields',
          fields: 'summary,description,status,assignee,components,labels,issuetype,customfield_10000',
        },
      });

      return response.data as JiraIssue;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Issue ${issueKey} not found`);
        } else if (error.response?.status === 401) {
          throw new Error('Authentication failed. Check your Jira credentials.');
        } else if (error.response?.status === 403) {
          throw new Error('Access denied. Check your permissions for this issue.');
        } else {
          throw new Error(`Jira API error: ${error.response?.status} - ${error.response?.statusText}`);
        }
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to retrieve issue: ${errorMessage}`);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/myself');
      return true;
    } catch (error) {
      return false;
    }
  }

  getIssueUrl(issueKey: string): string {
    return `${this.config.url}/browse/${issueKey}`;
  }
}