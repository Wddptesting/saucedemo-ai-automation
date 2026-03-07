import * as fs from 'fs';
import * as path from 'path';

interface TestResult {
  title: string;
  status: string;
  error?: {
    message: string;
  };
  attachments?: Array<{
    name: string;
    path: string;
    contentType: string;
  }>;
}

interface SuiteResult {
  title: string;
  suites: SuiteResult[];
  tests: TestResult[];
}

interface JsonReport {
  suites: SuiteResult[];
}

interface FailureData {
  testName: string;
  errorMessage: string;
  screenshotPath: string | null;
}

function findScreenshotAttachment(attachments: Array<{ name: string; path: string; contentType: string }>): string | null {
  if (!attachments) return null;
  
  const screenshot = attachments.find(attachment => 
    attachment.name.includes('screenshot') && 
    (attachment.contentType === 'image/png' || attachment.contentType === 'image/jpeg')
  );
  
  return screenshot ? screenshot.path : null;
}

function processFailedTests(report: JsonReport): void {
  console.log('\n🔍 AI Report: Failed Tests Analysis\n');
  console.log('=' .repeat(80));
  
  let failedTestsCount = 0;
  
  function processSuite(suite: SuiteResult, indent = 0): void {
    const indentStr = '  '.repeat(indent);
    
    // Process tests in current suite
    for (const test of suite.tests) {
      if (test.status === 'failed') {
        failedTestsCount++;
        
        console.log(`\n${indentStr}❌ FAILED: ${test.title}`);
        console.log(`${indentStr}   Status: ${test.status}`);
        
        if (test.error && test.error.message) {
          console.log(`${indentStr}   Error: ${test.error.message}`);
        }
        
        const screenshotPath = findScreenshotAttachment(test.attachments || []);
        if (screenshotPath) {
          console.log(`${indentStr}   Screenshot: ${screenshotPath}`);
        } else {
          console.log(`${indentStr}   Screenshot: Not available`);
        }
        
        console.log(`${indentStr}${'─'.repeat(60)}`);
      }
    }
    
    // Process nested suites
    for (const nestedSuite of suite.suites) {
      processSuite(nestedSuite, indent + 1);
    }
  }
  
  // Process all suites
  for (const suite of report.suites) {
    processSuite(suite);
  }
  
  console.log(`\n📊 Summary: ${failedTestsCount} failed test(s) found\n`);
  
  if (failedTestsCount === 0) {
    console.log('🎉 All tests passed! No failures to report.\n');
  }
}

function loadJsonReport(): JsonReport | null {
  const reportDir = path.join(process.cwd(), 'playwright-report');
  const reportPath = path.join(reportDir, 'results.json');
  
  // Check if playwright-report directory exists
  if (!fs.existsSync(reportDir)) {
    console.error('❌ Error: playwright-report directory not found.');
    console.error('💡 Make sure to run tests first with: npm test');
    console.error('   This will create the playwright-report directory with results.');
    return null;
  }
  
  // Check if results.json file exists
  if (!fs.existsSync(reportPath)) {
    console.error('❌ Error: JSON report file not found at:', reportPath);
    console.error('💡 Make sure to run tests first with: npm test');
    console.error('   The results.json file should be generated after test execution.');
    return null;
  }
  
  try {
    const reportContent = fs.readFileSync(reportPath, 'utf8');
    return JSON.parse(reportContent) as JsonReport;
  } catch (error) {
    console.error('❌ Error reading JSON report:', error);
    console.error('💡 The JSON file might be corrupted or empty.');
    return null;
  }
}

function determineSeverity(testName: string): string {
  if (testName.toLowerCase().includes('happy-path')) {
    return 'Kritická';
  }
  return 'Stredná';
}

