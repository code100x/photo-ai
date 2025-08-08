const axios = require('axios');

async function testTrainingFlow() {
    try {
        console.log('🔄 Testing the complete training flow...\n');

        // Step 1: Get pre-signed URL for upload
        console.log('1️⃣ Getting pre-signed URL...');
        const presignedResponse = await axios.get('http://localhost:8080/pre-signed-url');
        console.log('✅ Pre-signed URL obtained:', {
            key: presignedResponse.data.key,
            publicUrl: presignedResponse.data.publicUrl
        });

        // Step 2: Test if the backend file serving works
        console.log('\n2️⃣ Testing file serving endpoint...');
        try {
            const fileResponse = await axios.get(presignedResponse.data.publicUrl, {
                timeout: 5000,
                validateStatus: function (status) {
                    return status < 500; // Accept 404 as expected since file doesn't exist
                }
            });
            console.log('✅ File serving endpoint accessible (status:', fileResponse.status, ')');
        } catch (error) {
            console.log('⚠️ File serving test:', error.message);
        }

        // Step 3: Test training endpoint with a valid token
        console.log('\n3️⃣ Testing training endpoint...');

        // You'll need to replace this with a valid token from your browser
        const token = "eyJhbGciOiJSUzI1NiIsImNhdCI6ImNsX0I3ZDRQRDExMUFBQSIsImtpZCI6Imluc18zMGJ1czdVSHRwZFdUQ1FaSUs4Q0hTN2FBOEciLCJ0eXAiOiJKV1QifQ.eyJhenAiOiJodHRwOi8vbG9jYWxob3N0OjMwMDAiLCJleHAiOjE3NTQ1MDg2ODcsImZ2YSI6WzQ3LC0xXSwiaWF0IjoxNzU0NTA4NjI3LCJpc3MiOiJodHRwczovL2hlYWx0aHktc2hlcGhlcmQtNzQuY2xlcmsuYWNjb3VudHMuZGV2IiwibmJmIjoxNzU0NTA4NjE3LCJzaWQiOiJzZXNzXzMwdlF2NTBSWktaWDBKaVlCajFsYkhBdXRVOSIsInN1YiI6InVzZXJfMzBidjI0UkdSVDFhREhmaDB6aHpuQUpOZjNNIiwidiI6Mn0.DLFsc_XYM4LrB0OEsTJIXFi3sHURMQSso7LbmJ-b0gRx-ZwgiYz1D5GZKXPbScWgOYmvrD10VlFhF18eySHejswxCdkgo_YN_Q29RfxzZfSiYKGCsnBV7TBXcvgxE9FbKkkQm4kVr_p2R1RisXi0naYm7Kmm1s-83PXlNo6707ympXXDl6pdMmj1dMERPTJv8FhmW-N9Uf-JbAVwf06DJs5-xtNEVcdiomcsw1lnL38ZwzQ4NJX8WhvphXfRazn9LrcYZF8IU7WNj-BqkIx4GTowco2G5hQH86Rn_slm4sHm1137vaBsrzk_pC1MxkLg7_LWeQ-XmY8IYjkrg9iyjg";

        const trainingData = {
            name: "Test Model",
            type: "Woman",
            age: 25,
            ethinicity: "White",
            eyeColor: "Brown",
            bald: false,
            zipUrl: presignedResponse.data.publicUrl // Use the backend proxy URL
        };

        const trainingResponse = await axios.post('http://localhost:8080/ai/training', trainingData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 10000,
            validateStatus: function (status) {
                return status < 500; // Don't throw on 4xx errors
            }
        });

        if (trainingResponse.status === 200) {
            console.log('✅ Training started successfully!');
            console.log('Model ID:', trainingResponse.data.modelId);
        } else {
            console.log('⚠️ Training response:', trainingResponse.status, trainingResponse.data);
        }

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

testTrainingFlow();