const axios = require('axios');

const testData = {
    name: "Test Model",
    type: "Man",
    age: 25,
    ethinicity: "White",
    eyeColor: "Brown",
    bald: false,
    zipUrl: "https://example.com/test.zip"
};

// Use a test token (you'll need to replace this with a valid token)
const token = "eyJhbGciOiJSUzI1NiIsImNhdCI6ImNsX0I3ZDRQRDExMUFBQSIsImtpZCI6Imluc18zMGJ1czdVSHRwZFdUQ1FaSUs4Q0hTN2FBOEciLCJ0eXAiOiJKV1QifQ.eyJhenAiOiJodHRwOi8vbG9jYWxob3N0OjMwMDAiLCJleHAiOjE3NTQ1MDM4NzAsImZ2YSI6WzIyLC0xXSwiaWF0IjoxNzU0NTAzODEwLCJpc3MiOiJodHRwczovL2hlYWx0aHktc2hlcGhlcmQtNzQuY2xlcmsuYWNjb3VudHMuZGV2IiwibmJmIjoxNzU0NTAzODAwLCJzaWQiOiJzZXNzXzMwdktEUnN6UXZyS3QxejZtOFNXS0UyTFBpNyIsInN1YiI6InVzZXJfMzBidjI0UkdSVDFhREhmaDB6aHpuQUpOZjNNIiwidiI6Mn0.jKQVQRdv_weQ7MwlvRY68vn4v5_22ZqhfGBbR_Sqn9dUqhUnEyZ0ZgCQl1EPYd43UF2G5wVE-iPX--c1yi97TBnGbMsrkv20xv0f4WYYLUPI5aPMHxfFxcyvjjwhvrkHzaauSGauYmt4KhZHANOCOLhK4JOVAJJCEOg22zSe__5cuFCoSPs_E2cLIOiMw5HvkiJN5alwycSui0X4WZB7e2oCkRXuUD5RTBnKnFtQTtLgjSrvQOMOhzfe_O_x2KOXn0jltTG9XmSRTvQIUFExzi-2kJ-fQ-jyW1ZpG_ZC0obyl6osq9MLLqUz89Jf9nlM_wsyy9OkR3-v_lOv8C0aXw";

async function testTraining() {
    try {
        console.log('Testing training endpoint...');
        const response = await axios.post('http://localhost:8080/ai/training', testData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('Success:', response.data);
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
        console.error('Status:', error.response?.status);
    }
}

testTraining();