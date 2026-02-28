# Playwright JavaScript Project

## Overview
This is a Playwright test automation project using JavaScript with modern testing practices and a standard folder structure.

## Key Practices
- Use Page Object Model (POM) pattern for test organization
- Implement common fixtures for test setup and teardown
- Maintain utility functions for reusable test operations
- Follow consistent naming conventions for test files

## Testing Standards
- Tests located in `tests/` directory
- Fixtures in `tests/fixtures/` for shared test data and setup
- Utilities in `tests/utils/` for helper functions
- Configuration managed via `playwright.config.js`

## Getting Started
1. Install dependencies: `npm install`
2. Run tests: `npm test`
3. Run tests in headed mode: `npm run test:headed`
4. Generate test report: `npm run test:report`
