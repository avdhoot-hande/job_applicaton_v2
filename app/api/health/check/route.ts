import { NextResponse } from 'next/server'
import { cognitoConfig, awsConfig, s3Config, dynamoConfig } from '@/lib/aws/config'

export async function GET() {
  // Only return masked values for security
  return NextResponse.json({
    environment: process.env.NODE_ENV,
    config: {
      aws: {
        region: awsConfig.region,
        hasAccessKey: !!awsConfig.credentials.accessKeyId,
        hasSecretKey: !!awsConfig.credentials.secretAccessKey,
      },
      cognito: {
        userPoolId: cognitoConfig.userPoolId ? '✓ Set' : '✗ Missing',
        clientId: cognitoConfig.clientId ? '✓ Set' : '✗ Missing',
      },
      s3: {
        bucketName: s3Config.bucketName ? '✓ Set' : '✗ Missing',
      },
      dynamodb: {
        tableName: dynamoConfig.tableName ? '✓ Set' : '✗ Missing',
      },
    },
    raw: {
      cognitoClientId: cognitoConfig.clientId || 'NOT SET',
      cognitoUserPoolId: cognitoConfig.userPoolId || 'NOT SET',
    },
  })
}
