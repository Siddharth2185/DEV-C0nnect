# DevConnect Quick Start Guide

Get your DevConnect backend up and running in 15 minutes!

## ⚡ Quick Setup

### Step 1: Install Firebase CLI (2 minutes)

```bash
npm install -g firebase-tools
firebase login
```

### Step 2: Configure Your Project (3 minutes)

1. **Create Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Click "Add project"
   - Name it "DevConnect" (or your preferred name)
   - Disable Google Analytics (optional)
   - Click "Create project"

2. **Update `.firebaserc`**:
   ```json
   {
     "projects": {
       "default": "your-project-id-here"
     }
   }
   ```
   Replace `your-project-id-here` with your actual Firebase project ID.

3. **Get Gemini API Key**:
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Click "Create API Key"
   - Copy the key

### Step 3: Install Dependencies (2 minutes)

```bash
cd functions
npm install
```

### Step 4: Configure Environment (1 minute)

```bash
# Create .env file
cp .env.example .env

# Edit .env and add your Gemini API key
# GEMINI_API_KEY=your_actual_key_here
```

### Step 5: Enable Firebase Services (3 minutes)

In [Firebase Console](https://console.firebase.google.com):

1. **Authentication**:
   - Click "Authentication" → "Get started"
   - Click "Sign-in method" tab
   - Enable "Email/Password"

2. **Firestore Database**:
   - Click "Firestore Database" → "Create database"
   - Select "Start in production mode"
   - Choose a location (e.g., us-central)

3. **Upgrade to Blaze Plan** (for Cloud Functions):
   - Click gear icon → "Usage and billing"
   - Click "Modify plan"
   - Select "Blaze (Pay as you go)"
   - Note: Free tier is generous, you likely won't be charged

### Step 6: Deploy (4 minutes)

```bash
# Deploy Firestore rules and indexes
firebase deploy --only firestore

# Deploy Cloud Functions
firebase deploy --only functions
```

Wait for deployment to complete. You'll see URLs for your functions.

## 🎉 You're Done!

Your backend is now live! Here's what you have:

### Deployed Functions

```
✅ createProjectRequest
✅ matchMentorToRequest
✅ sendMessage
✅ getUserProfile
✅ updateUserProfile
✅ getOpenRequests
✅ getMessages
```

### Function URLs

Your functions are available at:
```
https://YOUR-REGION-YOUR-PROJECT-ID.cloudfunctions.net/FUNCTION_NAME
```

Example:
```
https://us-central1-devconnect-abc123.cloudfunctions.net/createProjectRequest
```

## 🧪 Test Your Backend

### Option 1: Use Firebase Emulators (Local Testing)

```bash
firebase emulators:start
```

Access the Emulator UI at: `http://localhost:4000`

### Option 2: Test with cURL

```bash
# First, create a test user in Firebase Console
# Then get their ID token and test:

curl -X POST \
  https://YOUR-REGION-PROJECT.cloudfunctions.net/createProjectRequest \
  -H 'Authorization: Bearer YOUR_ID_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "Test Project",
    "description": "Testing the backend API",
    "tags": ["JavaScript", "Firebase"]
  }'
```

## 📱 Connect Your Frontend

### 1. Install Firebase SDK

```bash
npm install firebase
```

### 2. Initialize Firebase

```javascript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

Get your config from Firebase Console → Project Settings → Your apps

### 3. Register a User

```javascript
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

async function registerUser(email, password, displayName, role) {
  // Create auth user
  const userCredential = await createUserWithEmailAndPassword(
    auth, email, password
  );
  
  // Create Firestore profile
  await setDoc(doc(db, 'users', userCredential.user.uid), {
    uid: userCredential.user.uid,
    email: email,
    role: role, // 'beginner' or 'mentor'
    displayName: displayName,
    skills: [],
    bio: '',
    createdAt: new Date(),
    updatedAt: new Date()
  });
  
  console.log('User registered:', userCredential.user.uid);
}

// Register a beginner
await registerUser(
  'beginner@test.com',
  'password123',
  'John Doe',
  'beginner'
);

// Register a mentor
await registerUser(
  'mentor@test.com',
  'password123',
  'Jane Smith',
  'mentor'
);
```

### 4. Create a Project Request

```javascript
async function createProjectRequest(title, description, tags) {
  const user = auth.currentUser;
  const token = await user.getIdToken();
  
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
  
  const data = await response.json();
  console.log('Request created:', data);
  return data;
}

// Use it
await createProjectRequest(
  'Need help with React',
  'Building a dashboard with React and need guidance on state management',
  ['React', 'JavaScript']
);
```

### 5. Listen to Open Requests (Real-time)

```javascript
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

function listenToOpenRequests(callback) {
  const q = query(
    collection(db, 'projectRequests'),
    where('status', '==', 'open')
  );
  
  return onSnapshot(q, (snapshot) => {
    const requests = [];
    snapshot.forEach((doc) => {
      requests.push({ id: doc.id, ...doc.data() });
    });
    callback(requests);
  });
}

// Use it
const unsubscribe = listenToOpenRequests((requests) => {
  console.log('Open requests:', requests);
  // Update your UI here
});

// Stop listening when done
// unsubscribe();
```

## 🔍 Verify Everything Works

### Checklist

- [ ] Firebase project created
- [ ] Authentication enabled (Email/Password)
- [ ] Firestore database created
- [ ] Blaze plan activated
- [ ] Functions deployed successfully
- [ ] Security rules deployed
- [ ] Test user created
- [ ] Test request created successfully
- [ ] AI categorization working (check response has `aiCategories`)

### Check Deployment Status

```bash
# View deployed functions
firebase functions:list

# Check recent logs
firebase functions:log

# Check Firestore rules
firebase firestore:rules:list
```

## 🐛 Common Issues

### "Insufficient permissions"

**Solution**: Deploy security rules
```bash
firebase deploy --only firestore:rules
```

### "Gemini API error"

**Solutions**:
1. Check API key is correct in `.env`
2. Enable Gemini API in [Google Cloud Console](https://console.cloud.google.com)
3. Ensure billing is enabled

### "Function not found"

**Solution**: Deploy functions
```bash
firebase deploy --only functions
```

### "CORS error"

**Solution**: Functions already include CORS support. Ensure you're sending the Authorization header.

## 📚 Next Steps

1. **Read Full Documentation**: Check [README.md](README.md) and [API-DOCUMENTATION.md](API-DOCUMENTATION.md)
2. **Explore Database Schema**: See [database-schema.md](database-schema.md)
3. **Build Your Frontend**: Use the examples above to integrate with your UI
4. **Add Features**: Extend the functions for notifications, ratings, etc.
5. **Monitor Usage**: Check Firebase Console for analytics and logs

## 🎯 Example User Flow

1. **Beginner** signs up → creates profile with role "beginner"
2. **Beginner** creates project request → AI categorizes it automatically
3. **Mentor** signs up → creates profile with role "mentor"
4. **Mentor** browses open requests → finds one matching their skills
5. **Mentor** matches with request → status changes to "matched"
6. **Both** can now message each other → real-time chat
7. **Beginner** gets help → closes request when done

## 💡 Pro Tips

1. **Use Emulators**: Test locally before deploying
   ```bash
   firebase emulators:start
   ```

2. **Monitor Costs**: Check Firebase Console → Usage and billing

3. **Set Budget Alerts**: Prevent unexpected charges
   - Go to Google Cloud Console
   - Billing → Budgets & alerts

4. **Use Environment Variables**: Never commit API keys to Git

5. **Enable Logging**: Add console.log in functions for debugging

## 🚀 Ready to Build!

Your backend is ready. Start building your frontend and create an amazing mentorship platform!

**Need help?** Check:
- [README.md](README.md) - Full documentation
- [API-DOCUMENTATION.md](API-DOCUMENTATION.md) - API reference
- [database-schema.md](database-schema.md) - Database structure

**Good luck with your GDG Hackathon!** 🎉
