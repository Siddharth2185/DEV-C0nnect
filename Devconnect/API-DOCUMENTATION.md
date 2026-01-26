# DevConnect API Documentation

Complete API reference for all Cloud Functions endpoints.

## Base URL

**Production:**
```
https://YOUR-REGION-YOUR-PROJECT-ID.cloudfunctions.net
```

**Local Emulator:**
```
http://localhost:5001/YOUR-PROJECT-ID/us-central1
```

## Authentication

All endpoints require Firebase Authentication. Include the user's ID token in the Authorization header:

```
Authorization: Bearer <ID_TOKEN>
```

### Getting an ID Token

```javascript
const user = auth.currentUser;
const token = await user.getIdToken();
```

## Error Responses

All endpoints return errors in this format:

```json
{
  "error": "Error message description"
}
```

### Common HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (missing/invalid parameters) |
| 401 | Unauthorized (invalid/missing token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## Endpoints

### 1. Create Project Request

Create a new project help request with automatic AI categorization.

**Endpoint:** `POST /createProjectRequest`

**Authorization:** Required (Beginner role only)

**Request Body:**

```json
{
  "title": "Need help building a React dashboard",
  "description": "I'm building a data visualization dashboard using React and D3.js. Need guidance on component architecture and state management.",
  "tags": ["React", "D3.js", "JavaScript"]
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Project title (max 200 chars recommended) |
| `description` | string | Yes | Detailed project description |
| `tags` | array | Yes | Array of technology tags |

**Success Response (201):**

```json
{
  "success": true,
  "requestId": "abc123xyz",
  "aiCategories": [
    "Frontend Development",
    "Data Visualization",
    "Web Development"
  ],
  "message": "Project request created successfully"
}
```

**Error Responses:**

```json
// 403 - Not a beginner
{
  "error": "Only beginners can create project requests"
}

// 400 - Missing fields
{
  "error": "Missing required fields: title, description, tags"
}
```

**Example Usage:**

```javascript
async function createRequest(title, description, tags) {
  const token = await auth.currentUser.getIdToken();
  
  const response = await fetch(
    'https://YOUR-REGION-PROJECT.cloudfunctions.net/createProjectRequest',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, description, tags })
    }
  );
  
  return await response.json();
}
```

**cURL Example:**

```bash
curl -X POST \
  https://YOUR-REGION-PROJECT.cloudfunctions.net/createProjectRequest \
  -H 'Authorization: Bearer YOUR_ID_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "Need help with Node.js API",
    "description": "Building a REST API with Express and MongoDB",
    "tags": ["Node.js", "Express", "MongoDB"]
  }'
```

---

### 2. Match Mentor to Request

Mentor accepts and matches with an open project request.

**Endpoint:** `POST /matchMentorToRequest`

**Authorization:** Required (Mentor role only)

**Request Body:**

```json
{
  "requestId": "abc123xyz"
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `requestId` | string | Yes | ID of the project request to match with |

**Success Response (200):**

```json
{
  "success": true,
  "message": "Successfully matched with project request",
  "requestId": "abc123xyz"
}
```

**Error Responses:**

```json
// 403 - Not a mentor
{
  "error": "Only mentors can match with project requests"
}

// 404 - Request not found
{
  "error": "Project request not found"
}

// 400 - Request already matched
{
  "error": "Project request is not available for matching"
}
```

**Example Usage:**

```javascript
async function matchWithRequest(requestId) {
  const token = await auth.currentUser.getIdToken();
  
  const response = await fetch(
    'https://YOUR-REGION-PROJECT.cloudfunctions.net/matchMentorToRequest',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ requestId })
    }
  );
  
  return await response.json();
}
```

---

### 3. Send Message

Send a message to a matched user.

**Endpoint:** `POST /sendMessage`

**Authorization:** Required (Both roles)

**Request Body:**

```json
{
  "receiverId": "user456",
  "content": "Hi! Thanks for accepting my request. When can we start?",
  "requestId": "abc123xyz"
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `receiverId` | string | Yes | UID of the message recipient |
| `content` | string | Yes | Message text content |
| `requestId` | string | Yes | ID of the matched project request |

**Success Response (201):**

```json
{
  "success": true,
  "messageId": "msg789",
  "message": "Message sent successfully"
}
```

**Error Responses:**

```json
// 403 - Not matched
{
  "error": "You can only message users you are matched with"
}

// 404 - Request not found
{
  "error": "Project request not found"
}

// 400 - Missing fields
{
  "error": "Missing required fields: receiverId, content, requestId"
}
```

**Example Usage:**

```javascript
async function sendMessage(receiverId, content, requestId) {
  const token = await auth.currentUser.getIdToken();
  
  const response = await fetch(
    'https://YOUR-REGION-PROJECT.cloudfunctions.net/sendMessage',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ receiverId, content, requestId })
    }
  );
  
  return await response.json();
}
```

---

### 4. Get User Profile

Retrieve a user's profile information.

**Endpoint:** `GET /getUserProfile`

**Authorization:** Required (Both roles)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userId` | string | Yes | UID of the user to retrieve |

