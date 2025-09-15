import { JiraIssue, ProcessedStory } from './types.js';

export class StoryProcessor {
  processStory(issue: JiraIssue, jiraUrl: string): ProcessedStory {
    const metadata = this.extractMetadata(issue);
    const requirements = this.extractRequirements(issue);
    const technicalContext = this.extractTechnicalContext(issue);
    const references = this.extractReferences(issue, jiraUrl);

    return {
      metadata,
      requirements,
      technicalContext,
      references,
    };
  }

  private extractMetadata(issue: JiraIssue) {
    return {
      key: issue.key,
      summary: issue.fields.summary,
      description: this.extractPlainText(issue.fields.description) || '',
      status: issue.fields.status.name,
      assignee: issue.fields.assignee?.displayName || null,
      storyType: issue.fields.issuetype.name,
      components: issue.fields.components.map(c => c.name),
      labels: issue.fields.labels,
    };
  }

  private extractRequirements(issue: JiraIssue) {
    const description = this.extractPlainText(issue.fields.description) || '';
    
    // Extract acceptance criteria from description
    const acceptanceCriteria = this.extractAcceptanceCriteria(description);
    
    // Extract business value from description or summary
    const businessValue = this.extractBusinessValue(description, issue.fields.summary);

    return {
      acceptanceCriteria,
      businessValue,
    };
  }

  private extractTechnicalContext(issue: JiraIssue) {
    const description = this.extractPlainText(issue.fields.description) || '';
    const summary = issue.fields.summary;
    
    // Extract keywords from summary and description
    const keywords = this.extractKeywords(summary + ' ' + description);
    
    // Identify relevant components
    const relevantComponents = issue.fields.components.map(c => c.name);
    
    // Suggest approach based on issue type and components
    const suggestedApproach = this.suggestApproach(issue);

    return {
      keywords,
      relevantComponents,
      suggestedApproach,
    };
  }

  private extractReferences(issue: JiraIssue, jiraUrl: string) {
    return {
      jiraUrl: `${jiraUrl}/browse/${issue.key}`,
      relatedStories: [], // Could be enhanced to find linked issues
    };
  }

  private extractAcceptanceCriteria(description: string): string[] {
    const criteria: string[] = [];
    
    // Look for common AC patterns
    const acPatterns = [
      /(?:acceptance criteria|ac):\s*\n(.*?)(?:\n\n|\n(?=[A-Z])|$)/gis,
      /given.*when.*then.*/gi,
      /(?:^|\n)\s*[-*]\s+(.+?)(?=\n|$)/gm,
    ];

    for (const pattern of acPatterns) {
      const matches = description.match(pattern);
      if (matches) {
        criteria.push(...matches.map(match => match.trim()));
      }
    }

    // If no formal AC found, extract bullet points or numbered lists
    if (criteria.length === 0) {
      const bulletPoints = description.match(/(?:^|\n)\s*[-*•]\s+(.+?)(?=\n|$)/gm);
      if (bulletPoints) {
        criteria.push(...bulletPoints.map(point => point.replace(/^\s*[-*•]\s+/, '').trim()));
      }
    }

    return criteria.filter(c => c.length > 0);
  }

  private extractBusinessValue(description: string, summary: string): string {
    // Look for business value keywords
    const valueKeywords = [
      'benefit', 'value', 'improve', 'enhance', 'enable', 'allow',
      'reduce', 'increase', 'optimize', 'streamline', 'efficiency'
    ];

    const combinedText = summary + ' ' + description;
    const sentences = combinedText.split(/[.!?]+/).map(s => s.trim());

    for (const sentence of sentences) {
      if (valueKeywords.some(keyword => sentence.toLowerCase().includes(keyword))) {
        return sentence;
      }
    }

    // Fallback to summary if no specific business value found
    return summary;
  }

  private extractKeywords(text: string): string[] {
    // Remove common stop words and extract meaningful keywords
    const stopWords = new Set([
      'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
      'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'have',
      'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
      'may', 'might', 'must', 'can', 'a', 'an', 'this', 'that', 'these', 'those'
    ]);

    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.has(word));

    // Count word frequency and return top keywords
    const wordCount = new Map<string, number>();
    words.forEach(word => {
      wordCount.set(word, (wordCount.get(word) || 0) + 1);
    });

    return Array.from(wordCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word]) => word);
  }

  private suggestApproach(issue: JiraIssue): string {
    const issueType = issue.fields.issuetype.name.toLowerCase();
    const components = issue.fields.components.map(c => c.name.toLowerCase());
    const labels = issue.fields.labels.map(l => l.toLowerCase());
    
    // Basic approach suggestions based on type and context
    if (issueType.includes('bug')) {
      return 'Focus on identifying root cause, writing tests to reproduce the issue, and implementing a fix with proper error handling.';
    }
    
    if (issueType.includes('story') || issueType.includes('feature')) {
      if (components.some(c => c.includes('api') || c.includes('backend'))) {
        return 'Consider API design first, implement backend logic with proper validation, and ensure comprehensive testing.';
      }
      
      if (components.some(c => c.includes('ui') || c.includes('frontend'))) {
        return 'Start with component design, implement user interface with accessibility in mind, and ensure responsive design.';
      }
      
      return 'Break down into smaller tasks, implement incrementally with testing at each step, and gather feedback early.';
    }
    
    if (issueType.includes('task')) {
      return 'Define clear deliverables, create a step-by-step plan, and document the implementation process.';
    }
    
    return 'Analyze requirements thoroughly, design solution architecture, implement with proper testing and documentation.';
  }

  private extractPlainText(description: any): string {
    if (!description) return '';
    
    if (typeof description === 'string') {
      return description;
    }
    
    // Handle Atlassian Document Format (ADF)
    if (typeof description === 'object' && description.content) {
      return this.extractTextFromADF(description);
    }
    
    // Handle other formats by converting to string
    return String(description);
  }

  private extractTextFromADF(adfNode: any): string {
    if (!adfNode || typeof adfNode !== 'object') {
      return '';
    }

    let text = '';

    if (adfNode.text) {
      text += adfNode.text;
    }

    if (adfNode.content && Array.isArray(adfNode.content)) {
      for (const child of adfNode.content) {
        text += this.extractTextFromADF(child);
      }
    }

    // Add spacing between blocks
    if (adfNode.type === 'paragraph' && text) {
      text += '\n';
    }

    return text;
  }
}