# Online Survey Platform (OSP) - Backend API

A RESTful API server for creating surveys, collecting responses, and generating AI-powered insights.

## Overview

This is the backend service for the Online Survey Platform, built as part of the TALIC Web Development Assignment at The University of Hong Kong.

### Features

- **Survey Management**: Create, read, update, and delete surveys with various question types
- **Response Collection**: Public endpoints for participants to submit survey responses
- **Answer Validation**: Automatic validation against question specifications
- **AI Insights**: LLM-powered analysis of survey responses using Alibaba Qwen

### Question Types Supported

| Type | Description | Specifications |
|------|-------------|----------------|
| TEXTBOX | Free-form text input | `maxLength` (optional) |
| MULTIPLE_CHOICE | Single selection from choices | `choices[]` (required, min 2) |
| LIKERT | Numeric scale rating | `min`, `max`, `minLabel`, `maxLabel` |

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js 5.x
- **Database**: MongoDB with Mongoose ODM
- **LLM Provider**: Alibaba Qwen (DashScope API)
- **Validation**: Zod
- **Testing**: Jest + Supertest

## Getting Started

### Prerequisites

- Node.js >= 20.x
- MongoDB (local or cloud instance)
- Alibaba Cloud DashScope API key (for AI insights)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/OSP_backend.git
cd OSP_backend

# Install dependencies
npm install

# Copy environment file and configure
cp .env.example .env
# Edit .env with your configuration
```

### Configuration

Create a `.env` file with the following variables:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/osp_backend
ADMIN_API_KEY=your-secure-admin-key
DASHSCOPE_API_KEY=your-qwen-api-key
```

### Running the Server

```bash
# Development mode (with hot reload)
npm run dev

# Production build
npm run build
npm start
```

The server will start at `http://localhost:3000`

### Running Tests

```bash
# Run all tests with coverage
npm test

# Watch mode
npm run test:watch
```

**Test Coverage**: 70.88% (24 test cases, all passing)
- Statements: 70.88%
- Branches: 53.68%
- Functions: 55.35%
- Lines: 68.8%

## API Documentation

### Authentication

Admin endpoints require an API key header:
```
X-API-Key: your-admin-api-key
```

### Endpoints

#### Health Check
```
GET /api/health
```

#### Surveys (Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/surveys | Create a new survey |
| GET | /api/surveys | List all surveys |
| GET | /api/surveys/:id | Get survey by ID |
| PUT | /api/surveys/:id | Update survey |
| DELETE | /api/surveys/:id | Delete survey |

#### Surveys (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/surveys/token/:token | Get survey by public token |
| POST | /api/surveys/token/:token/responses | Submit response |

#### Responses & Insights (Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/surveys/:id/responses | Get all responses |
| POST | /api/surveys/:id/insights | Generate AI insights |
| GET | /api/surveys/:id/insights | Get existing insights |

## Example Requests

### Create a Survey

```bash
curl -X POST http://localhost:3000/api/surveys \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-admin-api-key" \
  -d '{
    "title": "Course Feedback Survey",
    "questions": [
      {
        "text": "How would you rate the course?",
        "type": "LIKERT",
        "specifications": {
          "min": 1,
          "max": 5,
          "minLabel": "Poor",
          "maxLabel": "Excellent"
        }
      },
      {
        "text": "Which topic was most helpful?",
        "type": "MULTIPLE_CHOICE",
        "specifications": {
          "choices": ["Introduction", "Core Concepts", "Advanced Topics"]
        }
      },
      {
        "text": "Any additional comments?",
        "type": "TEXTBOX",
        "specifications": {
          "maxLength": 500
        }
      }
    ]
  }'
```

### Get Survey by Token (Public)

```bash
curl http://localhost:3000/api/surveys/token/Ab12X
```

### Submit Response (Public)

```bash
curl -X POST http://localhost:3000/api/surveys/token/Ab12X/responses \
  -H "Content-Type: application/json" \
  -d '{
    "answers": [
      { "questionIndex": 0, "value": 4 },
      { "questionIndex": 1, "value": "Core Concepts" },
      { "questionIndex": 2, "value": "Great course!" }
    ]
  }'
```

### Generate AI Insights

```bash
curl -X POST http://localhost:3000/api/surveys/{surveyId}/insights \
  -H "X-API-Key: your-admin-api-key"
```

## AI Integration

### Provider Choice

We use **Alibaba Qwen** (通义千问) via the DashScope API for the following reasons:

1. **Regional Availability**: Excellent availability in the Asia-Pacific region
2. **Cost-Effective**: Competitive pricing with generous free tier
3. **OpenAI-Compatible API**: Uses the standard chat completions format
4. **Quality**: Strong performance on analytical tasks

### How It Works

1. Admin triggers insight generation for a survey
2. System aggregates all responses and builds a summary
3. Summary is sent to Qwen with a carefully crafted prompt
4. Qwen returns a 200-250 word analysis with actionable insights
5. Insights are cached in the database for future retrieval

### Prompt Design

