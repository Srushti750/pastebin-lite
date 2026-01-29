# Pastebin Lite

A minimal Pastebin-like application that allows users to create text pastes and share a link to view them.
Pastes can optionally expire based on time-to-live (TTL) or maximum view count.

## Tech Stack
- Next.js (App Router)
- TypeScript
- Upstash Redis (persistence)
- Deployed on Vercel

## Features
- Create a paste with optional TTL and view limit
- Fetch a paste via API
- View a paste via a shareable HTML page
- Automatic expiry based on constraints
- Deterministic time support for testing

## Running Locally

### 1. Install dependencies

npm install
