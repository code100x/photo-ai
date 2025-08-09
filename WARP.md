# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Commands

### Development
```bash
# Install dependencies
bun install

# Start both frontend and backend in development mode
bun run dev

# Start frontend only (Next.js on port 3000)
bun run start:web

# Start backend only (Express server on port 8080)
bun run start:backend

# Generate Prisma client after schema changes
bun run generate:db

# Poll Fal AI for model training status updates
bun run poll:fal
```

### Building & Deployment
```bash
# Build all apps and packages
bun run build

# Build using turbo
turbo build

# Lint all packages
bun run lint
turbo lint

# Format code
bun run format
```

### Database Operations
```bash
# Navigate to database package and generate client
cd ./packages/db && npx prisma generate && cd ../..

# Run Prisma migrations (from packages/db directory)
npx prisma migrate dev

# View database in Prisma Studio
npx prisma studio
```

### Docker Operations
```bash
# Build frontend Docker image
docker build -f docker/Dockerfile.frontend -t photoai-frontend .

# Build backend Docker image  
docker build -f docker/Dockerfile.backend -t photoai-backend .

# Run with docker-compose
docker-compose up
```

### Testing Single Features
```bash
# Test model training functionality
node test_training.js

# Test comprehensive image updates
node comprehensive_image_update.js

# Test Fal AI polling
node fal-ai-poller.js
```

### Webhook Development
```bash
# Setup ngrok for webhook testing
ngrok http 8080
# Then update WEBHOOK_BASE_URL in apps/backend/.env with the https URL
```

## Architecture

### High-Level Structure
This is a **Turborepo monorepo** for an AI image generation platform called **100xPhoto**. It enables users to generate AI images, train custom models, and manage photo packs.

### Core Applications
- **`apps/web`**: Next.js 14 frontend with App Router, TypeScript, Tailwind CSS, and Shadcn/UI
- **`apps/backend`**: Express.js backend API with TypeScript and Bun runtime

### Shared Packages
- **`packages/db`**: Prisma database client and schema (PostgreSQL)
- **`packages/common`**: Shared TypeScript types and Zod validation schemas
- **`packages/ui`**: Shared React component library
- **`packages/typescript-config`**: Shared TypeScript configurations
- **`packages/eslint-config`**: Shared ESLint configurations

### Key Data Models
The system manages several key entities:

**User Management**: Users are managed via Clerk authentication with PostgreSQL storage
- `User`: Core user data with Clerk integration
- `UserCredit`: Credit system for AI operations
- `Subscription`: User subscription management

**AI Model Training**: Custom model training workflow
- `Model`: User-trained AI models with metadata and training status
- `OutputImages`: Generated images from trained models
- Supports training status tracking (Pending → Generated → Failed)

**Content Generation**: Photo packs and image generation
- `Packs`/`PhotoPack`: Pre-defined photo styles and prompts
- `PhotoPackGeneration`: User-generated images from photo packs
- `UserProject`: User's creative projects and results

**Infrastructure**: 
- Uses **Fal AI** for model training and image generation
- **Cloudflare R2** for file storage via AWS S3 SDK
- **Stripe** and **Razorpay** for payment processing

### Authentication & Authorization
- **Clerk** handles user authentication
- Custom middleware (`authMiddleware`) validates requests
- JWT tokens for API authentication

### External Integrations
- **Fal AI**: Primary AI service for model training and image generation
- **Cloudflare R2**: Object storage for uploaded images and trained models
- **Stripe/Razorpay**: Payment processing
- **Webhooks**: Async status updates for long-running AI operations

### Database Schema Highlights
- PostgreSQL with Prisma ORM
- Enum types for model training status, image generation status
- Indexed fields for performance (userId, falAiRequestId, etc.)
- Supports both structured prompts and free-form generation

### API Architecture
The backend follows RESTful patterns with modular route organization:
- `routes/payment.routes.js`: Payment processing
- `routes/webhook.routes.js`: Webhook handlers for external services
- `routes/photopacks.routes.js`: Photo pack management
- `routes/video.routes.js`: Video generation features
- Credit-based system (1 credit per image, 20 credits per model training)

### Frontend Architecture
- **Next.js 14** with App Router
- **TypeScript** throughout
- **Tailwind CSS** + **Shadcn/UI** for styling
- **Fabric.js** for image editing/canvas operations
- **Framer Motion** for animations
- **React Hook Form** + **Zod** for form validation
- **Clerk** components for authentication

### Development Notes
- Uses **Bun** as package manager and runtime for backend
- **Turbo** for monorepo task orchestration
- **Prettier** for code formatting
- Environment variables required for Clerk, database, S3, and AI services
- Supports both development tunneling (ngrok) and production deployments
