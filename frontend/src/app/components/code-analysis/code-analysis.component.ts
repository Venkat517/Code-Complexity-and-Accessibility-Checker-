import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnalysisService, CodeAnalysisResult, CodeRecommendationResult } from '../../services/analysis.service';

@Component({
  selector: 'app-code-analysis',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './code-analysis.component.html',
  styleUrl: './code-analysis.component.css'
})
export class CodeAnalysisComponent {
  code: string = '';
  language: string = 'javascript';
  isLoading: boolean = false;
  isLoadingRecommendations: boolean = false;
  result: CodeAnalysisResult | null = null;
  recommendationResult: CodeRecommendationResult | null = null;
  error: string | null = null;

  languages = [
    'javascript',
    'typescript',
    'python',
    'java',
    'csharp',
    'cpp',
    'go',
    'rust'
  ];

  constructor(private analysisService: AnalysisService) { }

  analyze() {
    if (!this.code.trim()) {
      this.error = 'Please enter some code to analyze';
      return;
    }

    this.isLoading = true;
    this.error = null;
    this.result = null;

    this.analysisService.analyzeCode(this.code, this.language).subscribe({
      next: (result) => {
        this.result = result;
        this.isLoading = false;
        // Automatically fetch recommendations after analysis
        this.fetchRecommendations();
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to analyze code. Please try again.';
        this.isLoading = false;
      }
    });
  }

  fetchRecommendations() {
    if (!this.result || !this.code.trim()) {
      return;
    }

    this.isLoadingRecommendations = true;
    this.recommendationResult = null;

    this.analysisService.getCodeRecommendations(this.code, this.language, this.result).subscribe({
      next: (result) => {
        this.recommendationResult = result;
        this.isLoadingRecommendations = false;
      },
      error: (err) => {
        console.error('Error fetching recommendations:', err);
        this.isLoadingRecommendations = false;
        // Don't show error to user, just log it
      }
    });
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      // You could add a toast notification here
      console.log('Code copied to clipboard');
    }).catch(err => {
      console.error('Failed to copy:', err);
    });
  }

  getScoreColor(score: number): string {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  }

  getSeverityColor(severity: string): string {
    switch (severity) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#eab308';
      default: return '#3b82f6';
    }
  }
}