**Success Response (200):**

```json
{
  "success": true,
  "user": {
    "uid": "user123",
    "email": "mentor@example.com",
    "role": "mentor",
    "displayName": "Jane Doe",
    "skills": ["Python", "Machine Learning", "TensorFlow"],
    "bio": "Senior ML Engineer with 5 years of experience",
    "photoURL": "https://example.com/photo.jpg",
    "createdAt": "2026-01-22T10:00:00Z",
    "updatedAt": "2026-01-22T10:00:00Z"
  }
}
```

**Error Responses:**

```json
// 404 - User not found
{
  "error": "User not found"
}

// 400 - Missing parameter
{
  "error": "Missing required parameter: userId"
}
```

**Example Usage:**

```javascript
async function getUserProfile(userId) {
  const token = await auth.currentUser.getIdToken();
  
  const response = await fetch(
    `https://YOUR-REGION-PROJECT.cloudfunctions.net/getUserProfile?userId=${userId}`,
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  return await response.json();
}
```

---

### 5. Update User Profile

Update the authenticated user's profile.

**Endpoint:** `POST /updateUserProfile`

**Authorization:** Required (Both roles)

**Request Body:**

```json
{
  "displayName": "John Smith",
  "skills": ["React", "Node.js", "TypeScript"],
  "bio": "Full-stack developer passionate about mentoring",
  "photoURL": "https://example.com/new-photo.jpg"
}
```

**Parameters:**

All fields are optional. Only include fields you want to update.

| Field | Type | Description |
|-------|------|-------------|
| `displayName` | string | User's display name |
| `skills` | array | Array of skill tags |
| `bio` | string | User biography |
| `photoURL` | string | Profile picture URL |

**Success Response (200):**

```json
{
  "success": true,
  "message": "Profile updated successfully"
}
```

**Example Usage:**

```javascript
async function updateProfile(updates) {
  const token = await auth.currentUser.getIdToken();
  
  const response = await fetch(
    'https://YOUR-REGION-PROJECT.cloudfunctions.net/updateUserProfile',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updates)
    }
  );
  
  return await response.json();
}
```

---

### 6. Get Open Requests

Retrieve a list of open project requests.

**Endpoint:** `GET /getOpenRequests`

**Authorization:** Required (Both roles)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tag` | string | No | Filter by technology tag |
| `limit` | number | No | Maximum number of results (default: 20) |

**Success Response (200):**

```json
{
  "success": true,
  "requests": [
    {
      "id": "req123",
      "title": "Need help with React hooks",
      "description": "Learning React hooks and need guidance...",
      "tags": ["React", "JavaScript"],
      "aiCategories": ["Frontend Development", "Web Development"],
      "status": "open",
      "createdBy": "user789",
      "matchedMentorId": null,
      "createdAt": "2026-01-22T11:00:00Z",
      "updatedAt": "2026-01-22T11:00:00Z"
    }
  ],
  "count": 1
}
```

