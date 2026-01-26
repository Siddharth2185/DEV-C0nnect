const { onRequest } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();

// Initialize Gemini AI
// In production, use: functions.config().gemini.api_key
// For local development, use environment variable
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * Helper function to verify user authentication
 */
async function verifyAuth(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new Error("Unauthorized: No token provided");
    }

    const token = authHeader.split("Bearer ")[1];
    const decodedToken = await admin.auth().verifyIdToken(token);
    return decodedToken;
}

/**
 * Helper function to get user role
 */
async function getUserRole(uid) {
    const userDoc = await db.collection("users").doc(uid).get();
    if (!userDoc.exists) {
        throw new Error("User profile not found");
    }
    return userDoc.data().role;
}

/**
 * Use Gemini AI to categorize project based on description
 */
async function categorizeProject(title, description) {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const prompt = `Analyze this project request and provide 3-5 relevant 
technology categories or domains. Return only a comma-separated list of 
categories.

Project Title: ${title}
Description: ${description}

Categories:`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Parse comma-separated categories
        const categories = text
            .split(",")
            .map((cat) => cat.trim())
            .filter((cat) => cat.length > 0)
            .slice(0, 5); // Limit to 5 categories

        return categories;
    } catch (error) {
        console.error("Gemini AI categorization error:", error);
        // Return empty array if AI fails - don't block request creation
        return [];
    }
}

/**
 * Create a new project request (Beginner only)
 * POST /createProjectRequest
 * Body: { title, description, tags }
 */
exports.createProjectRequest = onRequest(
    { cors: true },
    async (req, res) => {
        try {
            // Verify authentication
            const decodedToken = await verifyAuth(req);
            const uid = decodedToken.uid;

            // Verify user is a beginner
            const role = await getUserRole(uid);
            if (role !== "beginner") {
                return res.status(403).json({
                    error: "Only beginners can create project requests",
                });
            }

            // Validate request body
            const { title, description, tags } = req.body;
            if (!title || !description || !tags || !Array.isArray(tags)) {
                return res.status(400).json({
                    error: "Missing required fields: title, description, tags",
                });
            }

            // Use Gemini AI to categorize the project
            const aiCategories = await categorizeProject(title, description);

            // Create project request
            const requestData = {
                title,
                description,
                tags,
                aiCategories,
                status: "open",
                createdBy: uid,
                matchedMentorId: null,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            };

            const docRef = await db.collection("projectRequests").add(requestData);

            return res.status(201).json({
                success: true,
                requestId: docRef.id,
                aiCategories,
                message: "Project request created successfully",
            });
        } catch (error) {
            console.error("Error creating project request:", error);
            return res.status(500).json({
                error: error.message || "Internal server error",
            });
        }
    },
);

/**
 * Match a mentor to a project request (Mentor only)
 * POST /matchMentorToRequest
 * Body: { requestId }
 */
