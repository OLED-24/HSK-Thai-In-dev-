/**
 * CLI validator for HSK vocabulary JSON files.
 * Usage: node src/core/validate-cli.js [path/to/file.json]
 */

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { validateVocabularyDataset } from './content.js';

const targetArg = process.argv[2] || 'data/hsk1.json';
const fullPath = resolve(process.cwd(), targetArg);

const rawText = await readFile(fullPath, 'utf8');
const parsed = JSON.parse(rawText);
const report = validateVocabularyDataset(parsed);

if (!report.valid) {
  console.error(`Validation FAILED for ${targetArg} (${report.errors.length} errors):`);
  for (const err of report.errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Validation PASSED for ${targetArg}: ${report.count} words | examples: ${report.exampleCount} | reviewed: human=${report.reviewedCounts.human}, ai=${report.reviewedCounts.ai}, unreviewed=${report.reviewedCounts.unreviewed} | confidence: ${report.confidenceLevel}.`
);
