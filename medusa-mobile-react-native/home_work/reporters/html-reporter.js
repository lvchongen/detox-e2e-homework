const fs = require('fs');
const path = require('path');

class HtmlReporter {
  constructor(_globalConfig, options = {}) {
    this.outputFile =
      options.outputFile || path.join('reports', 'e2e', 'report.html');
  }

  onRunComplete(_contexts, results) {
    const outputPath = path.resolve(process.cwd(), this.outputFile);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, this.render(results));
    process.stdout.write(`\nE2E HTML report: ${outputPath}\n`);
  }

  render(results) {
    const suites = results.testResults || [];
    const generatedAt = new Date().toISOString();
    const totalDuration = this.formatDuration(
      suites.reduce((sum, suite) => sum + (suite.perfStats.end - suite.perfStats.start), 0)
    );

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Detox E2E Report</title>
  <style>
    body { margin: 0; background: #f7f8fa; color: #1f2937; font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    main { max-width: 1100px; margin: 0 auto; padding: 32px 20px; }
    h1 { margin: 0 0 4px; font-size: 28px; }
    h2 { margin: 28px 0 12px; font-size: 18px; }
    .muted { color: #6b7280; }
    .summary { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; margin: 24px 0; }
    .metric { background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px; }
    .metric strong { display: block; font-size: 24px; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; background: white; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #e5e7eb; text-align: left; vertical-align: top; }
    th { background: #f3f4f6; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: #4b5563; }
    tr:last-child td { border-bottom: 0; }
    .status { display: inline-block; min-width: 58px; padding: 2px 8px; border-radius: 999px; font-size: 12px; text-align: center; }
    .passed { background: #dcfce7; color: #166534; }
    .failed { background: #fee2e2; color: #991b1b; }
    .pending { background: #fef3c7; color: #92400e; }
    pre { white-space: pre-wrap; margin: 8px 0 0; color: #7f1d1d; font-size: 12px; }
  </style>
</head>
<body>
  <main>
    <h1>Detox E2E Report</h1>
    <div class="muted">Generated at ${this.escape(generatedAt)}</div>
    <section class="summary">
      ${this.metric('Suites', results.numTotalTestSuites)}
      ${this.metric('Tests', results.numTotalTests)}
      ${this.metric('Passed', results.numPassedTests)}
      ${this.metric('Failed', results.numFailedTests)}
      ${this.metric('Duration', totalDuration)}
    </section>
    ${suites.map(suite => this.renderSuite(suite)).join('\n')}
  </main>
</body>
</html>`;
  }

  metric(label, value) {
    return `<div class="metric"><span class="muted">${this.escape(label)}</span><strong>${this.escape(String(value))}</strong></div>`;
  }

  renderSuite(suite) {
    const suiteName = path.relative(process.cwd(), suite.testFilePath);
    const rows = suite.testResults
      .map(test => this.renderTest(test))
      .join('\n');

    return `<section>
      <h2>${this.escape(suiteName)}</h2>
      <table>
        <thead>
          <tr>
            <th>Status</th>
            <th>Test</th>
            <th>Duration</th>
            <th>Failure</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </section>`;
  }

  renderTest(test) {
    const statusClass =
      test.status === 'passed'
        ? 'passed'
        : test.status === 'failed'
          ? 'failed'
          : 'pending';
    const title = [...test.ancestorTitles, test.title].join(' > ');
    const failure = (test.failureMessages || []).join('\n\n');

    return `<tr>
      <td><span class="status ${statusClass}">${this.escape(test.status)}</span></td>
      <td>${this.escape(title)}</td>
      <td>${this.formatDuration(test.duration || 0)}</td>
      <td>${failure ? `<pre>${this.escape(failure)}</pre>` : ''}</td>
    </tr>`;
  }

  formatDuration(ms) {
    if (!ms) {
      return '0s';
    }

    return `${(ms / 1000).toFixed(1)}s`;
  }

  escape(value) {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

module.exports = HtmlReporter;
