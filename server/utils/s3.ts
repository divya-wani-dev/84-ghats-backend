// import { S3Client, PutObjectCommand, ListObjectsV2Command, DeleteObjectCommand, DeleteObjectsCommand } from "@aws-sdk/client-s3";
// import dotenv from "dotenv";

// dotenv.config();

// export const s3 = new S3Client({
//   region: process.env.AWS_REGION,
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
//   },
// });

// // Upload a single audio file
// export async function uploadAudioToS3(fileBuffer: Buffer, key: string, contentType: string) {
//   const command = new PutObjectCommand({
//     Bucket: process.env.S3_BUCKET!,
//     Key: key,
//     Body: fileBuffer,
//     ContentType: contentType,
//     ACL: "public-read",
//   });
//   await s3.send(command);
//   return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
// }

// // List audio files
// export async function listAudioFilesFromS3(prefix = "audios/") {
//   const command = new ListObjectsV2Command({ Bucket: process.env.S3_BUCKET!, Prefix: prefix });
//   const data = await s3.send(command);

//   return data.Contents?.map(item => ({
//     key: item.Key,
//     fileName: item.Key?.replace(prefix, ""),
//     url: `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${item.Key}`,
//     size: item.Size,
//     lastModified: item.LastModified,
//   })) || [];
// }


// // Delete a single file
// export async function deleteFileFromS3(key: string) {
//   const command = new DeleteObjectCommand({
//     Bucket: process.env.S3_BUCKET!,
//     Key: key,
//   });
//   await s3.send(command);
//   return { success: true, deleted: key };
// }

// // Delete multiple files at once
// export async function deleteFilesFromS3(keys: string[]) {
//   if (keys.length === 0) return { success: true, deleted: [] };

//   const command = new DeleteObjectsCommand({
//     Bucket: process.env.S3_BUCKET!,
//     Delete: {
//       Objects: keys.map(key => ({ Key: key })),
//     },
//   });
//   await s3.send(command);
//   return { success: true, deleted: keys };
// }

// // Generic function for any file (images, etc.)
// export async function uploadToS3(fileBuffer: Buffer, key: string, contentType: string) {
//   const command = new PutObjectCommand({
//     Bucket: process.env.S3_BUCKET!,
//     Key: key,
//     Body: fileBuffer,
//     ContentType: contentType,
//     ACL: "public-read",
//   });
//   await s3.send(command);
//   return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
// }

// // List image files
// export async function listImageFilesFromS3(prefix = "images/") {
//   const command = new ListObjectsV2Command({ Bucket: process.env.S3_BUCKET!, Prefix: prefix });
//   const data = await s3.send(command);

//   return data.Contents?.map(item => ({
//     key: item.Key,
//     fileName: item.Key?.replace(prefix, ""),
//     url: `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${item.Key}`,
//     size: item.Size,
//     lastModified: item.LastModified,
//   })) || [];
// }

// // s3.ts (add this)
// export async function deleteAudioByPrefix(prefix: string) {
//   const listCommand = new ListObjectsV2Command({
//     Bucket: process.env.S3_BUCKET!,
//     Prefix: prefix,
//   });
//   const listResult = await s3.send(listCommand);
//   const keys = listResult.Contents?.map(item => item.Key!) || [];

//   if (keys.length > 0) {
//     const deleteCommand = new DeleteObjectsCommand({
//       Bucket: process.env.S3_BUCKET!,
//       Delete: { Objects: keys.map(Key => ({ Key })) },
//     });
//     await s3.send(deleteCommand);
//   }

//   return keys; // return deleted keys
// }
import {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
  DeleteObjectsCommand,
} from "@aws-sdk/client-s3";
import dotenv from "dotenv";

dotenv.config();

export const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

// Upload a single audio file
export async function uploadAudioToS3(fileBuffer: Buffer, key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key,
    Body: fileBuffer,
    ContentType: contentType,
    ACL: "public-read",
  });
  await s3.send(command);
  return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

// List audio files
export async function listAudioFilesFromS3(prefix = "audios/") {
  const command = new ListObjectsV2Command({ Bucket: process.env.S3_BUCKET!, Prefix: prefix });
  const data = await s3.send(command);

  return (
    data.Contents?.map(item => ({
      key: item.Key,
      fileName: item.Key?.replace(prefix, ""),
      url: `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${item.Key}`,
      size: item.Size,
      lastModified: item.LastModified,
    })) || []
  );
}

// Delete a single file
export async function deleteFileFromS3(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key,
  });
  await s3.send(command);
  return { success: true, deleted: key };
}

// Delete multiple files
export async function deleteFilesFromS3(keys: string[]) {
  if (keys.length === 0) return { success: true, deleted: [] };

  const command = new DeleteObjectsCommand({
    Bucket: process.env.S3_BUCKET!,
    Delete: {
      Objects: keys.map(key => ({ Key: key })),
    },
  });
  await s3.send(command);
  return { success: true, deleted: keys };
}

// List image files
export async function listImageFilesFromS3(prefix = "images/") {
  const command = new ListObjectsV2Command({ Bucket: process.env.S3_BUCKET!, Prefix: prefix });
  const data = await s3.send(command);

  return (
    data.Contents?.map(item => ({
      key: item.Key,
      fileName: item.Key?.replace(prefix, ""),
      url: `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${item.Key}`,
      size: item.Size,
      lastModified: item.LastModified,
    })) || []
  );
}

 export async function uploadToS3(fileBuffer: Buffer, key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key,
    Body: fileBuffer,
    ContentType: contentType,
    ACL: "public-read",
  });
  await s3.send(command);
  return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

// Delete by prefix (bulk)
export async function deleteAudioByPrefix(prefix: string) {
  const listCommand = new ListObjectsV2Command({
    Bucket: process.env.S3_BUCKET!,
    Prefix: prefix,
  });
  const listResult = await s3.send(listCommand);
  const keys = listResult.Contents?.map(item => item.Key!) || [];

  if (keys.length > 0) {
    const deleteCommand = new DeleteObjectsCommand({
      Bucket: process.env.S3_BUCKET!,
      Delete: { Objects: keys.map(Key => ({ Key })) },
    });
    await s3.send(deleteCommand);
  }

  return keys;
}
