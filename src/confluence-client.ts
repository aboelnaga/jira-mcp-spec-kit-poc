import axios, { AxiosInstance } from 'axios';
import { ConfluenceConfig, ConfluencePage } from './types.js';

export class ConfluenceClient {
  private client: AxiosInstance;
  private config: ConfluenceConfig;

  constructor(config: ConfluenceConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: `${config.url}/wiki/rest/api`,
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

  async getPageById(pageId: string): Promise<ConfluencePage> {
    try {
      const response = await this.client.get(`/content/${pageId}`, {
        params: {
          expand: 'body.storage',
        },
      });

      return response.data as ConfluencePage;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Confluence page ${pageId} not found`);
        } else if (error.response?.status === 401) {
          throw new Error('Authentication failed. Check your Confluence credentials.');
        } else if (error.response?.status === 403) {
          throw new Error('Access denied. Check your permissions for this page.');
        } else {
          throw new Error(`Confluence API error: ${error.response?.status} - ${error.response?.statusText}`);
        }
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to retrieve page: ${errorMessage}`);
    }
  }

  async searchPages(cql: string): Promise<ConfluencePage[]> {
    try {
      const response = await this.client.get('/content/search', {
        params: {
          cql,
          expand: 'body.storage',
          limit: 25,
        },
      });

      return response.data.results as ConfluencePage[];
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Confluence search failed: ${error.response?.status} - ${error.response?.statusText}`);
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to search pages: ${errorMessage}`);
    }
  }

  async getPageByUrl(pageUrl: string): Promise<ConfluencePage> {
    // Extract page ID from URL
    const pageIdMatch = pageUrl.match(/\/pages\/(\d+)\//);
    if (pageIdMatch) {
      return this.getPageById(pageIdMatch[1]);
    }

    // Extract page title from URL for search
    const titleMatch = pageUrl.match(/\/display\/[^\/]+\/([^?]+)/);
    if (titleMatch) {
      const title = decodeURIComponent(titleMatch[1].replace(/\+/g, ' '));
      const results = await this.searchPages(`title = "${title}"`);
      if (results.length > 0) {
        return results[0];
      }
    }

    throw new Error(`Cannot extract page information from URL: ${pageUrl}`);
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/space');
      return true;
    } catch (error) {
      return false;
    }
  }

  getPageUrl(page: ConfluencePage): string {
    return `${this.config.url}/wiki${page._links.webui}`;
  }
}