// AWS Configuration
// Add your AWS credentials to environment variables

export const awsConfig = {
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
}

export const cognitoConfig = {
  userPoolId: process.env.COGNITO_USER_POOL_ID || '',
  clientId: process.env.COGNITO_CLIENT_ID || '',
}

// Debug: Verify environment variables are loaded
if (typeof window === 'undefined') {
  console.log('[v0] AWS Config Debug:', {
    region: awsConfig.region,
    hasAccessKey: !!awsConfig.credentials.accessKeyId,
    hasSecretKey: !!awsConfig.credentials.secretAccessKey,
    userPoolId: cognitoConfig.userPoolId,
    clientId: cognitoConfig.clientId,
  })
}

export const s3Config = {
  bucketName: process.env.S3_BUCKET_NAME || '',
}

export const dynamoConfig = {
  tableName: process.env.DYNAMODB_TABLE_NAME || 'job-applications',
}
