import apiClient from "../../services/api";

const maxBytes = 5 * 1024 * 1024;
const imageTypes = ["image/jpeg", "image/png", "image/webp"];

export async function optimizeImage(file) {
  if (!imageTypes.includes(file.type) || file.size < 1024 * 1024 || typeof createImageBitmap !== "function") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
  return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), { type: "image/webp" }) : file;
}

export async function uploadMediaFile(file, { alt = "", allowPdf = false, onProgress = () => {} } = {}) {
  if (!file || !(imageTypes.includes(file.type) || (allowPdf && file.type === "application/pdf"))) {
    throw new Error(allowPdf ? "Choose a JPEG, PNG, WebP, or PDF file." : "Choose a JPEG, PNG, or WebP image.");
  }
  const prepared = await optimizeImage(file);
  if (prepared.size > maxBytes) throw new Error("Files must be at most 5 MB after optimization.");
  if (prepared.size < 12) throw new Error("This file is too small to be a valid image.");
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read this file."));
    reader.readAsDataURL(prepared);
  });
  const response = await apiClient.post("/api/media/admin", {
    name: prepared.name, mimeType: prepared.type, base64, alt,
  }, {
    onUploadProgress: (event) => onProgress(event.total ? Math.round(event.loaded / event.total * 100) : 0),
    timeout: 60000,
  });
  return response.data.data;
}

