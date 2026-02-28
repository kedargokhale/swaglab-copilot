# Playwright JavaScript Automation Project

A modern test automation framework built with Playwright and JavaScript, featuring a structured folder hierarchy and industry-standard patterns.

## Project Structure

```
├── .github/
│   └── copilot-instructions.md      # Project guidelines
├── tests/
│   ├── data/
│   │   └── testData.js              # Centralized test data
│   ├── fixtures/
│   │   └── fixtures.js              # Custom test fixtures
│   ├── pages/
│   │   └── BasePage.js              # Base page object class
│   ├── utils/
│   │   └── helpers.js               # Utility helper functions
│   └── sample.spec.js               # Sample test file
├── .gitignore                       # Git ignore rules
├── package.json                     # Project dependencies
├── playwright.config.js             # Playwright configuration
└── README.md                        # This file
```

## Prerequisites

- Node.js (v18 or higher recommended)
- npm (v9 or higher)

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in headed mode (with browser UI visible)
```bash
npm run test:headed
```

### Run tests in debug mode
```bash
npm run test:debug
```

### Run tests with UI mode
```bash
npm run test:ui
```

### Generate HTML report
```bash
npm run test:report
```

### Run with code generation (Codegen)
```bash
npm run codegen
```

## Key Features

- **Page Object Model (POM)**: Organized test structure with reusable page objects
- **Custom Fixtures**: Setup and teardown utilities for common test operations
- **Test Data Management**: Centralized test data for consistency
- **Helper Utilities**: Reusable utility functions for common operations
- **Multi-Browser Support**: Configured to run tests across Chromium, Firefox, and WebKit
- **Mobile Testing**: Preconfigured mobile viewports for responsive testing

## Configuration

The `playwright.config.js` file contains default settings:

- **Test Directory**: `./tests`
- **Reporters**: HTML reporter
- **Retries**: 2 retries on CI, 0 on local
- **Workers**: Parallel execution enabled
- **Browsers**: Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari

To modify timeouts, base URLs, or other settings, update `playwright.config.js`.

## Best Practices

1. Use the POM pattern - Create page objects in `tests/pages/` for each page under test
2. Keep tests focused - One test per action/scenario
3. Use descriptive test names - Clearly indicate what is being tested
4. Organize test data - Store data in `tests/data/testData.js`
5. Reuse utilities - Add common operations to `tests/utils/helpers.js`
6. Leverage fixtures - Define setup/teardown in `tests/fixtures/fixtures.js`

## Sample Test File

Review `tests/sample.spec.js` for an example of test structure and best practices.

## Troubleshooting

- **Tests not running**: Ensure dependencies are installed with `npm install`
- **Browser issues**: Run `npx playwright install` to install browser binaries
- **Port conflicts**: Update `baseURL` in `playwright.config.js` if needed

## Documentation

- [Playwright Official Docs](https://playwright.dev)
- [Playwright API Reference](https://playwright.dev/docs/api/class-playwright)
- [Best Practices](https://playwright.dev/docs/best-practices)

## License

MIT
