import cloudinary from '../config/cloudinary.js';

export const uploadToCloudinary = (fileBuffer, folder = 'chatsphere') => {
  return new Promise((resolve, reject) => {
    // Check if we are using placeholder/mock keys, or if keys are missing
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const isMock = !cloudName || cloudName === 'chatsphere_cloud' || apiKey === '123456789012345';

    if (isMock) {
      console.log('Using local base64 fallback (mock Cloudinary settings)');
      const base64 = fileBuffer.toString('base64');
      const dataUri = `data:image/png;base64,${base64}`;
      resolve({
        url: dataUri,
        public_id: 'mock_fallback_id_' + Date.now(),
      });
      return;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({
            url: result.secure_url,
            public_id: result.public_id,
          });
        }
      }
    );

    uploadStream.end(fileBuffer);
  });
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const isMock = !cloudName || cloudName === 'chatsphere_cloud' || apiKey === '123456789012345';

  if (isMock) {
    console.log('Mock deleting file from Cloudinary (mock settings):', publicId);
    return { result: 'ok' };
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (err) {
    console.error('Error deleting from Cloudinary:', err.message);
    throw err;
  }
};
