/**
 * In-Memory Database for DevConnect
 * Simulates Firestore collections with JavaScript objects
 */

class Database {
    constructor() {
        this.users = new Map();
        this.projectRequests = new Map();
        this.messages = new Map();
    }

    // User operations
    createUser(uid, userData) {
        const user = {
            uid,
            ...userData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        this.users.set(uid, user);
        return user;
    }

    getUser(uid) {
        return this.users.get(uid);
    }

    updateUser(uid, updates) {
        const user = this.users.get(uid);
        if (!user) return null;

        const updatedUser = {
            ...user,
            ...updates,
            updatedAt: new Date().toISOString()
        };
        this.users.set(uid, updatedUser);
        return updatedUser;
    }

    // Project Request operations
    createProjectRequest(id, requestData) {
        const request = {
            id,
            ...requestData,
            status: 'open',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        this.projectRequests.set(id, request);
        return request;
    }

    getProjectRequest(id) {
        return this.projectRequests.get(id);
    }

    getOpenProjectRequests() {
        return Array.from(this.projectRequests.values())
            .filter(req => req.status === 'open')
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    updateProjectRequest(id, updates) {
        const request = this.projectRequests.get(id);
        if (!request) return null;

        const updatedRequest = {
            ...request,
            ...updates,
            updatedAt: new Date().toISOString()
        };
        this.projectRequests.set(id, updatedRequest);
        return updatedRequest;
    }

    // Message operations
    createMessage(id, messageData) {
        const message = {
            id,
            ...messageData,
            createdAt: new Date().toISOString()
        };
        this.messages.set(id, message);
        return message;
    }

    getMessagesByRequestId(requestId) {
        return Array.from(this.messages.values())
            .filter(msg => msg.requestId === requestId)
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }

    // Utility methods
    clear() {
        this.users.clear();
        this.projectRequests.clear();
        this.messages.clear();
    }
}

// Export singleton instance
module.exports = new Database();
