import {
  CognitoIdentityProviderClient,
  SignUpCommand,
  ConfirmSignUpCommand,
  InitiateAuthCommand,
  GetUserCommand,
  GlobalSignOutCommand,
} from '@aws-sdk/client-cognito-identity-provider'
import { awsConfig, cognitoConfig } from './config'

const cognitoClient = new CognitoIdentityProviderClient({
  region: awsConfig.region,
  credentials: awsConfig.credentials,
})

export async function signUp(email: string, password: string, name: string, birthDate: string) {
  if (!cognitoConfig.clientId) {
    throw new Error('Cognito client ID is not configured. Check your environment variables.')
  }

  const command = new SignUpCommand({
    ClientId: cognitoConfig.clientId,
    Username: email,
    Password: password,
    UserAttributes: [
      { Name: 'email', Value: email },
      { Name: 'name', Value: name },
      { Name: 'birthdate', Value: birthDate },
    ],
  })

  const response = await cognitoClient.send(command)
  return response
}

export async function confirmSignUp(email: string, code: string) {
  if (!cognitoConfig.clientId) {
    throw new Error('Cognito client ID is not configured. Check your environment variables.')
  }

  const command = new ConfirmSignUpCommand({
    ClientId: cognitoConfig.clientId,
    Username: email,
    ConfirmationCode: code,
  })

  const response = await cognitoClient.send(command)
  return response
}

export async function signIn(email: string, password: string) {
  if (!cognitoConfig.clientId) {
    console.error('[v0] ERROR: COGNITO_CLIENT_ID is not set!', {
      clientId: cognitoConfig.clientId,
      userPoolId: cognitoConfig.userPoolId,
    })
    throw new Error('Cognito client ID is not configured. Check your environment variables.')
  }

  console.log('[v0] signIn called with config:', {
    region: awsConfig.region,
    clientId: cognitoConfig.clientId?.substring(0, 10),
    userPoolId: cognitoConfig.userPoolId?.substring(0, 10),
  })

  const command = new InitiateAuthCommand({
    AuthFlow: 'USER_PASSWORD_AUTH',
    ClientId: cognitoConfig.clientId,
    AuthParameters: {
      USERNAME: email,
      PASSWORD: password,
    },
  })

  const response = await cognitoClient.send(command)
  return response
}

export async function getUser(accessToken: string) {
  const command = new GetUserCommand({
    AccessToken: accessToken,
  })

  const response = await cognitoClient.send(command)
  return response
}

export async function signOut(accessToken: string) {
  const command = new GlobalSignOutCommand({
    AccessToken: accessToken,
  })

  const response = await cognitoClient.send(command)
  return response
}
