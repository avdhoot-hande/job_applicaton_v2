import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { awsConfig, s3Config } from "./config";

const s3Client = new S3Client({
  region: awsConfig.region,
  credentials: awsConfig.credentials,
});

export async function getUploadUrl(userId: string, fileName: string) {
  const key = `resumes/${userId}/${fileName}`;

  const command = new PutObjectCommand({
    Bucket: s3Config.bucketName,
    Key: key,
    ContentType: "application/pdf",
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
  return { url, key };
}

export async function getDownloadUrl(key: string) {
  const command = new GetObjectCommand({
    Bucket: s3Config.bucketName,
    Key: key,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
  return url;
}

export async function getResumeTextForAnalysis(key: string) {
  const command = new GetObjectCommand({
    Bucket: s3Config.bucketName,
    Key: key,
  });

  const response = await s3Client.send(command);

  if (!response.Body) {
    return "";
  }

  const bytes = await response.Body.transformToByteArray();
  return new TextDecoder("utf-8").decode(bytes);
}

export async function uploadResume(
  userId: string,
  fileName: string,
  fileBody: Uint8Array,
  contentType: string,
) {
  const key = `resumes/${userId}/${Date.now()}-${fileName}`;

  const command = new PutObjectCommand({
    Bucket: s3Config.bucketName,
    Key: key,
    Body: fileBody,
    ContentType: contentType,
  });

  await s3Client.send(command);
  return { key };
}
