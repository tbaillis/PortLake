
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();


const { DefaultAzureCredential, ClientSecretCredential } = require('@azure/identity');
const { BlobServiceClient } = require('@azure/storage-blob');
const { DataFactoryManagementClient } = require('@azure/arm-datafactory');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Azure Service Principal credentials from .env
const credential = new ClientSecretCredential(
  process.env.AZURE_TENANT_ID,
  process.env.AZURE_CLIENT_ID,
  process.env.AZURE_CLIENT_SECRET
);
const storageAccountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const containerName = 'datalake'; // You can change this as needed

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// File upload endpoint
app.post('/upload', upload.single('file'), async (req, res) => {
  const metadata = req.body;
  const file = req.file;
  if (!file) {
    return res.status(400).json({ message: 'No file uploaded.' });
  }
  try {
    // Upload file to Azure Data Lake (Blob Storage Gen2)
    const blobServiceClient = new BlobServiceClient(
      `https://${storageAccountName}.blob.core.windows.net`,
      credential
    );
    // Create container if not exists
    const containerClient = blobServiceClient.getContainerClient(containerName);
    await containerClient.createIfNotExists();
    // Upload file
    const blockBlobClient = containerClient.getBlockBlobClient(file.filename);
    await blockBlobClient.uploadFile(file.path, {
      metadata: {
        uploader: metadata.uploader || '',
        description: metadata.description || '',
        tags: metadata.tags || '',
        uploadDate: metadata.uploadDate || '',
        originalname: file.originalname || ''
      }
    });
    // Optionally, delete local file after upload
    fs.unlinkSync(file.path);

    // Trigger Azure Data Factory pipeline
    const adfClient = new DataFactoryManagementClient(
      credential,
      process.env.SUBSCRIPTION_ID
    );
    const resourceGroup = process.env.RESOURCE_GROUP;
    const factoryName = process.env.DATA_FACTORY_NAME;
    const pipelineName = process.env.ADF_PIPELINE_NAME || 'ingest-file';
    // Pass file and metadata as parameters
    const runResponse = await adfClient.pipelines.createRun(
      resourceGroup,
      factoryName,
      pipelineName,
      {
        fileName: file.filename,
        originalName: file.originalname,
        uploader: metadata.uploader || '',
        description: metadata.description || '',
        tags: metadata.tags || '',
        uploadDate: metadata.uploadDate || ''
      }
    );

    res.json({
      message: 'File uploaded to Azure Data Lake and ADF pipeline triggered.',
      metadata,
      file: file.originalname,
      adfRunId: runResponse.runId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Azure upload or ADF trigger failed.', error: err.message });
  }
});

app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});
