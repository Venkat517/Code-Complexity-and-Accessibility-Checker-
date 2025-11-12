import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CodeAnalysisComponent } from './components/code-analysis/code-analysis.component';
import { HTMLAnalysisComponent } from './components/html-analysis/html-analysis.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, CodeAnalysisComponent, HTMLAnalysisComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  activeTab: 'code' | 'html' = 'code';

  setActiveTab(tab: 'code' | 'html') {
    this.activeTab = tab;
  }
}
