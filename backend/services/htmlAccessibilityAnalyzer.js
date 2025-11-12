const { JSDOM } = require('jsdom');

/**
 * Analyzes HTML for accessibility compliance and provides accessibility scores
 */
class HTMLAccessibilityAnalyzer {
  async analyze(html) {
    try {
      // Create a DOM from the HTML
      const dom = new JSDOM(html);
      const window = dom.window;
      const document = window.document;

      // Run accessibility checks
      const results = await this.runAccessibilityChecks(document, window);
      
      // Calculate accessibility score
      const score = this.calculateAccessibilityScore(results);
      
      // Get WCAG compliance details
      const wcagCompliance = this.checkWCAGCompliance(document, results);
      
      // Generate recommendations
      const recommendations = this.generateRecommendations(document, results);

      return {
        score: Math.round(score),
        wcagCompliance,
        issues: results.issues,
        summary: results.summary,
        recommendations,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error analyzing HTML:', error);
      throw error;
    }
  }

  async runAccessibilityChecks(document, window) {
    const issues = [];
    let totalChecks = 0;
    let passedChecks = 0;

    // Check for alt text on images
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      totalChecks++;
      if (!img.hasAttribute('alt')) {
        issues.push({
          type: 'error',
          element: 'img',
          message: 'Image missing alt text',
          wcag: 'WCAG 2.1 Level A',
          impact: 'high',
          elementInfo: img.outerHTML.substring(0, 100)
        });
      } else if (img.getAttribute('alt') === '') {
        issues.push({
          type: 'warning',
          element: 'img',
          message: 'Image has empty alt text (use empty alt only for decorative images)',
          wcag: 'WCAG 2.1 Level A',
          impact: 'medium',
          elementInfo: img.outerHTML.substring(0, 100)
        });
      } else {
        passedChecks++;
      }
    });

    // Check for form labels
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
      totalChecks++;
      const id = input.getAttribute('id');
      const name = input.getAttribute('name');
      const type = input.getAttribute('type');
      
      if (type === 'hidden') {
        passedChecks++;
        return;
      }

      const hasLabel = id && document.querySelector(`label[for="${id}"]`);
      const hasAriaLabel = input.hasAttribute('aria-label');
      const hasAriaLabelledBy = input.hasAttribute('aria-labelledby');
      const hasPlaceholder = input.hasAttribute('placeholder');
      
