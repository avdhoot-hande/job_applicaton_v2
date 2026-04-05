import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
  UpdateCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb";
import { awsConfig, dynamoConfig } from "./config";
import type { Application, User } from "../types";

const client = new DynamoDBClient({
  region: awsConfig.region,
  credentials: awsConfig.credentials,
});

const docClient = DynamoDBDocumentClient.from(client);

// User operations
export async function createUser(user: User) {
  const command = new PutCommand({
    TableName: dynamoConfig.tableName,
    Item: {
      pk: `USER#${user.id}`,
      sk: `PROFILE#${user.id}`,
      username: user.username || user.email,
      ...user,
      entityType: "USER",
    },
  });

  await docClient.send(command);
  return user;
}

export async function getUser(userId: string) {
  const command = new GetCommand({
    TableName: dynamoConfig.tableName,
    Key: {
      pk: `USER#${userId}`,
      sk: `PROFILE#${userId}`,
    },
  });

  const response = await docClient.send(command);
  return response.Item as User | undefined;
}

export async function updateUser(userId: string, updates: Partial<User>) {
  const updateExpressions: string[] = [];
  const expressionAttributeNames: Record<string, string> = {};
  const expressionAttributeValues: Record<string, unknown> = {};

  Object.entries(updates).forEach(([key, value]) => {
    updateExpressions.push(`#${key} = :${key}`);
    expressionAttributeNames[`#${key}`] = key;
    expressionAttributeValues[`:${key}`] = value;
  });

  const command = new UpdateCommand({
    TableName: dynamoConfig.tableName,
    Key: {
      pk: `USER#${userId}`,
      sk: `PROFILE#${userId}`,
    },
    UpdateExpression: `SET ${updateExpressions.join(", ")}`,
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValues,
    ReturnValues: "ALL_NEW",
  });

  const response = await docClient.send(command);
  return response.Attributes as User;
}

// Application operations
export async function createApplication(application: Application) {
  const command = new PutCommand({
    TableName: dynamoConfig.tableName,
    Item: {
      pk: `USER#${application.userId}`,
      sk: `APPLICATION#${application.id}`,
      GSI1PK: `JOB#${application.jobId}`,
      GSI1SK: `APPLICATION#${application.id}`,
      ...application,
      entityType: "APPLICATION",
    },
  });

  await docClient.send(command);
  return application;
}

export async function getApplicationsByUser(userId: string) {
  const command = new QueryCommand({
    TableName: dynamoConfig.tableName,
    KeyConditionExpression: "pk = :pk AND begins_with(sk, :sk)",
    ExpressionAttributeValues: {
      ":pk": `USER#${userId}`,
      ":sk": "APPLICATION#",
    },
  });

  const response = await docClient.send(command);
  return (response.Items || []) as Application[];
}

export async function updateApplicationStatus(
  userId: string,
  applicationId: string,
  status: Application["status"],
) {
  const command = new UpdateCommand({
    TableName: dynamoConfig.tableName,
    Key: {
      pk: `USER#${userId}`,
      sk: `APPLICATION#${applicationId}`,
    },
    UpdateExpression: "SET #status = :status",
    ExpressionAttributeNames: {
      "#status": "status",
    },
    ExpressionAttributeValues: {
      ":status": status,
    },
    ReturnValues: "ALL_NEW",
  });

  const response = await docClient.send(command);
  return response.Attributes as Application;
}

export async function deleteApplication(userId: string, applicationId: string) {
  const command = new DeleteCommand({
    TableName: dynamoConfig.tableName,
    Key: {
      pk: `USER#${userId}`,
      sk: `APPLICATION#${applicationId}`,
    },
  });

  await docClient.send(command);
}
