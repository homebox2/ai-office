#!/usr/bin/env node
import React from 'react';
import { render } from 'ink';
import { App } from './app.jsx';
import { loadConfig } from './lib/loadConfig.js';

try {
  const config = loadConfig();
  render(<App config={config} />);
} catch (err) {
  console.error(`\n❌ ${err.message}\n`);
  process.exit(1);
}
