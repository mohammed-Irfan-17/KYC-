package com.KYC.project.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class ImageUploadService {

    private final Cloudinary cloudinary;

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp"
    );

    public ImageUploadService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public Map<String, String> uploadImage(MultipartFile file, String folder)
            throws IOException {

        ensureConfigured();

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an image");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("Image size must not exceed 5 MB");
        }

        String contentType = file.getContentType();
        String normalizedType = contentType == null ? "" : contentType.toLowerCase(Locale.ROOT);
        if (!ALLOWED_TYPES.contains(normalizedType)) {
            throw new IllegalArgumentException(
                    "Only JPEG, PNG and WEBP images are allowed"
            );
        }

        Map<?, ?> uploadResult = cloudinary.uploader().upload(
                file.getBytes(),
                ObjectUtils.asMap(
                        "folder", folder,
                        "resource_type", "image"
                )
        );

        Object secureUrl = uploadResult.get("secure_url");
        Object publicId = uploadResult.get("public_id");

        if (secureUrl == null || publicId == null) {
            throw new IOException("Cloudinary did not return image metadata");
        }

        Map<String, String> result = new HashMap<>();
        result.put("imageUrl", secureUrl.toString());
        result.put("publicId", publicId.toString());
        return result;
    }

    public void deleteImage(String publicId) throws IOException {
        if (publicId == null || publicId.isBlank() || !isConfigured()) {
            return;
        }

        cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
    }

    private boolean isConfigured() {
        return cloudinary.config.cloudName != null
                && !cloudinary.config.cloudName.isBlank()
                && cloudinary.config.apiKey != null
                && !cloudinary.config.apiKey.isBlank()
                && cloudinary.config.apiSecret != null
                && !cloudinary.config.apiSecret.isBlank();
    }

    private void ensureConfigured() {
        if (!isConfigured()) {
            throw new IllegalStateException(
                    "Cloudinary credentials are not configured. Set CLOUDINARY_API_SECRET."
            );
        }
    }
}
