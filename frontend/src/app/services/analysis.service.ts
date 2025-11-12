import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CodeAnalysisResult {
  scores: {
    overall: number;
    scalability: number;
    performance: number;
    maintainability: number;
    readability: number;
  };
  metrics: {
    cyclomaticComplexity?: number;
    linesOfCode: number;
    maintainabilityIndex?: number;
    halsteadVolume?: number;
    functionCount?: number;
    averageCyclomaticComplexity?: number;
    estimatedComplexity?: number;
  };
  recommendations: Array<{
    type: string;
    severity: string;
    message: string;
  }>;
  language: string;
  timestamp: string;
  note?: string;
}

export interface CodeRecommendationResult {
  recommendedCode: string;
  explanation: string;
  improvements: string[];
  generatedBy: string;
  timestamp: string;
  note?: string;
}

export interface HTMLAnalysisResult {
  score: number;
  wcagCompliance: {
    levelA: {
      compliant: boolean;
      issues: number;
    };
    levelAA: {
      compliant: boolean;
      issues: number;
    };
    levelAAA: {
      compliant: boolean;
      issues: number;
    };
    overall: string;
  };
  issues: Array<{
    type: string;
    element: string;
    message: string;
    wcag: string;
    impact: string;
    elementInfo: string;
  }>;
  summary: {
    total: number;
    passed: number;
    failed: number;
    errors: number;
    warnings: number;
  };
  recommendations: Array<{
    type: string;
    priority: string;
    message: string;
    count: number;
  }>;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class AnalysisService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  analyzeCode(code: string, language: string = 'javascript'): Observable<CodeAnalysisResult> {
    return this.http.post<CodeAnalysisResult>(`${this.apiUrl}/analyze/code`, {
      code,
      language
    });
  }

  analyzeHTML(html: string): Observable<HTMLAnalysisResult> {
    return this.http.post<HTMLAnalysisResult>(`${this.apiUrl}/analyze/html`, {
      html
    });
  }

  getCodeRecommendations(code: string, language: string, analysis: CodeAnalysisResult): Observable<CodeRecommendationResult> {
    return this.http.post<CodeRecommendationResult>(`${this.apiUrl}/recommend/code`, {
      code,
      language,
      analysis
    });
  }
}

