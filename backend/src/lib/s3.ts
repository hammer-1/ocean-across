import { S3Client, PutObjectCommand, HeadBucketCommand, CreateBucketCommand } from '@aws-sdk/client-s3';
import { config } from '../config';

const endpoint = config.minioEndpoint;
const s3 = new S3Client({
  endpoint,
  region: 'us-east-1',
  credentials: {
    accessKeyId: config.minioAccessKey,
    secretAccessKey: config.minioSecretKey,
  },
  forcePathStyle: true,
});

export async function ensureBucket(): Promise<void> {
  try {
    await s3.send(new HeadBucketCommand({ Bucket: config.minioBucket }));
  } catch {
    await s3.send(new CreateBucketCommand({ Bucket: config.minioBucket }));
    console.log(`Created bucket: ${config.minioBucket}`);
  }
}

export async function uploadFile(key: string, body: Buffer, contentType: string): Promise<string> {
  await s3.send(
    new PutObjectCommand({
      Bucket: config.minioBucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      ACL: 'public-read',
    }),
  );
  return `thumbnails/${key}`;
}

export { s3 };
