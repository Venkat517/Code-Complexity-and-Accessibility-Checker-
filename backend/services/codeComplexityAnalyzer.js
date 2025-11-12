const esprima = require('esprima');

/**
 * Analyzes code complexity and provides scores for scalability, performance, maintainability
 */
class CodeComplexityAnalyzer {
  analyze(code, language = 'javascript') {
    try {
      let metrics = {};
      
      // For JavaScript/TypeScript, try to parse and analyze
      if (language === 'javascript' || language === 'typescript') {
        try {
          const ast = esprima.parseScript(code, { tolerant: true, loc: true });
          metrics = this.calculateMetrics(ast, code);
        } catch (parseError) {
          // If parsing fails, use fallback
          return this.fallbackAnalysis(code, language, parseError);
        }
      } else {
        // For other languages, use fallback analysis
        return this.fallbackAnalysis(code, language, null);
      }
      
      // Calculate scores (0-100 scale)
      const scalabilityScore = this.calculateScalabilityScore(metrics, code);
      const performanceScore = this.calculatePerformanceScore(metrics, code);
      const maintainabilityScore = this.calculateMaintainabilityScore(metrics);
      const readabilityScore = this.calculateReadabilityScore(metrics, code);
      
      // Overall score (weighted average)
      const overallScore = (
        scalabilityScore * 0.3 +
        performanceScore * 0.3 +
        maintainabilityScore * 0.25 +
        readabilityScore * 0.15
      );

      // Generate recommendations
      const recommendations = this.generateRecommendations(metrics, code);

      return {
        scores: {
          overall: Math.round(overallScore),
          scalability: Math.round(scalabilityScore),
          performance: Math.round(performanceScore),
          maintainability: Math.round(maintainabilityScore),
          readability: Math.round(readabilityScore)
        },
        metrics: {
          cyclomaticComplexity: metrics.cyclomaticComplexity || 0,
          linesOfCode: metrics.linesOfCode || 0,
          maintainabilityIndex: metrics.maintainabilityIndex || 0,
          functionCount: metrics.functionCount || 0,
          averageFunctionLength: metrics.averageFunctionLength || 0,
          maxNestingDepth: metrics.maxNestingDepth || 0
        },
        recommendations,
        language,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      // Fallback analysis for non-JavaScript code or parsing errors
      return this.fallbackAnalysis(code, language, error);
    }
  }

  calculateMetrics(ast, code) {
    const metrics = {
      linesOfCode: code.split('\n').length,
      cyclomaticComplexity: 1, // Base complexity
      functionCount: 0,
      maxNestingDepth: 0,
      totalParameters: 0,
      averageFunctionLength: 0
    };

    // Recursive function to traverse AST
    const traverse = (node, depth = 0) => {
      if (!node || typeof node !== 'object') return;

      metrics.maxNestingDepth = Math.max(metrics.maxNestingDepth, depth);

      // Count functions
      if (node.type === 'FunctionDeclaration' || 
          node.type === 'FunctionExpression' || 
          node.type === 'ArrowFunctionExpression') {
        metrics.functionCount++;
        
        if (node.params) {
          metrics.totalParameters += node.params.length;
        }

        // Calculate function length
        if (node.body && node.body.loc) {
          const functionLength = node.body.loc.end.line - node.body.loc.start.line;
          metrics.averageFunctionLength = 
            (metrics.averageFunctionLength * (metrics.functionCount - 1) + functionLength) / metrics.functionCount;
        }
      }

      // Increase complexity for control flow statements
      if (node.type === 'IfStatement' || 
          node.type === 'SwitchStatement' || 
          node.type === 'ForStatement' || 
          node.type === 'ForInStatement' || 
          node.type === 'ForOfStatement' || 
          node.type === 'WhileStatement' || 
          node.type === 'DoWhileStatement' ||
          node.type === 'CatchClause' ||
          (node.type === 'LogicalExpression' && (node.operator === '&&' || node.operator === '||'))) {
        metrics.cyclomaticComplexity++;
      }

      // Traverse children
      for (const key in node) {
        if (key === 'parent' || key === 'leadingComments' || key === 'trailingComments') continue;
        const child = node[key];
        if (Array.isArray(child)) {
          child.forEach(item => traverse(item, depth + 1));
        } else if (child && typeof child === 'object') {
          traverse(child, depth + 1);
        }
      }
    };

    traverse(ast);

    // Calculate maintainability index (simplified formula)
    // MI = 171 - 5.2 * ln(Halstead Volume) - 0.23 * (Cyclomatic Complexity) - 16.2 * ln(Lines of Code)
    const halsteadVolume = this.estimateHalsteadVolume(code);
    const maintainabilityIndex = Math.max(0, Math.min(100, 
      171 - 5.2 * Math.log(Math.max(1, halsteadVolume)) - 0.23 * metrics.cyclomaticComplexity - 16.2 * Math.log(Math.max(1, metrics.linesOfCode))
    ));

    metrics.maintainabilityIndex = maintainabilityIndex;

    return metrics;
  }

  estimateHalsteadVolume(code) {
    // Simple estimation of Halstead volume
    const operators = (code.match(/[+\-*/%=<>!&|^~?:,;.()[\]{}]/g) || []).length;
    const operands = (code.match(/\b[a-zA-Z_$][a-zA-Z0-9_$]*\b/g) || []).length;
    return (operators + operands) * Math.log2(Math.max(1, operators + operands));
  }

  calculateScalabilityScore(metrics, code) {
    let score = 100;
    
    // Penalize high cyclomatic complexity
    const complexity = metrics.cyclomaticComplexity || 0;
    if (complexity > 50) score -= 40;
    else if (complexity > 30) score -= 25;
    else if (complexity > 15) score -= 15;
    else if (complexity > 10) score -= 10;

    // Penalize long functions
    const loc = metrics.linesOfCode || 0;
    if (loc > 500) score -= 30;
    else if (loc > 300) score -= 20;
    else if (loc > 200) score -= 10;

    // Check for common scalability issues
    if (code.includes('for (') && code.split('for (').length > 5) {
      score -= 10; // Too many nested loops
    }
    
    if (code.includes('setTimeout') || code.includes('setInterval')) {
      // Async operations are good for scalability
      score += 5;
    }

    return Math.max(0, Math.min(100, score));
  }

  calculatePerformanceScore(metrics, code) {
    let score = 100;
    
    // Penalize high nesting depth and complexity
    const maxNesting = metrics.maxNestingDepth || 0;
    if (maxNesting > 8) score -= 30;
    else if (maxNesting > 5) score -= 20;
    else if (maxNesting > 3) score -= 10;
    
    const complexity = metrics.cyclomaticComplexity || 0;
    if (complexity > 30) score -= 15;
    else if (complexity > 15) score -= 10;

    // Check for performance anti-patterns
    const codeLower = code.toLowerCase();
    
    if (codeLower.includes('document.getelementbyid') && code.split('getElementById').length > 10) {
      score -= 15; // Too many DOM queries
    }
    
    if (codeLower.includes('innerhtml') && code.split('innerHTML').length > 5) {
      score -= 10; // innerHTML is slower than textContent
    }
    
    if (codeLower.includes('eval(')) {
      score -= 20; // eval is a performance killer
    }
    
    if (codeLower.includes('while(true)') || codeLower.includes('while (true)')) {
      score -= 15; // Infinite loops
    }

    // Reward good practices
    if (codeLower.includes('const ') || codeLower.includes('let ')) {
      score += 5; // Modern variable declarations
    }
    
    if (codeLower.includes('arrow') || code.includes('=>')) {
      score += 5; // Arrow functions
    }

    return Math.max(0, Math.min(100, score));
  }

  calculateMaintainabilityScore(metrics) {
    // Maintainability Index is already normalized to 0-100 in calculateMetrics
    let score = metrics.maintainabilityIndex || 50;
    
    // Adjust based on cyclomatic complexity
    const complexity = metrics.cyclomaticComplexity || 0;
    if (complexity > 20) score -= 20;
    else if (complexity > 10) score -= 10;
    
    // Adjust based on function count (too many or too few can be bad)
    const functionCount = metrics.functionCount || 0;
    if (functionCount === 0 && metrics.linesOfCode > 50) {
      score -= 15; // Large file with no functions
    }
    
    return Math.max(0, Math.min(100, score));
  }

  calculateReadabilityScore(metrics, code) {
    let score = 100;
    
    // Check for comments
    const commentRatio = (code.match(/\/\/|\/\*|\*\//g) || []).length / Math.max(1, metrics.linesOfCode || 1);
    if (commentRatio < 0.05) score -= 15; // Too few comments
    if (commentRatio > 0.3) score -= 10; // Too many comments
    
    // Check line length (approximate)
    const lines = code.split('\n');
    const longLines = lines.filter(line => line.length > 120).length;
    if (longLines > lines.length * 0.2) score -= 15;
    
    // Check for meaningful variable names
    const shortVars = (code.match(/\b[a-z]{1,2}\b/g) || []).length;
    if (shortVars > 20) score -= 10;
    
    // Reward descriptive naming
    if (code.match(/\b(is|has|can|should|will)[A-Z]\w+/g)) {
      score += 5; // Boolean naming conventions
    }

    return Math.max(0, Math.min(100, score));
  }

  generateRecommendations(metrics, code) {
    const recommendations = [];
    
    const complexity = metrics.cyclomaticComplexity || 0;
    if (complexity > 15) {
      recommendations.push({
        type: 'complexity',
        severity: 'high',
        message: `High cyclomatic complexity (${complexity}). Consider breaking down complex functions into smaller, more manageable pieces.`
      });
    }
    
    const loc = metrics.linesOfCode || 0;
    if (loc > 200) {
      recommendations.push({
        type: 'size',
        severity: 'medium',
        message: `Large function/file (${loc} lines). Consider splitting into smaller modules or functions.`
      });
    }
    
    const maxNesting = metrics.maxNestingDepth || 0;
    if (maxNesting > 5) {
      recommendations.push({
        type: 'nesting',
        severity: 'medium',
        message: `Deep nesting detected (${maxNesting} levels). Consider refactoring to reduce nesting depth.`
      });
    }
    
    if (code.includes('eval(')) {
      recommendations.push({
        type: 'security',
        severity: 'high',
        message: 'Avoid using eval() as it poses security risks and performance issues.'
      });
    }
    
    if (code.includes('document.getElementById') && code.split('getElementById').length > 10) {
      recommendations.push({
        type: 'performance',
        severity: 'medium',
        message: 'Consider caching DOM queries to improve performance.'
      });
    }
    
    const commentRatio = (code.match(/\/\/|\/\*|\*\//g) || []).length / Math.max(1, loc);
    if (commentRatio < 0.05 && loc > 50) {
      recommendations.push({
        type: 'documentation',
        severity: 'low',
        message: 'Consider adding more comments to improve code documentation.'
      });
    }
    
    const functionCount = metrics.functionCount || 0;
    if (functionCount === 0 && loc > 100) {
      recommendations.push({
        type: 'structure',
        severity: 'medium',
        message: 'Consider breaking down the code into functions for better organization and reusability.'
      });
    }
    
    if (recommendations.length === 0) {
      recommendations.push({
        type: 'general',
        severity: 'info',
        message: 'Code quality looks good! Keep up the excellent work.'
      });
    }
    
    return recommendations;
  }

  fallbackAnalysis(code, language, error) {
    // Simple heuristic-based analysis for non-JavaScript or unparseable code
    const lines = code.split('\n').length;
    const complexity = this.estimateComplexity(code);
    
    return {
      scores: {
        overall: Math.max(50, 100 - complexity * 2),
        scalability: Math.max(50, 100 - complexity * 2),
        performance: Math.max(50, 100 - complexity * 1.5),
        maintainability: Math.max(50, 100 - Math.min(lines / 10, 30)),
        readability: 70
      },
      metrics: {
        linesOfCode: lines,
        estimatedComplexity: complexity
      },
      recommendations: [{
        type: 'info',
        severity: 'low',
        message: `Analysis completed using heuristic methods. Full analysis requires parseable ${language} code.`
      }],
      language,
      timestamp: new Date().toISOString(),
      note: 'Fallback analysis used'
    };
  }

  estimateComplexity(code) {
    let complexity = 1;
    
    // Count control flow statements
    complexity += (code.match(/\bif\s*\(/g) || []).length;
    complexity += (code.match(/\belse\s+if\s*\(/g) || []).length;
    complexity += (code.match(/\bfor\s*\(/g) || []).length;
    complexity += (code.match(/\bwhile\s*\(/g) || []).length;
    complexity += (code.match(/\bswitch\s*\(/g) || []).length;
    complexity += (code.match(/\bcatch\s*\(/g) || []).length;
    
    return complexity;
  }
}

module.exports = new CodeComplexityAnalyzer();

