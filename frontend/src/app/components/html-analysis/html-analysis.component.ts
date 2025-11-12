import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnalysisService, HTMLAnalysisResult } from '../../services/analysis.service';

@Component({
  selector: 'app-html-analysis',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './html-analysis.component.html',
  styleUrl: './html-analysis.component.css'
})
export class HTMLAnalysisComponent {
  html: string = '';
  isLoading: boolean = false;
  result: HTMLAnalysisResult | null = null;
  error: string | null = null;

  constructor(private analysisService: AnalysisService) { }

  analyze() {
    if (!this.html.trim()) {
      this.error = 'Please enter HTML code to analyze';
      return;
    }

    this.isLoading = true;
    this.error = null;
    this.result = null;

    this.analysisService.analyzeHTML(this.html).subscribe({
      next: (result) => {
        this.result = result;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to analyze HTML. Please try again.';
        this.isLoading = false;
      }
    });
  }

  getScoreColor(score: number): string {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  }

  getIssueTypeColor(type: string): string {
    return type === 'error' ? '#ef4444' : '#f59e0b';
  }

  getPriorityColor(priority: string): string {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#eab308';
      default: return '#3b82f6';
    }
  }
}

