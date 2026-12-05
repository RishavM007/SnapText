<div align="center">

# SnapText

### Ephemeral cross-device text sharing with built-in OCR

Move text between phones, personal laptops, and shared computers without signing in to personal email or messaging accounts.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_SnapText-6C63FF?style=for-the-badge)](https://snap-text-xi.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Upstash Redis](https://img.shields.io/badge/Upstash_Redis-00E9A3?style=for-the-badge&logo=redis&logoColor=white)](https://upstash.com/)
[![Tesseract.js](https://img.shields.io/badge/OCR-Tesseract.js-5A45FF?style=for-the-badge)](https://tesseract.projectnaptha.com/)

**~300 users** &nbsp;•&nbsp; **500/500 transfer tests passed** &nbsp;•&nbsp; **100-way concurrency** &nbsp;•&nbsp; **100% payload accuracy**

</div>

## Why SnapText exists

Moving a small piece of text between devices often means logging into WhatsApp, email, or cloud storage on a computer that may not be yours. SnapText replaces that workflow with a short-lived six-digit code:

1. Paste text on the sending device.
2. Receive a six-digit code.
3. Enter the code on another device.
4. Copy the text once; the share becomes unavailable.

No user account or permanent message history is required. Shares expire after five minutes, and OCR can turn a selected region of an image into shareable text without manually retyping it.

## Highlights

- **Cross-device sharing:** transfer up to 10,000 characters using a six-digit code.
- **Burn after reading:** a share can be consumed once and then moves to a received state.
- **Automatic expiry:** Redis removes unopened shares after five minutes.
- **Collision-safe codes:** codes use cryptographically secure randomness and Redis `SET NX` reservations.
- **Delivery feedback:** senders can see whether a share is pending, received, or expired.
- **Image-to-text OCR:** crop an image and extract text with Tesseract.js, including confidence feedback and session-only history.
- **OCR preprocessing:** the server pipeline supports rotation, grayscale normalization, contrast adjustment, and sharpening with Sharp.
- **Optional AI cleanup:** extracted text can be corrected through an optional Anthropic post-processing step while retaining the raw OCR result as a fallback.
- **Responsive interface:** designed for quick use on phones, laptops, and shared desktop systems.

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
    A -->|Poll delivery state| G[Status API]
    G --> C
```

The code is a bearer secret: anyone who knows it before expiry can retrieve the share. SnapText is intended for convenient short-lived transfers, not passwords, API keys, regulated data, or other high-sensitivity secrets.

## OCR workflow

```mermaid
flowchart LR
    A[Upload image] --> B[Select and crop region]
    B --> C[Tesseract.js recognition]
    C --> D[Extracted text + confidence]
    D --> E[Copy or share with SnapText]
    D --> F[Session-only OCR history]
```

OCR runs in the browser for the main workspace. A server route is also available for Sharp-based preprocessing, Tesseract recognition, and optional AI cleanup. Images are limited to 8 MB on the server route.

## Performance testing

The latest recorded load test produced the following results:

| Test | Result | Latency |
| --- | --- | --- |
| Homepage: 1,000 outstanding requests | **3,227 req/s**, 32,264 HTTP 200 responses, no HTTP failures | p50 266 ms, p99 1.08 s |
| Homepage: 5,000 outstanding requests | Saturated near **2,083 completed req/s**; client recorded 10,000 errors, including 2,000 timeouts | p50 736 ms, p99 7.21 s |
| Upload API: 500 requests at concurrency 100 | **500/500 successful**, 94 writes/s | p50 715 ms, p95 2.49 s |
| Fetch API: 500 requests at concurrency 100 | **500/500 successful**, 127 reads/s; every payload matched | p50 584 ms, p95 1.63 s |

The 5,000-outstanding-request run identifies the tested saturation boundary; it is not presented as normal operating throughput. Results depend on the test client, deployment region, Vercel runtime, network path, and Upstash region.

## Technology

| Layer | Tools |
| --- | --- |
| Application | Next.js 16, React 19, TypeScript |
| Styling and motion | Tailwind CSS 4, GSAP, Lucide React |
| Ephemeral storage | Upstash Redis |
| OCR | Tesseract.js, Sharp, React Easy Crop |
| Optional OCR cleanup | Anthropic Messages API |
| Deployment | Vercel |

## Project structure

```text
app/
  api/
    upload/             Create an expiring share
    fetch/[code]/       Read an available share
    receive/[code]/     Mark a share as consumed
    status/[code]/      Report delivery status
    ocr/                Server-side OCR pipeline
  ocr/                  Image-to-text workspace
components/
  ocr/                  Crop, history, and OCR interface
lib/
  redis.ts              Lazy Upstash client
  share.ts              Expiry and payload rules
  ocr.ts                Sharp + Tesseract processing
  ocr-ai.ts             Optional OCR post-processing
utils/
  generate-code.ts      Cryptographically secure codes
```

## Run locally

### 1. Clone and install

```bash
git clone https://github.com/RishavSthyra/SnapText.git
cd SnapText
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and add an Upstash Redis database:

```env
UPSTASH_REDIS_REST_URL="https://your-database.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-token"
```

Anthropic cleanup is optional. Browser-based OCR and the core sharing flow do not require it.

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
- Retrieval codes are generated with Node.js cryptographic randomness.
- Redis `NX` writes prevent an active code from being overwritten.
- A successful receive action marks the share as consumed and retains only a short delivery-status window.
- OCR history is stored in browser session storage and is cleared with the session.
- Transport security depends on HTTPS in the deployment environment.
- SnapText does not currently provide end-to-end encryption or authentication.

## Roadmap

- Publish reproducible load-test scripts and machine/region details.
- Add rate limiting and abuse protection around public share endpoints.
- Add optional end-to-end encryption performed entirely in the browser.
- Expand OCR language packs and structured document extraction.

## Author

Built by [Rishav Mondal](https://github.com/RishavSthyra).
