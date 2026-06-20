# chat-api

A simple chat API with JWT authentication.

## Setup

1. Copy `.env.example` to `.env` and update values as needed.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   Or for development:
   ```bash
   npm run dev
   ```

## Environment Variables

- `PORT` — server port (default `3000`)
- `JWT_SECRET` — required secret for signing JWT tokens

> The `.env` file is ignored by Git, so keep your secret values local and out of source control.