function formatErrorMessage(errorMessage: string): string {
  // Clean up and format the error message
  return errorMessage
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function generateReproductionSteps(testName: string): string[] {
  const steps: string[] = [];
  
  // Generate steps based on test name patterns
  if (testName.toLowerCase().includes('login')) {
    steps.push('1. Prejsť na prihlasovaciu stránku');
    steps.push('2. Zadať prihlasovacie údaje');
    steps.push('3. Kliknúť na tlačidlo prihlásiť');
  } else if (testName.toLowerCase().includes('cart')) {
    steps.push('1. Prejsť na stránku s produktmi');
    steps.push('2. Pridať produkt do košíka');
    steps.push('3. Prejsť na stránku košíka');
  } else if (testName.toLowerCase().includes('checkout')) {
    steps.push('1. Prejsť na stránku košíka');
    steps.push('2. Kliknúť na pokladňu');
    steps.push('3. Vyplniť informácie o zákazníkovi');
    steps.push('4. Dokončiť objednávku');
  } else if (testName.toLowerCase().includes('security')) {
    steps.push('1. Prejsť na prihlasovaciu stránku');
    steps.push('2. Zadať neplatné prihlasovacie údaje');
    steps.push('3. Skontrolovať chybovú hlášku');
  } else {
    // Generic steps
    steps.push('1. Prejsť na relevantnú stránku');
    steps.push('2. Vykonajte potrebné akcie');
    steps.push('3. Skontrolovať výsledok');
  }
  
  return steps;
}

function generateMarkdown(failureData: FailureData[]): string {
  const date = new Date().toLocaleDateString('sk-SK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  let markdown = `# 🛡️ AI Bug Report - ${date}\n\n`;

  if (failureData.length === 0) {
    markdown += '🎉 **Žiadne chyby na hlásenie! Všetky testy prebehli úspešne.**\n\n';
    return markdown;
  }

  failureData.forEach((failure, index) => {
    const severity = determineSeverity(failure.testName);
    const formattedError = formatErrorMessage(failure.errorMessage);
    const steps = generateReproductionSteps(failure.testName);

    markdown += `## ❌ Problém ${index + 1}: ${failure.testName}\n\n`;
    markdown += `**Závažnosť:** ${severity}\n\n`;
    markdown += `### Popis chyby\n`;
    markdown += `${formattedError}\n\n`;
    
    markdown += `### Kroky na reprodukciu\n`;
    steps.forEach(step => {
      markdown += `- ${step}\n`;
    });
    markdown += `\n`;

    if (failure.screenshotPath) {
      markdown += `### Screenshot\n`;
      markdown += `![Screenshot](${failure.screenshotPath})\n\n`;
    }

    markdown += `### 💡 AI Odporúčanie\n`;
    markdown += `> **Poznámka:** Toto odporúčanie vyžaduje manuálnu analýzu.\n`;
    markdown += `> \n`;
    markdown += `> **Možné príčiny:**\n`;
    markdown += `> - Neplatné prihlasovacie údaje alebo uzamknutý účet\n`;
    markdown += `> - Chybné vyplnenie formulára\n`;
    markdown += `> - Problémy s načítaním stránky alebo elementov\n`;
    markdown += `> - Sieťové alebo serverové chyby\n`;
    markdown += `> \n`;
    markdown += `> **Odporúčané kroky na riešenie:**\n`;
    markdown += `> 1. Skontrolujte prihlasovacie údaje\n`;
    markdown += `> 2. Overte stav účtu (či nie je uzamknutý)\n`;
    markdown += `> 3. Skontrolujte sieťové pripojenie\n`;
    markdown += `> 4. Overte, či sú všetky potrebné elementy na stránke\n`;
    markdown += `> 5. Skontrolujte konzolu prehliadača pre JavaScript chyby\n`;
    markdown += `> 6. V prípade potreby kontaktujte vývojársky tím\n\n`;
    
    markdown += `---\n\n`;
  });

  markdown += `### 📊 Štatistika\n`;
  markdown += `- **Celkový počet chýb:** ${failureData.length}\n`;
  markdown += `- **Kritické chyby:** ${failureData.filter(f => determineSeverity(f.testName) === 'Kritická').length}\n`;
  markdown += `- **Stredne závažné chyby:** ${failureData.filter(f => determineSeverity(f.testName) === 'Stredná').length}\n\n`;
  
  markdown += `### 🤖 Generované AI nástrojom\n`;
  markdown += `*Tento report bol automaticky vygenerovaný na základe výsledkov testovania.*\n`;

  return markdown;
}

function extractFailureData(report: JsonReport): FailureData[] {
  const failures: FailureData[] = [];

  function processSuite(suite: SuiteResult): void {
    // Process tests in current suite
    for (const test of suite.tests) {
      if (test.status === 'failed') {
        failures.push({
          testName: test.title,
          errorMessage: test.error?.message || 'No error message available',
          screenshotPath: findScreenshotAttachment(test.attachments || [])
        });
      }
    }
    
    // Process nested suites
    for (const nestedSuite of suite.suites) {
      processSuite(nestedSuite);
    }
  }
  
  // Process all suites
  for (const suite of report.suites) {
    processSuite(suite);
  }
  
  return failures;
}

function saveMarkdownReport(markdown: string): void {
  const reportPath = path.join(process.cwd(), 'AI_REPORT_LATEST.md');
  
  try {
    fs.writeFileSync(reportPath, markdown, 'utf8');
    console.log(`📄 Markdown report saved to: ${reportPath}`);
    console.log('✅ AI Bug Report bol úspešne vygenerovaný: AI_REPORT_LATEST.md');
  } catch (error) {
    console.error('❌ Error saving markdown report:', error);
  }
}

function main(): void {
  console.log('🤖 AI Test Report Generator');
  console.log('Starting analysis of Playwright test results...\n');
  
  const report = loadJsonReport();
  
  if (report) {
    // Extract failure data for markdown generation
    const failureData = extractFailureData(report);
    
    // Generate and save markdown report
    const markdownReport = generateMarkdown(failureData);
    saveMarkdownReport(markdownReport);
    
    // Also display console output
    processFailedTests(report);
  } else {
    console.log('❌ Failed to load report. Please check the error messages above.');
  }
}

// Run the script
if (require.main === module) {
  main();
}

export { processFailedTests, loadJsonReport, JsonReport };