      if (!hasLabel && !hasAriaLabel && !hasAriaLabelledBy) {
        issues.push({
          type: 'error',
          element: input.tagName.toLowerCase(),
          message: `Form input missing label (id: ${id || name || 'none'})`,
          wcag: 'WCAG 2.1 Level A',
          impact: 'high',
          elementInfo: input.outerHTML.substring(0, 100)
        });
      } else {
        passedChecks++;
      }
    });

    // Check for heading hierarchy
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    let previousLevel = 0;
    headings.forEach(heading => {
      totalChecks++;
      const level = parseInt(heading.tagName.charAt(1));
      if (previousLevel > 0 && level > previousLevel + 1) {
        issues.push({
          type: 'warning',
          element: heading.tagName.toLowerCase(),
          message: `Heading hierarchy skipped (h${previousLevel} to h${level})`,
          wcag: 'WCAG 2.1 Level AA',
          impact: 'medium',
          elementInfo: heading.outerHTML.substring(0, 100)
        });
      } else {
        passedChecks++;
      }
      previousLevel = level;
    });

    // Check for ARIA attributes
    const interactiveElements = document.querySelectorAll('button, a, [role="button"], [role="link"]');
    interactiveElements.forEach(element => {
      totalChecks++;
      const hasAriaLabel = element.hasAttribute('aria-label');
      const hasAriaLabelledBy = element.hasAttribute('aria-labelledby');
      const hasTextContent = element.textContent.trim().length > 0;
      const hasTitle = element.hasAttribute('title');
      
      if (!hasTextContent && !hasAriaLabel && !hasAriaLabelledBy && !hasTitle) {
        issues.push({
          type: 'error',
          element: element.tagName.toLowerCase(),
          message: 'Interactive element missing accessible name',
          wcag: 'WCAG 2.1 Level A',
          impact: 'high',
          elementInfo: element.outerHTML.substring(0, 100)
        });
      } else {
        passedChecks++;
      }
    });

    // Check for color contrast (basic check)
    const elementsWithColor = document.querySelectorAll('[style*="color"], [style*="background"]');
    elementsWithColor.forEach(element => {
      totalChecks++;
      const style = element.getAttribute('style') || '';
      if (style.includes('color') && !style.includes('background')) {
        issues.push({
          type: 'warning',
          element: element.tagName.toLowerCase(),
          message: 'Color defined without explicit background - may have contrast issues',
          wcag: 'WCAG 2.1 Level AA',
          impact: 'medium',
          elementInfo: element.outerHTML.substring(0, 100)
        });
      } else {
        passedChecks++;
      }
    });

    // Check for lang attribute
    totalChecks++;
    const htmlElement = document.documentElement;
    if (!htmlElement.hasAttribute('lang')) {
      issues.push({
        type: 'error',
        element: 'html',
        message: 'HTML element missing lang attribute',
        wcag: 'WCAG 2.1 Level A',
        impact: 'high',
        elementInfo: htmlElement.outerHTML.substring(0, 100)
      });
    } else {
      passedChecks++;
    }

    // Check for skip links
    totalChecks++;
    const skipLinks = document.querySelectorAll('a[href*="#"], [href="#main"], [href="#content"]');
    if (skipLinks.length === 0) {
      issues.push({
        type: 'warning',
        element: 'navigation',
        message: 'Consider adding skip navigation links for keyboard users',
        wcag: 'WCAG 2.1 Level AA',
        impact: 'medium',
        elementInfo: 'N/A'
      });
    } else {
      passedChecks++;
    }

    // Check for table headers
    const tables = document.querySelectorAll('table');
    tables.forEach(table => {
      totalChecks++;
      const hasHeaders = table.querySelectorAll('th').length > 0;
      if (!hasHeaders) {
        issues.push({
          type: 'error',
          element: 'table',
          message: 'Table missing header cells (th)',
          wcag: 'WCAG 2.1 Level A',
          impact: 'high',
          elementInfo: table.outerHTML.substring(0, 200)
        });
      } else {
        passedChecks++;
      }
    });

    return {
      issues,
      summary: {
        total: totalChecks,
        passed: passedChecks,
        failed: issues.length,
        errors: issues.filter(i => i.type === 'error').length,
        warnings: issues.filter(i => i.type === 'warning').length
      }
    };
  }

  calculateAccessibilityScore(results) {
    const { total, passed } = results.summary;
    if (total === 0) return 100;
    
    const baseScore = (passed / total) * 100;
    
    // Penalize errors more than warnings
    const errors = results.issues.filter(i => i.type === 'error').length;
    const warnings = results.issues.filter(i => i.type === 'warning').length;
    
    const penalty = (errors * 5) + (warnings * 2);
    
    return Math.max(0, Math.min(100, baseScore - penalty));
  }

  checkWCAGCompliance(document, results) {
    const errors = results.issues.filter(i => i.type === 'error');
    const warnings = results.issues.filter(i => i.type === 'warning');
    
    const levelA = {
      compliant: errors.filter(e => e.wcag.includes('Level A')).length === 0,
      issues: errors.filter(e => e.wcag.includes('Level A')).length
    };
    
    const levelAA = {
      compliant: warnings.filter(w => w.wcag.includes('Level AA')).length === 0 && levelA.compliant,
      issues: warnings.filter(w => w.wcag.includes('Level AA')).length
    };
    
    const levelAAA = {
      compliant: levelAA.compliant, // Simplified - would need more checks for AAA
      issues: 0
    };
    
    return {
      levelA,
      levelAA,
      levelAAA,
      overall: levelA.compliant && levelAA.compliant ? 'AA' : levelA.compliant ? 'A' : 'Not Compliant'
    };
  }

  generateRecommendations(document, results) {
    const recommendations = [];
    
    const errors = results.issues.filter(i => i.type === 'error');
    const warnings = results.issues.filter(i => i.type === 'warning');
    
    // Group by issue type
    const imageIssues = errors.filter(i => i.element === 'img');
    if (imageIssues.length > 0) {
      recommendations.push({
        type: 'images',
        priority: 'high',
        message: `Add alt text to ${imageIssues.length} image(s) to describe their content`,
        count: imageIssues.length
      });
    }
    
    const formIssues = errors.filter(i => ['input', 'textarea', 'select'].includes(i.element));
    if (formIssues.length > 0) {
      recommendations.push({
        type: 'forms',
        priority: 'high',
        message: `Add labels to ${formIssues.length} form input(s) using <label> elements or aria-label`,
        count: formIssues.length
      });
    }
    
    if (!document.documentElement.hasAttribute('lang')) {
      recommendations.push({
        type: 'language',
        priority: 'high',
        message: 'Add lang attribute to the <html> element (e.g., <html lang="en">)',
        count: 1
      });
    }
    
    const headingIssues = warnings.filter(i => i.element.startsWith('h'));
    if (headingIssues.length > 0) {
      recommendations.push({
        type: 'headings',
        priority: 'medium',
        message: 'Fix heading hierarchy to follow a logical order (h1 → h2 → h3, etc.)',
        count: headingIssues.length
      });
    }
    
    if (recommendations.length === 0) {
      recommendations.push({
        type: 'general',
        priority: 'info',
        message: 'Great job! Your HTML meets basic accessibility standards. Continue to improve by adding more semantic HTML and ARIA attributes where needed.',
        count: 0
      });
    }
    
    return recommendations;
  }
}

module.exports = new HTMLAccessibilityAnalyzer();

