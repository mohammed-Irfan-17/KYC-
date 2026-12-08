import { useEffect, useRef, useState } from "react";
import { IconPhotoPlus, IconTrash } from "@tabler/icons-react";
import "./ImagePicker.css";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export default function ImagePicker({
  label = "Image",
  currentUrl = "",
  onFileChange,
  onRemoveExisting,
  disabled = false,
  round = false,
}) {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const shownUrl = previewUrl || currentUrl;

  const pickFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setLocalError("Only JPEG, PNG and WEBP images are allowed.");
      onFileChange?.(null);
      return;
    }

    if (file.size > MAX_BYTES) {
      setLocalError("Image size must not exceed 5 MB.");
      onFileChange?.(null);
      return;
    }

    setLocalError("");

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const nextPreview = URL.createObjectURL(file);
    setPreviewUrl(nextPreview);
    onFileChange?.(file);
  };

  const clearSelection = async () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
      onFileChange?.(null);
      setLocalError("");
      return;
    }

    if (currentUrl && onRemoveExisting) {
      await onRemoveExisting();
    }
  };

  return (
    <div className={`image-picker${round ? " image-picker--round" : ""}`}>
      <div className="image-picker-label">{label}</div>

      <div
        className="image-picker-preview"
        style={
          shownUrl
            ? { backgroundImage: `url(${shownUrl})` }
            : undefined
        }
      >
        {!shownUrl && (
          <span className="image-picker-empty">
            <IconPhotoPlus size={22} />
            No image yet
          </span>
        )}
      </div>

      <div className="image-picker-actions">
        <button
          type="button"
          className="button button-outline"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {shownUrl ? "Replace image" : "Choose image"}
        </button>

        {shownUrl && (
          <button
            type="button"
            className="button button-danger"
            disabled={disabled}
            onClick={clearSelection}
          >
            <IconTrash size={15} />
            Remove
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={pickFile}
      />

      <p className="image-picker-hint">JPEG, PNG or WEBP · max 5 MB</p>
      {localError && <p className="image-picker-error">{localError}</p>}
    </div>
  );
}
