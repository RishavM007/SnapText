# SnapText

Ephemeral cross-device text sharing without accounts, permanent chat history, or signing into personal services on another computer.

**~300 users** · **500/500 transfer tests passed** · **100-way concurrency** · **100% payload accuracy**

## How it works

1. Paste up to 10,000 characters on the sending device.
2. SnapText creates a six-digit access code.
3. Enter the code on the receiving device.
4. Copy the text once; unopened shares expire after five minutes.

## Features

- Six-digit cross-device sharing codes
- Five-minute Redis expiry
- One-time retrieval flow
- Cryptographically secure code generation
- Collision-safe Redis `SET NX` reservations
- Pending, received, and expired delivery states
- Responsive animated ASCII interface
- Vercel Analytics and Speed Insights

## Performance

| Test | Result | Latency |
| --- | --- | --- |
| Homepage, 1,000 outstanding requests | 3,227 req/s; 32,264 HTTP 200 responses | p50 266 ms, p99 1.08 s |
| Upload API, 500 requests at concurrency 100 | 500/500 successful | p50 715 ms, p95 2.49 s |
| Fetch API, 500 requests at concurrency 100 | 500/500 successful; every payload matched | p50 584 ms, p95 1.63 s |

Results depend on deployment region, Redis region, network path, and test hardware.

## Stack

- Next.js 16 and React 19
- TypeScript and Tailwind CSS 4
- Upstash Redis
- Vercel Analytics and Speed Insights
- Motion, GSAP, Lucide, and Hugeicons

## Project structure

```text
app/
  api/
    upload/             Create an expiring share
    fetch/[code]/       Read an available share
    receive/[code]/     Mark a share as consumed
    status/[code]/      Report delivery status
  about/
  contact/
  privacy-policy/
components/
  CodeSlots.jsx         Animated six-digit receiver input
  GradientASCII.jsx     Animated ASCII background
  SendComponent.tsx     Main send and receive workspace
lib/
  redis.ts              Upstash client
  share.ts              Expiry and payload rules
utils/
  generate-code.ts      Cryptographically secure codes
```

## Local setup

```bash
git clone https://github.com/RishavM007/SnapText.git
cd SnapText
npm install
```

Create `.env.local`:

```env
UPSTASH_REDIS_REST_URL="https://your-database.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-token"
```

Run the app:

```bash
npm run dev
```

Production checks:

```bash
npm run lint
npm run build
```

## Security boundaries

- Shares are bearer-code protected and temporarily stored in Redis.
- Codes use Node.js cryptographic randomness.
- SnapText does not currently provide authentication or end-to-end encryption.
- Do not use it for passwords, API keys, regulated data, or other high-sensitivity secrets.

## Author

Built by [Rishav Mondal](https://github.com/RishavM007).
