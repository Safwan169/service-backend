# Profile Module

A comprehensive NestJS module for managing user profiles, addresses, professional information, documents, skills, availability, and pricing for a service provider platform.

## Overview

The Profile Module provides a complete solution for managing user profiles with different roles (customer, provider, admin) and their associated data. It includes submodules for addresses, professional profiles, document management, skills, availability, and pricing.

## Module Structure

```
src/modules/profile/
├── profile.module.ts              # Main module
├── profile.controller.ts          # /me endpoints
├── profile.service.ts             # Profile service
├── dto/
│   └── update-profile.dto.ts      # Profile update DTO
├── addresses/
│   ├── addresses.module.ts
│   ├── addresses.controller.ts    # /me/addresses
│   ├── addresses.service.ts
│   └── dto/
│       ├── create-address.dto.ts
│       └── update-address.dto.ts
├── professional/
│   ├── professional.module.ts
│   ├── professional.controller.ts # /me/pro
│   ├── professional.service.ts
│   └── dto/
│       └── upsert-professional.dto.ts
├── documents/
│   ├── documents.module.ts
│   ├── documents.controller.ts    # /me/pro/documents & /admin/documents
│   ├── documents.service.ts
│   └── dto/
│       ├── upload-document.dto.ts
│       └── review-document.dto.ts
├── skills/
│   ├── skills.module.ts
│   ├── skills.controller.ts       # /me/pro/skills
│   ├── skills.service.ts
│   └── dto/
│       └── upsert-skills.dto.ts
├── availability/
│   ├── availability.module.ts
│   ├── availability.controller.ts # /me/pro/availability
│   ├── availability.service.ts
│   └── dto/
│       └── set-availability.dto.ts
└── pricing/
    ├── pricing.module.ts
    ├── pricing.controller.ts      # /me/pro/pricing
    ├── pricing.service.ts
    └── dto/
        ├── upsert-pricing.dto.ts
        └── bulk-upsert-pricing.dto.ts
```

## Features

### 1. User Profile Management (`/me`)

- **GET /me** - Get current user profile
- **PUT /me** - Update user profile (fullName, gender, dob, avatarUrl)

### 2. Address Management (`/me/addresses`)

- **GET /me/addresses** - List all addresses
- **POST /me/addresses** - Create new address
- **PUT /me/addresses/:id** - Update address
- **DELETE /me/addresses/:id** - Delete address (with booking validation)

**Business Rules:**

- Coordinates are rounded to 6 decimal places
- Only one default address per user
- Cannot delete addresses with active future bookings

### 3. Professional Profile (`/me/pro`)

- **GET /me/pro** - Get professional profile with skills, availability, pricing
- **PUT /me/pro** - Create/update professional profile

**Business Rules:**

- Users cannot set status to 'suspended'
- Professional profile is created automatically if missing

### 4. Document Management (`/me/pro/documents`)

- **GET /me/pro/documents** - List my documents
- **POST /me/pro/documents** - Upload document metadata
- **DELETE /me/pro/documents/:id** - Delete document (only if not verified)

### 5. Admin Document Review (`/admin/documents`)

- **GET /admin/documents** - List documents for review (with filters)
- **POST /admin/documents/:id/review** - Verify or reject document

**Business Rules:**

- Reason required when rejecting documents
- Creates notification for user on review decision

### 6. Skills Management (`/me/pro/skills`)

- **GET /me/pro/skills** - List professional skills
- **PUT /me/pro/skills** - Bulk upsert skills

**Business Rules:**

- Composite key: professionalId + serviceId
- Users cannot set isVerified flag
- Validates service existence

### 7. Availability Management (`/me/pro/availability`)

- **GET /me/pro/availability** - Get availability slots
- **PUT /me/pro/availability** - Set availability (replace all or add)

**Business Rules:**

- Validates time ranges (start < end)
- Day of week: 0=Sunday, 6=Saturday
- Supports recurring and date-specific slots

### 8. Pricing Management (`/me/pro/pricing`)

- **GET /me/pro/pricing** - Get pricing information
- **PUT /me/pro/pricing** - Bulk upsert pricing

**Business Rules:**

- Unique constraint: professionalId + serviceId + pricingType
- Prices formatted to 2 decimal places
- No negative prices allowed

## Authentication & Authorization

- All endpoints require JWT authentication
- Admin endpoints require `@Roles('admin')` guard
- Provider endpoints allow any authenticated user (role can be changed later)
- Ownership validation for user-specific resources

## Data Validation

All DTOs include comprehensive validation using `class-validator`:

- Required fields validation
- Type validation (string, number, enum, date)
- Length constraints
- Custom business rule validation

## Error Handling

- **400 Bad Request** - Invalid input data
- **401 Unauthorized** - Missing or invalid JWT
- **403 Forbidden** - Insufficient permissions
- **404 Not Found** - Resource not found
- **409 Conflict** - Business rule violation

## Database Transactions

Critical operations use Prisma transactions for data consistency:

- Address default management
- Skills bulk operations
- Pricing bulk operations
- Document review with notification creation

## API Documentation

All endpoints are documented with Swagger/OpenAPI:

- Request/response schemas
- Example payloads
- Error responses
- Authentication requirements

## Postman Collection

Complete Postman collection available at `postman/ProfileCollection.json`:

- All endpoints with example requests
- Environment variables for base URL and JWT token
- Organized by feature folders
- Sample request bodies

## Usage Examples

**Note:** All API endpoints are prefixed with `/api/v1` (e.g., `/api/v1/me/addresses`)

### Update User Profile

```typescript
PUT /api/v1/me
{
  "fullName": "John Doe",
  "gender": "male",
  "dob": "1990-01-01",
  "avatarUrl": "https://example.com/avatar.jpg"
}
```

### Create Address

```typescript
POST /api/v1/me/addresses
{
  "label": "Home",
  "addressLine1": "123 Main Street",
  "area": "Dhanmondi",
  "city": "Dhaka",
  "district": "Dhaka",
  "postalCode": "1205",
  "lat": 23.750000,
  "lng": 90.400000,
  "isDefault": true
}
```

### Set Professional Skills

```typescript
PUT /api/v1/me/pro/skills
{
  "addOrUpdate": [
    {
      "serviceId": "service-uuid-123",
      "experienceLevel": "senior"
    }
  ],
  "remove": ["service-uuid-456"]
}
```

### Set Availability

```typescript
PUT /api/v1/me/pro/availability
{
  "slots": [
    {
      "dayOfWeek": 1,
      "startTime": "09:00:00",
      "endTime": "17:00:00",
      "isRecurring": true
    }
  ],
  "replaceAll": true
}
```

### Admin Review Document

```typescript
POST /api/v1/admin/documents/document-id/review
{
  "status": "verified"
  // OR
  "status": "rejected",
  "reason": "Document image is unclear"
}
```

## Testing

The module is designed to be easily testable with:

- Dependency injection for all services
- Clear separation of concerns
- Mockable Prisma service
- Comprehensive error handling

## Future Enhancements

- File upload integration for documents
- Real-time notifications
- Advanced availability patterns
- Pricing history tracking
- Bulk operations optimization
