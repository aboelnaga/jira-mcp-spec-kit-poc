export interface JiraConfig {
  url: string;
  username: string;
  apiToken: string;
}

export interface ConfluenceConfig {
  url: string;
  username: string;
  apiToken: string;
}

export interface JiraIssue {
  id: string;
  key: string;
  fields: {
    summary: string;
    description?: string;
    status: {
      name: string;
      statusCategory: {
        name: string;
      };
    };
    assignee?: {
      displayName: string;
      emailAddress: string;
    };
    components: Array<{
      name: string;
      description?: string;
    }>;
    labels: string[];
    issuetype: {
      name: string;
      description: string;
    };
    customfield_10000?: string; // Story points (may vary by instance)
  };
}

export interface ProcessedStory {
  metadata: {
    key: string;
    summary: string;
    description: string;
    status: string;
    assignee: string | null;
    storyType: string;
    components: string[];
    labels: string[];
  };
  requirements: {
    acceptanceCriteria: string[];
    businessValue: string;
  };
  technicalContext: {
    keywords: string[];
    relevantComponents: string[];
    suggestedApproach: string;
  };
  references: {
    jiraUrl: string;
    relatedStories: string[];
  };
}

export interface ConfluencePage {
  id: string;
  title: string;
  body: {
    storage: {
      value: string;
      representation: string;
    };
  };
  _links: {
    webui: string;
  };
}

export interface TechnicalDoc {
  metadata: {
    pageId: string;
    title: string;
    url: string;
  };
  technicalFlow: {
    frontend: string[];
    backend: string[];
    prerequisites: string[];
  };
  testScenarios: {
    highLevel: string[];
    frontendTests: string[];
    backendTests: string[];
    e2eTests: string[];
  };
  endpoints: Array<{
    path: string;
    method: string;
    description: string;
    authentication: boolean;
  }>;
  infrastructure: {
    monitoring: string[];
    alerts: string[];
    performance: string[];
  };
}

export interface OutputOptions {
  format: 'json' | 'markdown' | 'both';
  outputDir?: string;
  debug?: boolean;
}