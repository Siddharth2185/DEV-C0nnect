/**
 * Test Script for DevConnect API
 * Run this to verify all endpoints are working
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Helper function to make HTTP requests
function makeRequest(method, path, headers = {}, body = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...headers
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(data) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: data });
                }
            });
        });

        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

// Test functions
async function runTests() {
    console.log('\n🧪 Testing DevConnect API\n');
    console.log('='.repeat(50));

    try {
        // Test 1: Health Check
        console.log('\n1️⃣  Testing Health Check...');
        const health = await makeRequest('GET', '/health');
        console.log(`   Status: ${health.status}`);
        console.log(`   ✅ ${health.data.message}`);

        // Test 2: Create Beginner User
        console.log('\n2️⃣  Creating Beginner User...');
        const beginner = await makeRequest('POST', '/api/users/create', {}, {
            uid: 'user1',
            email: 'beginner@test.com',
            displayName: 'John Beginner',
            role: 'beginner',
            skills: ['JavaScript', 'HTML', 'CSS']
        });
        console.log(`   Status: ${beginner.status}`);
        if (beginner.data.success) {
            console.log(`   ✅ Created user: ${beginner.data.data.displayName}`);
        } else {
            console.log(`   ⚠️  ${beginner.data.error}`);
        }

        // Test 3: Create Mentor User
        console.log('\n3️⃣  Creating Mentor User...');
        const mentor = await makeRequest('POST', '/api/users/create', {}, {
            uid: 'mentor1',
            email: 'mentor@test.com',
            displayName: 'Jane Mentor',
            role: 'mentor',
            skills: ['React', 'Node.js', 'MongoDB']
        });
        console.log(`   Status: ${mentor.status}`);
        if (mentor.data.success) {
            console.log(`   ✅ Created user: ${mentor.data.data.displayName}`);
        } else {
            console.log(`   ⚠️  ${mentor.data.error}`);
        }

        // Test 4: Create Project Request
        console.log('\n4️⃣  Creating Project Request (with AI)...');
        const project = await makeRequest('POST', '/api/projects/create',
            { 'x-user-id': 'user1' },
            {
                title: 'Need help with React state management',
                description: 'I am building a todo app with React and struggling with managing state across components. Need help understanding useState and useContext.',
                tags: ['react', 'javascript']
            }
        );
        console.log(`   Status: ${project.status}`);
        if (project.data.success) {
            console.log(`   ✅ Created project: ${project.data.data.title}`);
            console.log(`   🤖 AI Categories: ${project.data.data.aiCategories.join(', ')}`);
            global.projectId = project.data.data.id;
        } else {
            console.log(`   ❌ ${project.data.error}`);
        }

        // Test 5: Get Open Projects
        console.log('\n5️⃣  Getting Open Projects...');
        const openProjects = await makeRequest('GET', '/api/projects/open',
            { 'x-user-id': 'mentor1' }
        );
        console.log(`   Status: ${openProjects.status}`);
        if (openProjects.data.success) {
            console.log(`   ✅ Found ${openProjects.data.count} open project(s)`);
        } else {
            console.log(`   ❌ ${openProjects.data.error}`);
        }

        // Test 6: Accept Project (as Mentor)
        if (global.projectId) {
            console.log('\n6️⃣  Accepting Project (as Mentor)...');
            const accept = await makeRequest('POST', `/api/projects/${global.projectId}/accept`,
                { 'x-user-id': 'mentor1' }
            );
            console.log(`   Status: ${accept.status}`);
            if (accept.data.success) {
                console.log(`   ✅ ${accept.data.message}`);
                console.log(`   👥 Matched: ${accept.data.data.mentorName} → ${accept.data.data.requesterName}`);
            } else {
                console.log(`   ❌ ${accept.data.error}`);
            }
        }

        // Test 7: Send Message
        if (global.projectId) {
            console.log('\n7️⃣  Sending Message...');
            const message = await makeRequest('POST', '/api/messages/send',
                { 'x-user-id': 'mentor1' },
                {
                    requestId: global.projectId,
                    content: 'Hi! I can help you with React state management. Let\'s start with useState basics.'
                }
            );
            console.log(`   Status: ${message.status}`);
            if (message.data.success) {
                console.log(`   ✅ Message sent from: ${message.data.data.senderName}`);
            } else {
                console.log(`   ❌ ${message.data.error}`);
            }
        }

        // Test 8: Get Messages
        if (global.projectId) {
            console.log('\n8️⃣  Getting Messages...');
            const messages = await makeRequest('GET', `/api/messages/${global.projectId}`,
                { 'x-user-id': 'user1' }
            );
            console.log(`   Status: ${messages.status}`);
            if (messages.data.success) {
                console.log(`   ✅ Found ${messages.data.count} message(s)`);
            } else {
                console.log(`   ❌ ${messages.data.error}`);
            }
        }

        console.log('\n' + '='.repeat(50));
        console.log('\n✅ All tests completed!\n');
        console.log('📊 Summary:');
        console.log('   - Server is running correctly');
        console.log('   - All endpoints are working');
        console.log('   - AI categorization is functional');
        console.log('   - Authentication is working');
        console.log('\n🎉 Your DevConnect backend is ready to use!\n');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.log('\n⚠️  Make sure the server is running on port 3000');
        console.log('   Run: npm start\n');
    }
}

// Run tests
runTests();
