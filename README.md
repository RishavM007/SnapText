<div align="center">

# SnapText

### Ephemeral cross-device text sharing

Move text between phones, personal laptops, and shared computers without signing in to personal email, WhatsApp, or cloud storage.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_SnapText-111111?style=for-the-badge)](https://www.send-anywhere-text.com/)
[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Upstash Redis](https://img.shields.io/badge/Upstash_Redis-00E9A3?style=for-the-badge&logo=redis&logoColor=white)](https://upstash.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

**~300 users** &nbsp;•&nbsp; **500/500 transfer tests passed** &nbsp;•&nbsp; **100-way concurrency** &nbsp;•&nbsp; **100% payload accuracy**

</div>

## Why SnapText exists

Moving a small piece of text between devices often means signing into a personal account on a computer that may not be yours. SnapText replaces that workflow with a short-lived six-digit code:

1. Paste text on the sending device.
2. Receive a six-digit code.
3. Enter the code on another device.
4. Copy the text once; the share becomes unavailable.

No account or permanent message history is required. Unopened shares expire automatically after five minutes.

## Highlights

- **Cross-device sharing:** transfer up to 10,000 characters with a six-digit code.
- **One-time retrieval:** copied content moves into a consumed state.
- **Automatic expiry:** Redis removes unopened shares after five minutes.
- **Collision-safe codes:** cryptographically secure randomness plus Redis `SET NX` reservations.
- **Delivery feedback:** senders can see pending, received, and expired states.
- **Animated interface:** responsive ASCII visuals and animated code slots.
- **Production telemetry:** Vercel Analytics and Speed Insights are integrated.

## How sharing works

```mermaid
flowchart LR
    A[Sender] -->|POST text| B[Upload API]
    B -->|SET NX + 300 s TTL| C[(Upstash Redis)]
    B -->|Six-digit code| A
    D[Receiver] -->|Enter code| E[Fetch API]
    E --> C
    C -->|Ephemeral payload| E
    D -->|Copy once| F[Receive API]
    F -->|Mark received| C
    A -->|Poll state| G[Status API]
    G --> C
```

## Share lifecycle

```mermaid
sequenceDiagram
    participant S as Sender
    participant API as SnapText API
    participant R as Upstash Redis
    participant D as Receiving device

    S->>API: Upload text
    API->>R: Reserve code and store payload with 300 s TTL
    API-->>S: Return six-digit code
    D->>API: Open code
    API->>R: Read temporary payload
    R-->>API: Return payload
    API-->>D: Display text
    D->>API: Copy and mark received
    API->>R: Replace payload with short delivery state
    S->>API: Poll status
    API-->>S: Received or expired
```

The code is a bearer secret: anyone who knows it before expiry can retrieve the share. SnapText is intended for convenient short-lived transfers, not passwords, API keys, regulated data, or other high-sensitivity secrets.

## Performance testing

The latest recorded load test produced these results:

| Test | Result | Latency |
| --- | --- | --- |
| Homepage: 1,000 outstanding requests | **3,227 req/s**, 32,264 HTTP 200 responses, no HTTP failures | p50 266 ms, p99 1.08 s |
| Homepage: 5,000 outstanding requests | Saturated near **2,083 completed req/s**; client recorded 10,000 errors, including 2,000 timeouts | p50 736 ms, p99 7.21 s |
| Upload API: 500 requests at concurrency 100 | **500/500 successful**, 94 writes/s | p50 715 ms, p95 2.49 s |
| Fetch API: 500 requests at concurrency 100 | **500/500 successful**, 127 reads/s; every payload matched | p50 584 ms, p95 1.63 s |

The 5,000-outstanding-request run identifies the tested saturation boundary; it is not presented as normal operating throughput. Results depend on the test client, deployment region, network path, Vercel runtime, and Upstash region.

## Technology

| Layer | Tools |
| --- | --- |
| Application | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Motion and visuals | Motion, GSAP, Lucide, Hugeicons |
| Ephemeral storage | Upstash Redis |
| Analytics | Vercel Analytics, Speed Insights |
| Deployment | Vercel |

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
  SiteHeader.tsx        Responsive navigation
  SiteFooter.tsx        Shared footer
lib/
  redis.ts              Lazy Upstash client
  share.ts              Expiry and payload rules
utils/
  generate-code.ts      Cryptographically secure codes
```

## Run locally

### 1. Clone and install

```bash
git clone https://github.com/RishavM007/SnapText.git
cd SnapText
npm install
```

### 2. Configure environment variables

Create `.env.local` and add an Upstash Redis database:

```env
UPSTASH_REDIS_REST_URL="https://your-database.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-token"
```

### 3. Start the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production checks

```bash
npm run lint
npm run build
```

For deployment, configure the same environment variables in Vercel and keep Redis close to the application region to reduce API latency.

## Privacy and security boundaries

- Shares are stored temporarily in Redis and expire automatically.
- Retrieval codes use Node.js cryptographic randomness.
- Redis `NX` writes prevent an active code from being overwritten.
- A successful receive action marks the share as consumed and retains only a short delivery-status window.
- Transport security depends on HTTPS in the deployment environment.
- SnapText does not currently provide end-to-end encryption or authentication.

## Roadmap

- Publish reproducible load-test scripts and machine/region details.
- Add rate limiting and abuse protection around public share endpoints.
- Add optional end-to-end encryption performed entirely in the browser.

## Author

Built by [Rishav Mondal](https://github.com/RishavM007).
