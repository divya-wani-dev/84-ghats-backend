import AWS from "aws-sdk";

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,    // set in env
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: "us-east-1",                           // your bucket region
});

export const uploadToS3 = async (filePath: string, keyName: string, contentType: string) => {
  const fs = require("fs");
  const fileContent = fs.readFileSync(filePath);

  const params = {
    Bucket: "ghats-of-varanasi",   // your bucket name
    Key: keyName,                  // path/filename in S3
    Body: fileContent,
    ContentType: contentType,
    ACL: "public-read",            // optional, allows frontend to access publicly
  };

  const data = await s3.upload(params).promise();
  return data.Location; // returns S3 URL
};
