# Contributing to IMKON

Thank you for helping make digital services more accessible for people with disabilities. IMKON welcomes contributions from developers, translators, designers, accessibility specialists, people with lived experience of disability, and other community members.

## Ways to contribute

- Report accessibility barriers, usability problems, and reproducible bugs.
- Improve Uzbek (Latin and Cyrillic), Russian, and English translations.
- Improve keyboard and assistive-technology navigation, semantic markup, captions, contrast, and understandable language.
- Add or improve automated tests, documentation, security, and application reliability.
- Discuss new features in an issue before undertaking substantial changes.

## Development setup

Requirements: Node.js 20 or later, pnpm 9 or later, and Git. Fork the repository, clone your fork, then run:

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Set up local development credentials according to the README and environment template. Use a dedicated development database or approved test environment, not production user data.

Create a focused branch from `main`. Before opening a pull request, run the relevant checks:

```bash
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

Report any checks you could not run or failures you encountered. See the [README](./README.md) and [technical architecture](./IMKON_TECHNICAL_ARCHITECTURE.md) for more context.

## Issues and pull requests

Use [GitHub Issues](https://github.com/tnaimov2002/imkon/issues) for non-sensitive bug reports, accessibility feedback, and feature proposals. Include the affected module, reproducible steps, expected and actual behavior, and relevant device, browser, or assistive technology. Redact personal information.

Open a pull request against `main` with a concise description of the change, related issue, test results, accessibility considerations, and screenshots when appropriate. Keep changes focused and preserve existing functionality. Maintainers will review contributions based on relevance, quality, safety, and available capacity.

## Accessibility, privacy, and safety

- WCAG 2.2 AAA is the project's design target, not a claim of independent certification.
- Test affected interfaces with keyboard navigation and, where possible, screen readers and other assistive technologies. Automated scans alone cannot establish accessibility conformance.
- Respect the dignity and autonomy of people with disabilities. Seek consent before involving people in research or using their feedback or images.
- Never commit secrets, real patient records, disability documentation, or other personal data. Use synthetic test data.
- Do not expose service-role credentials in client-side code. Preserve authorization and Row-Level Security policies when changing data access.
- Do not present AI-generated health information as a diagnosis or a substitute for professional medical advice.
- Report sensitive security vulnerabilities privately through the repository's private vulnerability reporting feature if available, or contact the maintainer privately. Do not disclose exploitable details in public issues.

## Community conduct and licensing

Be respectful, inclusive, and constructive. Harassment, discrimination, and disclosure of private information are not acceptable.

By submitting a contribution, you agree that your contribution can be distributed under the [MIT License](./LICENSE), and you confirm that you have the necessary rights to contribute it. Preserve required third-party copyright and license notices.

Thank you for contributing to a more inclusive digital ecosystem.
