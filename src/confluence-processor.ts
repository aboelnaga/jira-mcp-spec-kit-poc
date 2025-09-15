import { ConfluencePage, TechnicalDoc } from './types.js';

export class ConfluenceProcessor {
  processPage(page: ConfluencePage, confluenceUrl: string): TechnicalDoc {
    const content = this.extractPlainText(page.body.storage.value);
    
    return {
      metadata: {
        pageId: page.id,
        title: page.title,
        url: `${confluenceUrl}/wiki${page._links.webui}`,
      },
      technicalFlow: this.extractTechnicalFlow(content),
      testScenarios: this.extractTestScenarios(content),
      endpoints: this.extractEndpoints(content),
      infrastructure: this.extractInfrastructure(content),
    };
  }

  private extractPlainText(htmlContent: string): string {
    // Remove HTML tags and decode common entities
    return htmlContent
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private extractTechnicalFlow(content: string): { frontend: string[], backend: string[], prerequisites: string[] } {
    const frontend: string[] = [];
    const backend: string[] = [];
    const prerequisites: string[] = [];

    // Extract FE section
    const feMatch = content.match(/FE:\s*([\s\S]*?)(?=BE:|QQ:|Test instructions|$)/i);
    if (feMatch) {
      const feContent = feMatch[1];
      // Extract individual flow steps
      const steps = feContent.split(/(?=once|and the|if|when)/i).filter(step => step.trim().length > 10);
      frontend.push(...steps.map(step => step.trim()));
    }

    // Extract BE section
    const beMatch = content.match(/BE:\s*([\s\S]*?)(?=QQ:|Test instructions|$)/i);
    if (beMatch) {
      const beContent = beMatch[1];
      const steps = beContent.split(/(?=Verify|The|Expected flow|Preconditions:)/i).filter(step => step.trim().length > 10);
      backend.push(...steps.map(step => step.trim()));
    }

    // Extract Prerequisites
    const prereqMatch = content.match(/Prerequisites\s*([\s\S]*?)(?=High-level scenarios|Validate|$)/i);
    if (prereqMatch) {
      const prereqContent = prereqMatch[1];
      const items = prereqContent.split(/\n/).filter(item => item.trim().length > 5);
      prerequisites.push(...items.map(item => item.trim()));
    }

    return { frontend, backend, prerequisites };
  }

  private extractTestScenarios(content: string): { 
    highLevel: string[], 
    frontendTests: string[], 
    backendTests: string[], 
    e2eTests: string[] 
  } {
    const highLevel: string[] = [];
    const frontendTests: string[] = [];
    const backendTests: string[] = [];
    const e2eTests: string[] = [];

    // Extract High-level scenarios
    const hlMatch = content.match(/High-level scenarios\s*([\s\S]*?)(?=BE|Test Strategy|$)/i);
    if (hlMatch) {
      const hlContent = hlMatch[1];
      const scenarios = hlContent.split(/(?=Validate that|Pre-conditions)/i).filter(s => s.trim().length > 10);
      highLevel.push(...scenarios.map(s => s.trim()));
    }

    // Extract FE test scenarios
    const feTestMatch = content.match(/FE\s*([\s\S]*?)(?=BE|Test Strategy|$)/i);
    if (feTestMatch) {
      const feTestContent = feTestMatch[1];
      const tests = feTestContent.split(/(?=Validate that)/i).filter(t => t.includes('Validate that'));
      frontendTests.push(...tests.map(t => t.trim()));
    }

    // Extract BE test scenarios
    const beTestMatch = content.match(/BE\s*([\s\S]*?)(?=Test Strategy|E2E scope|$)/i);
    if (beTestMatch) {
      const beTestContent = beTestMatch[1];
      const tests = beTestContent.split(/(?=Verify|Preconditions:|Expected flow)/i).filter(t => t.trim().length > 10);
      backendTests.push(...tests.map(t => t.trim()));
    }

    // Extract E2E scenarios
    const e2eMatch = content.match(/E2E scope\s*([\s\S]*?)(?=Affected Areas|$)/i);
    if (e2eMatch) {
      const e2eContent = e2eMatch[1];
      const tests = e2eContent.split(/Need to do/).filter(t => t.trim().length > 5);
      e2eTests.push(...tests.map(t => `Need to do ${t.trim()}`));
    }

    return { highLevel, frontendTests, backendTests, e2eTests };
  }

  private extractEndpoints(content: string): Array<{ path: string, method: string, description: string, authentication: boolean }> {
    const endpoints: Array<{ path: string, method: string, description: string, authentication: boolean }> = [];

    // Extract endpoint definitions from Endpoints section
    const endpointMatch = content.match(/Endpoints\s*([\s\S]*?)(?=UI Mapping|Performance|$)/i);
    if (endpointMatch) {
      const endpointContent = endpointMatch[1];
      
      // Look for API paths
      const pathMatches = endpointContent.match(/(?:GET|POST|PUT|DELETE)\s+\/api\/[^\s]*/gi);
      if (pathMatches) {
        pathMatches.forEach(match => {
          const parts = match.split(' ');
          const method = parts[0];
          const path = parts[1];
          
          endpoints.push({
            path,
            method,
            description: this.extractEndpointDescription(endpointContent, path),
            authentication: true, // Most API endpoints require auth
          });
        });
      }
    }

    return endpoints;
  }

  private extractEndpointDescription(content: string, path: string): string {
    // Try to find description near the endpoint path
    const pathIndex = content.indexOf(path);
    if (pathIndex !== -1) {
      const beforePath = content.substring(Math.max(0, pathIndex - 100), pathIndex);
      const afterPath = content.substring(pathIndex, pathIndex + 200);
      
      // Look for descriptive text
      const descMatch = afterPath.match(/\s+([^|\n]+)/);
      if (descMatch) {
        return descMatch[1].trim();
      }
    }
    
    return 'API endpoint';
  }

  private extractInfrastructure(content: string): { monitoring: string[], alerts: string[], performance: string[] } {
    const monitoring: string[] = [];
    const alerts: string[] = [];
    const performance: string[] = [];

    // Extract monitoring information
    const monitoringMatch = content.match(/Monitoring and Alerts\s*([\s\S]*?)(?=Queue name|Performance|$)/i);
    if (monitoringMatch) {
      const monContent = monitoringMatch[1];
      const items = monContent.split(/\n/).filter(item => item.trim().length > 5);
      monitoring.push(...items.map(item => item.trim()));
    }

    // Extract alert information
    const alertMatch = content.match(/Alert name\s*([\s\S]*?)(?=Queue name|Performance|$)/i);
    if (alertMatch) {
      const alertContent = alertMatch[1];
      const items = alertContent.split(/\n/).filter(item => item.trim().length > 5);
      alerts.push(...items.map(item => item.trim()));
    }

    // Extract performance considerations
    const perfMatch = content.match(/Performance\s*([\s\S]*?)(?=Security|Infrastructure|$)/i);
    if (perfMatch) {
      const perfContent = perfMatch[1];
      const items = perfContent.split(/\n/).filter(item => item.trim().length > 5);
      performance.push(...items.map(item => item.trim()));
    }

    return { monitoring, alerts, performance };
  }

  formatAsSpecKit(doc: TechnicalDoc): object {
    return {
      title: doc.metadata.title,
      source: 'confluence',
      url: doc.metadata.url,
      technicalImplementation: {
        frontend: doc.technicalFlow.frontend,
        backend: doc.technicalFlow.backend,
        prerequisites: doc.technicalFlow.prerequisites,
      },
      testingStrategy: {
        highLevelScenarios: doc.testScenarios.highLevel,
        frontendTests: doc.testScenarios.frontendTests,
        backendTests: doc.testScenarios.backendTests,
        e2eTests: doc.testScenarios.e2eTests,
      },
      apiEndpoints: doc.endpoints,
      infrastructure: doc.infrastructure,
      automationScenarios: this.extractAutomationScenarios(doc),
    };
  }

  private extractAutomationScenarios(doc: TechnicalDoc): string[] {
    const scenarios: string[] = [];
    
    // Extract scenarios that need automation from test scenarios
    const automationKeywords = ['validate that', 'verify that', 'check that', 'ensure that'];
    
    [...doc.testScenarios.frontendTests, ...doc.testScenarios.backendTests].forEach(test => {
      const lowerTest = test.toLowerCase();
      if (automationKeywords.some(keyword => lowerTest.includes(keyword))) {
        scenarios.push(test);
      }
    });

    return scenarios;
  }

  formatAsMarkdown(doc: TechnicalDoc): string {
    return `# ${doc.metadata.title}

## Metadata
- **Source**: Confluence
- **Page ID**: ${doc.metadata.pageId}
- **URL**: [View in Confluence](${doc.metadata.url})

## Technical Flow

### Frontend Implementation
${doc.technicalFlow.frontend.map(item => `- ${item}`).join('\n')}

### Backend Implementation
${doc.technicalFlow.backend.map(item => `- ${item}`).join('\n')}

### Prerequisites
${doc.technicalFlow.prerequisites.map(item => `- ${item}`).join('\n')}

## Test Scenarios

### High-Level Scenarios
${doc.testScenarios.highLevel.map(item => `- ${item}`).join('\n')}

### Frontend Tests
${doc.testScenarios.frontendTests.map(item => `- ${item}`).join('\n')}

### Backend Tests
${doc.testScenarios.backendTests.map(item => `- ${item}`).join('\n')}

### E2E Tests
${doc.testScenarios.e2eTests.map(item => `- ${item}`).join('\n')}

## API Endpoints
${doc.endpoints.map(ep => `- **${ep.method}** \`${ep.path}\` - ${ep.description}`).join('\n')}

## Infrastructure

### Monitoring
${doc.infrastructure.monitoring.map(item => `- ${item}`).join('\n')}

### Alerts
${doc.infrastructure.alerts.map(item => `- ${item}`).join('\n')}

### Performance
${doc.infrastructure.performance.map(item => `- ${item}`).join('\n')}

---
*Generated by Jira-Confluence Spec-Kit*
`;
  }
}