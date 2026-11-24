#!/usr/bin/env tsx
/**
 * BIO-INEXA Pre-Deployment Environment Audit CLI (`npm run verify:env`)
 *
 * Inspects process.env for all required production variables, secret lengths,
 * scrypt hash formatting, HTTPS origins, and storage/integration configuration
 * without ever printing secret values.
 */

import { auditProductionEnvironment } from '../src/config/productionEnvAudit.js';

const report = auditProductionEnvironment(process.env);
const strictMode = process.argv.includes('--strict');

console.log('\nBIO-INEXA Production Environment Audit');
console.log('======================================');

for (const item of report.items) {
  const badge =
    item.severity === 'pass'
      ? '[PASS]'
      : item.severity === 'warn'
        ? '[WARN]'
        : '[FAIL]';
  console.log(`${badge} (${item.category}) ${item.key}: ${item.message}`);
}

console.log('--------------------------------------');
console.log(
  `Summary: ${report.summary.pass} passed, ${report.summary.warn} warnings, ${report.summary.fail} failures`
);
console.log(
  `Production Readiness: ${report.readyForProduction ? 'READY (all required env vars valid)' : 'NOT READY (required production env vars missing/invalid)'}\n`
);

if (strictMode && !report.readyForProduction) {
  process.exit(1);
}