exports.matchMentorToRequest = onRequest(
    { cors: true },
    async (req, res) => {
        try {
            // Verify authentication
            const decodedToken = await verifyAuth(req);
            const uid = decodedToken.uid;

            // Verify user is a mentor
            const role = await getUserRole(uid);
            if (role !== "mentor") {
                return res.status(403).json({
                    error: "Only mentors can match with project requests",
                });
            }

            // Validate request body
            const { requestId } = req.body;
            if (!requestId) {
                return res.status(400).json({
                    error: "Missing required field: requestId",
                });
            }

            // Get the project request
            const requestRef = db.collection("projectRequests").doc(requestId);
            const requestDoc = await requestRef.get();

            if (!requestDoc.exists) {
                return res.status(404).json({
                    error: "Project request not found",
                });
            }

            const requestData = requestDoc.data();

            // Check if request is still open
            if (requestData.status !== "open") {
                return res.status(400).json({
                    error: "Project request is not available for matching",
                });
            }

            // Update request to matched status
            await requestRef.update({
                status: "matched",
                matchedMentorId: uid,
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            return res.status(200).json({
                success: true,
                message: "Successfully matched with project request",
                requestId,
            });
        } catch (error) {
            console.error("Error matching mentor to request:", error);
            return res.status(500).json({
                error: error.message || "Internal server error",
            });
        }
    },
);

/**
 * Send a message between matched users
 * POST /sendMessage
 * Body: { receiverId, content, requestId }
 */
exports.sendMessage = onRequest(
    { cors: true },
    async (req, res) => {
        try {
            // Verify authentication
            const decodedToken = await verifyAuth(req);
            const senderId = decodedToken.uid;

            // Validate request body
            const { receiverId, content, requestId } = req.body;
            if (!receiverId || !content || !requestId) {
                return res.status(400).json({
                    error: "Missing required fields: receiverId, content, requestId",
                });
            }

            // Verify users are matched on this request
            const requestDoc = await db.collection("projectRequests")
                .doc(requestId).get();

            if (!requestDoc.exists) {
                return res.status(404).json({
                    error: "Project request not found",
                });
            }

            const requestData = requestDoc.data();

            // Verify sender and receiver are part of this matched request
            const isValid = (
                (requestData.createdBy === senderId &&
                    requestData.matchedMentorId === receiverId) ||
                (requestData.matchedMentorId === senderId &&
                    requestData.createdBy === receiverId)
            );

            if (!isValid) {
                return res.status(403).json({
                    error: "You can only message users you are matched with",
                });
            }

            // Create thread ID (consistent ordering)
            const threadId = [senderId, receiverId].sort().join("_");

            // Create message
            const messageData = {
                threadId,
                senderId,
                receiverId,
                participants: [senderId, receiverId],
                content,
                timestamp: admin.firestore.FieldValue.serverTimestamp(),
                read: false,
            };

            const docRef = await db.collection("messages").add(messageData);

            return res.status(201).json({
                success: true,
                messageId: docRef.id,
                message: "Message sent successfully",
            });
        } catch (error) {
            console.error("Error sending message:", error);
            return res.status(500).json({
                error: error.message || "Internal server error",
            });
        }
    },
);

/**
 * Get user profile
 * GET /getUserProfile?userId=xxx
 */
exports.getUserProfile = onRequest(
    { cors: true },
    async (req, res) => {
        try {
            // Verify authentication
            await verifyAuth(req);

            const userId = req.query.userId;
            if (!userId) {
                return res.status(400).json({
                    error: "Missing required parameter: userId",
                });
            }

            const userDoc = await db.collection("users").doc(userId).get();

            if (!userDoc.exists) {
                return res.status(404).json({
                    error: "User not found",
                });
            }

            return res.status(200).json({
                success: true,
                user: userDoc.data(),
            });
        } catch (error) {
            console.error("Error getting user profile:", error);
            return res.status(500).json({
                error: error.message || "Internal server error",
            });
        }
    },
);

/**
 * Update user profile
 * POST /updateUserProfile
 * Body: { displayName, skills, bio, photoURL }
 */
exports.updateUserProfile = onRequest(
    { cors: true },
    async (req, res) => {
        try {
            // Verify authentication
            const decodedToken = await verifyAuth(req);
            const uid = decodedToken.uid;

            // Validate request body
            const { displayName, skills, bio, photoURL } = req.body;

            const updates = {
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            };

            if (displayName) updates.displayName = displayName;
            if (skills && Array.isArray(skills)) updates.skills = skills;
            if (bio !== undefined) updates.bio = bio;
            if (photoURL !== undefined) updates.photoURL = photoURL;

            // Update user profile
            await db.collection("users").doc(uid).update(updates);

            return res.status(200).json({
                success: true,
                message: "Profile updated successfully",
            });
        } catch (error) {
            console.error("Error updating user profile:", error);
            return res.status(500).json({
                error: error.message || "Internal server error",
            });
        }
    },
);

/**
 * Get all open project requests
 * GET /getOpenRequests?tag=xxx&limit=20
 */
exports.getOpenRequests = onRequest(
    { cors: true },
    async (req, res) => {
        try {
            // Verify authentication
            await verifyAuth(req);

            const tag = req.query.tag;
            const limit = parseInt(req.query.limit) || 20;

            let query = db.collection("projectRequests")
                .where("status", "==", "open")
                .orderBy("createdAt", "desc")
                .limit(limit);

            // Filter by tag if provided
            if (tag) {
                query = db.collection("projectRequests")
                    .where("tags", "array-contains", tag)
                    .where("status", "==", "open")
                    .orderBy("createdAt", "desc")
                    .limit(limit);
            }

            const snapshot = await query.get();
            const requests = [];

            snapshot.forEach((doc) => {
                requests.push({
                    id: doc.id,
                    ...doc.data(),
                });
            });

            return res.status(200).json({
                success: true,
                requests,
                count: requests.length,
            });
        } catch (error) {
            console.error("Error getting open requests:", error);
            return res.status(500).json({
                error: error.message || "Internal server error",
            });
        }
    },
);

/**
 * Get messages in a thread
 * GET /getMessages?threadId=xxx
 */
exports.getMessages = onRequest(
    { cors: true },
    async (req, res) => {
        try {
            // Verify authentication
            const decodedToken = await verifyAuth(req);
            const uid = decodedToken.uid;

            const threadId = req.query.threadId;
            if (!threadId) {
                return res.status(400).json({
                    error: "Missing required parameter: threadId",
                });
            }

            // Verify user is part of this thread
            const participants = threadId.split("_");
            if (!participants.includes(uid)) {
                return res.status(403).json({
                    error: "You are not authorized to view this conversation",
                });
            }

            const snapshot = await db.collection("messages")
                .where("threadId", "==", threadId)
                .orderBy("timestamp", "asc")
                .get();

            const messages = [];
            snapshot.forEach((doc) => {
                messages.push({
                    id: doc.id,
                    ...doc.data(),
                });
            });

            return res.status(200).json({
                success: true,
                messages,
                count: messages.length,
            });
        } catch (error) {
            console.error("Error getting messages:", error);
            return res.status(500).json({
                error: error.message || "Internal server error",
            });
        }
    },
);
