import express from "express";
import { authMiddleware } from "../middleware";
import { S3Client, ListObjectsV2Command, GetObjectCommand, DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const router = express.Router();

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || '',
    secretAccessKey: process.env.S3_SECRET_KEY || '',
  },
  endpoint: process.env.ENDPOINT,
  forcePathStyle: true,
});

const BUCKET_NAME = process.env.BUCKET_NAME || '';

// List files and folders
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { path = "", limit = "50" } = req.query;
    const userId = req.userId!;
    
    // Ensure path starts with user's folder
    const userPath = `users/${userId}/${path}`.replace(/\/+/g, '/').replace(/\/$/, '');
    const prefix = userPath + (userPath ? '/' : '');

    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix,
      Delimiter: '/',
      MaxKeys: parseInt(limit as string),
    });

    const response = await s3Client.send(command);

    // Process folders (CommonPrefixes)
    const folders = (response.CommonPrefixes || []).map(prefix => ({
      type: 'folder',
      name: prefix.Prefix!.replace(userPath + '/', '').replace('/', ''),
      path: prefix.Prefix!.replace(`users/${userId}/`, ''),
      size: 0,
      lastModified: null,
    }));

    // Process files (Contents)
    const files = (response.Contents || [])
      .filter(obj => obj.Key !== prefix) // Exclude the folder itself
      .map(obj => ({
        type: 'file',
        name: obj.Key!.split('/').pop() || '',
        path: obj.Key!.replace(`users/${userId}/`, ''),
        size: obj.Size || 0,
        lastModified: obj.LastModified?.toISOString() || null,
        key: obj.Key,
      }));

    res.json({
      items: [...folders, ...files],
      currentPath: path,
      hasMore: response.IsTruncated || false,
    });

  } catch (error) {
    console.error("File listing error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to list files"
    });
  }
});

// Create folder
router.post("/folder", authMiddleware, async (req, res) => {
  try {
    const { path, name } = req.body;
    const userId = req.userId!;

    if (!name) {
      return res.status(400).json({ error: "Folder name is required" });
    }

    // Create folder by uploading an empty object with trailing slash
    const folderKey = `users/${userId}/${path}/${name}/`.replace(/\/+/g, '/');
    
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: folderKey,
      Body: '',
      ContentType: 'application/x-directory',
    });

    await s3Client.send(command);

    res.json({
      message: "Folder created successfully",
      folder: {
        type: 'folder',
        name,
        path: `${path}/${name}`.replace(/^\//, ''),
        size: 0,
        lastModified: new Date().toISOString(),
      }
    });

  } catch (error) {
    console.error("Folder creation error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to create folder"
    });
  }
});

// Get signed URL for file upload
router.post("/upload-url", authMiddleware, async (req, res) => {
  try {
    const { fileName, path, contentType } = req.body;
    const userId = req.userId!;

    if (!fileName) {
      return res.status(400).json({ error: "File name is required" });
    }

    const fileKey = `users/${userId}/${path}/${fileName}`.replace(/\/+/g, '/');
    
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
      ContentType: contentType || 'application/octet-stream',
    });

    const signedUrl = await getSignedUrl(s3Client, command, { 
      expiresIn: 3600 // 1 hour
    });

    res.json({
      uploadUrl: signedUrl,
      fileKey,
      fileName,
    });

  } catch (error) {
    console.error("Upload URL generation error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to generate upload URL"
    });
  }
});

// Get signed URL for file download
router.get("/download/:path(*)", authMiddleware, async (req, res) => {
  try {
    const filePath = req.params.path.replace(/^\//, '');
    const userId = req.userId!;

    const fileKey = `users/${userId}/${filePath}`.replace(/\/+/g, '/');
    
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
    });

    const signedUrl = await getSignedUrl(s3Client, command, { 
      expiresIn: 3600 // 1 hour
    });

    res.json({
      downloadUrl: signedUrl,
      fileName: filePath.split('/').pop(),
    });

  } catch (error) {
    console.error("Download URL generation error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to generate download URL"
    });
  }
});

// Delete file or folder
router.delete("/:path(*)", authMiddleware, async (req, res) => {
  try {
    const filePath = req.params.path;
    const userId = req.userId!;
    const { type } = req.query;

    const fileKey = filePath;

    if (type === 'folder') {
      // List all objects in the folder and delete them
      const listCommand = new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        Prefix: fileKey.endsWith('/') ? fileKey : fileKey + '/',
      });

      const listResponse = await s3Client.send(listCommand);
      
      if (listResponse.Contents && listResponse.Contents.length > 0) {
        // Delete all objects in the folder
        const deletePromises = listResponse.Contents.map(obj => {
          const deleteCommand = new DeleteObjectCommand({
            Bucket: BUCKET_NAME,
            Key: obj.Key!,
          });
          return s3Client.send(deleteCommand);
        });

        await Promise.all(deletePromises);
      }

      // Also delete the folder marker
      const folderDeleteCommand = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: fileKey.endsWith('/') ? fileKey : fileKey + '/',
      });
      
      await s3Client.send(folderDeleteCommand);
    } else {
      // Delete single file
      const command = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: fileKey,
      });

      await s3Client.send(command);
    }

    res.json({
      message: `${type === 'folder' ? 'Folder' : 'File'} deleted successfully`
    });

  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to delete item"
    });
  }
});

// Get file info
router.get("/info/:path(*)", authMiddleware, async (req, res) => {
  try {
    const filePath = req.params.path;
    const userId = req.userId!;

    const fileKey = filePath;
    
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
    });

    try {
      const response = await s3Client.send(command);
      
      res.json({
        name: filePath.split('/').pop(),
        path: filePath,
        size: response.ContentLength || 0,
        contentType: response.ContentType,
        lastModified: response.LastModified?.toISOString(),
        etag: response.ETag,
      });
    } catch (err: any) {
      if (err.name === 'NoSuchKey') {
        return res.status(404).json({ error: "File not found" });
      }
      throw err;
    }

  } catch (error) {
    console.error("File info error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to get file info"
    });
  }
});

// Search files
router.get("/search", authMiddleware, async (req, res) => {
  try {
    const { query, limit = "50" } = req.query;
    const userId = req.userId!;

    if (!query) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const userPrefix = `users/${userId}/`;
    
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: userPrefix,
      MaxKeys: parseInt(limit as string),
    });

    const response = await s3Client.send(command);

    // Filter files by query
    const searchQuery = (query as string).toLowerCase();
    const matchingFiles = (response.Contents || [])
      .filter(obj => {
        const fileName = obj.Key!.split('/').pop() || '';
        return fileName.toLowerCase().includes(searchQuery);
      })
      .map(obj => ({
        type: 'file',
        name: obj.Key!.split('/').pop() || '',
        path: obj.Key!.replace(userPrefix, ''),
        size: obj.Size || 0,
        lastModified: obj.LastModified?.toISOString() || null,
        key: obj.Key,
      }));

    res.json({
      results: matchingFiles,
      query,
      total: matchingFiles.length,
    });

  } catch (error) {
    console.error("File search error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to search files"
    });
  }
});

export default router;