**Example Usage:**

```javascript
// Get all open requests
async function getOpenRequests(tag = null, limit = 20) {
  const token = await auth.currentUser.getIdToken();
  
  let url = `https://YOUR-REGION-PROJECT.cloudfunctions.net/getOpenRequests?limit=${limit}`;
  if (tag) {
    url += `&tag=${encodeURIComponent(tag)}`;
  }
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  return await response.json();
}

// Get React-related requests
const reactRequests = await getOpenRequests('React');
```

---

### 7. Get Messages

Retrieve messages in a conversation thread.

**Endpoint:** `GET /getMessages`

**Authorization:** Required (Both roles)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `threadId` | string | Yes | Thread ID (format: `userId1_userId2`) |

**Success Response (200):**

```json
{
  "success": true,
  "messages": [
    {
      "id": "msg1",
      "threadId": "user123_user456",
      "senderId": "user123",
      "receiverId": "user456",
      "participants": ["user123", "user456"],
      "content": "Hi! Thanks for accepting my request.",
      "timestamp": "2026-01-22T12:00:00Z",
      "read": false
    },
    {
      "id": "msg2",
      "threadId": "user123_user456",
      "senderId": "user456",
      "receiverId": "user123",
      "participants": ["user123", "user456"],
      "content": "Happy to help! Let's get started.",
      "timestamp": "2026-01-22T12:05:00Z",
      "read": true
    }
  ],
  "count": 2
}
```

**Error Responses:**

```json
// 403 - Not authorized
{
  "error": "You are not authorized to view this conversation"
}

// 400 - Missing parameter
{
  "error": "Missing required parameter: threadId"
}
```

**Example Usage:**

```javascript
async function getMessages(userId1, userId2) {
  const token = await auth.currentUser.getIdToken();
  
  // Create thread ID (sorted order)
  const threadId = [userId1, userId2].sort().join('_');
  
  const response = await fetch(
    `https://YOUR-REGION-PROJECT.cloudfunctions.net/getMessages?threadId=${threadId}`,
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  return await response.json();
}
```

---

## Rate Limits

Firebase Cloud Functions have the following default limits:

- **Invocations**: 10,000,000 per month (free tier)
- **Compute time**: 400,000 GB-seconds per month (free tier)
- **Outbound networking**: 5 GB per month (free tier)

For production use, upgrade to the Blaze plan for higher limits.

## Best Practices

1. **Cache ID Tokens**: Tokens are valid for 1 hour. Cache and reuse them.
2. **Handle Errors**: Always implement proper error handling.
3. **Use Real-time Listeners**: For messages and requests, use Firestore listeners instead of polling.
4. **Validate Input**: Validate data on the client before sending to reduce errors.
5. **Optimize Queries**: Use indexes and limit result sets appropriately.

## Testing with Postman

### 1. Get ID Token

First, authenticate a user and get their ID token:

```javascript
// In your web app console
const token = await firebase.auth().currentUser.getIdToken();
console.log(token);
```

### 2. Create Request in Postman

- Method: `POST`
- URL: `https://YOUR-REGION-PROJECT.cloudfunctions.net/createProjectRequest`
- Headers:
  - `Authorization`: `Bearer YOUR_ID_TOKEN`
  - `Content-Type`: `application/json`
- Body (raw JSON):
  ```json
  {
    "title": "Test Request",
    "description": "Testing the API",
    "tags": ["JavaScript"]
  }
  ```

---

## Support

For issues or questions:
- Firebase Documentation: https://firebase.google.com/docs
- Gemini API Documentation: https://ai.google.dev/docs
- Stack Overflow: Tag with `firebase` and `google-cloud-functions`