The AI prompt instructs Qwen to:
- Identify key patterns and trends
- Highlight notable findings (positive and areas for improvement)
- Provide specific, actionable recommendations
- Keep the analysis concise but comprehensive

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                         │
│  (Admin Dashboard / Participant Interface / API Clients)     │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/REST
┌────────────────────────▼────────────────────────────────────┐
│                     Express.js Server                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Middleware Layer                                     │   │
│  │  • CORS, Helmet (Security)                           │   │
│  │  • Body Parser (JSON)                                │   │
│  │  • Admin Auth (API Key)                              │   │
│  │  • Request Validation (Zod)                          │   │
│  │  • Error Handler                                     │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Routes Layer                                         │   │
│  │  • /api/health                                       │   │
│  │  • /api/surveys (Admin)                              │   │
│  │  • /api/surveys/token/:token (Public)                │   │
│  │  • /api/surveys/:id/responses (Admin)                │   │
│  │  • /api/surveys/:id/insights (Admin)                 │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Controllers Layer                                    │   │
│  │  • surveyController                                   │   │
│  │  • responseController                                 │   │
│  │  • insightController                                  │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Services Layer (Business Logic)                     │   │
│  │  • surveyService                                      │   │
│  │  • responseService (with validation)                 │   │
│  │  • aiService (LLM integration)                       │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Models Layer (Mongoose ODM)                         │   │
│  │  • Survey (title, token, questions[])                │   │
│  │  • Response (surveyId, answers[])                    │   │
│  │  • Insight (surveyId, content)                       │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┴────────────────┐
        │                                  │
┌───────▼────────┐              ┌─────────▼──────────┐
│   MongoDB      │              │  Qwen API          │
│   Database     │              │  (DashScope)       │
│                │              │                    │
│ • surveys      │              │ • Chat Completions │
│ • responses    │              │ • qwen-plus model  │
│ • insights     │              │                    │
└────────────────┘              └────────────────────┘
```

### Data Flow

**1. Survey Creation (Admin)**
```
Admin → POST /api/surveys → Validation → Generate Token → Save to DB → Return Survey
```

**2. Response Submission (Participant)**
```
Participant → GET /api/surveys/token/:token → Fetch Survey
           → POST /api/surveys/token/:token/responses → Validate Answers → Save Response
```

**3. AI Insights Generation (Admin)**
```
Admin → POST /api/surveys/:id/insights → Aggregate Responses → Build Summary
      → Call Qwen API → Parse Insights → Cache in DB → Return Insights
```

### Project Structure

```
src/
├── config/          # Environment and database configuration
├── controllers/     # Request handlers
├── middleware/      # Auth, validation, error handling
├── models/          # Mongoose schemas
├── routes/          # API route definitions
├── services/        # Business logic
├── types/           # TypeScript interfaces
└── app.ts           # Application entry point
```

### Design Decisions

1. **Service Layer Pattern**: Business logic separated from controllers for testability
2. **Zod Validation**: Type-safe request validation with detailed error messages
3. **Token-Based Survey Access**: 5-character alphanumeric tokens for public sharing
4. **Cached Insights**: AI insights stored in database to avoid redundant API calls

## Scalability Considerations

### Current Implementation
- **Stateless API**: No session storage, easy to horizontally scale
- **Database Indexing**: Optimized queries with indexes on token, surveyId, createdAt
- **Caching Strategy**: AI insights cached in database to reduce API costs
- **Connection Pooling**: Mongoose handles MongoDB connection pooling

### Future Scalability Improvements
1. **Redis Caching**: Add Redis for frequently accessed surveys and responses
2. **Rate Limiting**: Implement per-IP rate limiting for public endpoints
3. **Database Sharding**: Partition data by survey ID for large-scale deployments
4. **Message Queue**: Use RabbitMQ/Bull for async AI insight generation
5. **CDN Integration**: Serve static assets and API responses via CDN
6. **Load Balancing**: Deploy multiple instances behind Nginx/AWS ALB
7. **Microservices**: Split AI service into separate microservice
8. **Read Replicas**: Use MongoDB read replicas for analytics queries

## Limitations

1. **No Real-Time Updates**: Polling required for new responses
2. **Single Response Per Submission**: No batch submission support
3. **English-Only AI Insights**: Prompt designed for English analysis
4. **No Survey Versioning**: Editing a survey may affect response interpretation

## If I Had More Time

- [ ] Add WebSocket support for real-time response notifications
- [ ] Implement response export (CSV, Excel)
- [ ] Add survey templates and cloning
- [ ] Implement rate limiting for public endpoints
- [ ] Add response analytics dashboard API
- [ ] Support multiple languages for AI insights
- [ ] Add survey scheduling (open/close dates)
- [ ] Implement anonymous vs identified responses

## AI Tools Usage

During development, AI assistance was used for:

1. **Boilerplate Generation**: Initial project structure and configuration
2. **Code Review**: Validation logic and error handling
3. **Documentation**: README structure and API examples

All AI-generated code was reviewed and tested to ensure correctness.

## License

ISC

## Author

Developed for TALIC Web Development Assignment - Michael
