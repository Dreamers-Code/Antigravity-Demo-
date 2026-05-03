# Security Policy

## Supported Versions
Currently, the `main` branch is supported for security updates.

## Reporting a Vulnerability
If you discover a security vulnerability within this project, please open an issue in the repository.

## Security Practices Implemented
We take security seriously. This application implements the following protections:

1. **Input Sanitization**: All user inputs (especially Chatbot messages) are strictly sanitized using `bleach` on the backend before being processed. This prevents Cross-Site Scripting (XSS).
2. **Rate Limiting**: The Gemini API endpoint is protected by `Flask-Limiter` (10 requests per minute) to prevent abuse, bot spam, and denial-of-service.
3. **Secret Management**: API keys are never hardcoded. In development, they are loaded via `.env`. In production, they are dynamically retrieved from Google Cloud Secret Manager.
4. **Server-Side Validation**: All data is validated on the backend regardless of frontend constraints.
5. **Secure Cookies**: HTTP cookies use `Secure` and `HttpOnly` flags in production.
6. **No-Store Headers**: Sensitive API endpoints enforce `Cache-Control: no-store` to prevent caching of dynamic AI responses.
