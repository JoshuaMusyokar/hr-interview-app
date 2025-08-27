export interface ValidationResult {
  valid: boolean;
  error?: string;
  warnings?: string[];
  fileInfo?:
    | {
        type: "audio" | "video";
        format: string;
        sizeFormatted: string;
        estimatedDuration?: string;
      }
    | undefined;
}

// File size limits (in bytes)
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const RECOMMENDED_MAX_SIZE = 50 * 1024 * 1024; // 50MB (recommended)
const MIN_FILE_SIZE = 1024; // 1KB minimum

// Supported file types
const ALLOWED_AUDIO_TYPES = [
  "audio/mpeg", // .mp3
  "audio/wav", // .wav
  "audio/x-wav", // .wav (alternative)
  "audio/wave", // .wav (alternative)
  "audio/x-m4a", // .m4a
  "audio/mp4", // .m4a (alternative)
  "audio/aac", // .aac
  "audio/x-aac", // .aac (alternative)
  "audio/ogg", // .ogg
  "audio/webm", // .webm
  "audio/flac", // .flac
] as const;

const ALLOWED_VIDEO_TYPES = [
  "video/mp4", // .mp4
  "video/quicktime", // .mov
  "video/x-msvideo", // .avi
  "video/x-matroska", // .mkv
  "video/webm", // .webm
  "video/ogg", // .ogv
  "video/3gpp", // .3gp
  "video/x-ms-wmv", // .wmv
] as const;

const AUDIO_EXTENSIONS = [
  ".mp3",
  ".wav",
  ".m4a",
  ".aac",
  ".ogg",
  ".webm",
  ".flac",
] as const;
const VIDEO_EXTENSIONS = [
  ".mp4",
  ".mov",
  ".avi",
  ".mkv",
  ".webm",
  ".ogv",
  ".3gp",
  ".wmv",
] as const;

// Quality and duration estimates based on file size
const AUDIO_BITRATES = {
  low: 64, // kbps - phone quality
  medium: 128, // kbps - standard quality
  high: 320, // kbps - high quality
} as const;

const VIDEO_BITRATES = {
  low: 500, // kbps - low quality video
  medium: 1500, // kbps - standard quality
  high: 5000, // kbps - high quality
} as const;

/**
 * Format file size in human-readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B";

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

/**
 * Estimate duration based on file size and type
 */
const estimateDuration = (file: File): string | undefined => {
  const sizeKB = file.size / 1024;

  if (file.type.startsWith("audio/")) {
    // Estimate based on medium quality audio bitrate
    const durationMinutes = (sizeKB * 8) / (AUDIO_BITRATES.medium * 60);
    return `~${Math.round(durationMinutes)} min`;
  } else if (file.type.startsWith("video/")) {
    // Estimate based on medium quality video bitrate
    const durationMinutes = (sizeKB * 8) / (VIDEO_BITRATES.medium * 60);
    return `~${Math.round(durationMinutes)} min`;
  }

  return undefined;
};

/**
 * Get file extension from filename
 */
const getFileExtension = (fileName: string): string => {
  const lastDot = fileName.lastIndexOf(".");
  return lastDot === -1 ? "" : fileName.substring(lastDot).toLowerCase();
};

/**
 * Validate file extension against MIME type
 */
const validateExtensionMimeMatch = (
  fileName: string,
  mimeType: string
): boolean => {
  const extension = getFileExtension(fileName);

  // Common mismatches to check
  const mimeToExtensions: Record<string, string[]> = {
    "audio/mpeg": [".mp3"],
    "audio/wav": [".wav"],
    "audio/x-m4a": [".m4a"],
    "audio/aac": [".aac"],
    "video/mp4": [".mp4"],
    "video/quicktime": [".mov"],
    "video/x-msvideo": [".avi"],
    "video/x-matroska": [".mkv"],
  };

  const expectedExtensions = mimeToExtensions[mimeType];
  if (expectedExtensions) {
    return expectedExtensions.includes(extension);
  }

  // If we don't have specific mapping, allow it
  return true;
};

/**
 * Check if file appears to be corrupted based on size and type
 */
const checkFileIntegrity = (file: File): string[] => {
  const warnings: string[] = [];

  // Check for suspiciously small files
  if (file.size < MIN_FILE_SIZE) {
    warnings.push("File appears to be too small and may be corrupted");
  }

  // Check for extension/MIME type mismatch
  if (!validateExtensionMimeMatch(file.name, file.type)) {
    warnings.push("File extension does not match the detected file type");
  }

  // Check for unusual file sizes
  if (file.type.startsWith("audio/") && file.size > 80 * 1024 * 1024) {
    warnings.push(
      "Audio file is unusually large - this may indicate high bitrate or long duration"
    );
  }

  if (file.type.startsWith("video/") && file.size < 1024 * 1024) {
    warnings.push(
      "Video file is unusually small - this may indicate poor quality or corruption"
    );
  }

  return warnings;
};

/**
 * Get detailed file type information
 */
const getFileTypeInfo = (file: File): ValidationResult["fileInfo"] => {
  const isAudio = file.type.startsWith("audio/");
  const isVideo = file.type.startsWith("video/");

  if (!isAudio && !isVideo) return undefined;

  const estimatedDuration = estimateDuration(file);

  return {
    type: isAudio ? "audio" : "video",
    format: file.type.split("/")[1]?.toUpperCase() || "Unknown",
    sizeFormatted: formatFileSize(file.size),
    ...(estimatedDuration !== undefined && { estimatedDuration }),
  };
};

/**
 * Main file validation function
 */
export const validateFile = (file: File): ValidationResult => {
  // Check if file exists
  if (!file) {
    return {
      valid: false,
      error: "No file selected",
    };
  }

  // Check file size limits
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size exceeds maximum limit of ${formatFileSize(
        MAX_FILE_SIZE
      )}. Current size: ${formatFileSize(file.size)}`,
    };
  }

  if (file.size < MIN_FILE_SIZE) {
    return {
      valid: false,
      error: `File is too small (${formatFileSize(
        file.size
      )}). Minimum size is ${formatFileSize(MIN_FILE_SIZE)}`,
    };
  }

  // Check file type by MIME type
  const isAllowedAudio = ALLOWED_AUDIO_TYPES.includes(
    file.type as (typeof ALLOWED_AUDIO_TYPES)[number]
  );
  const isAllowedVideo = ALLOWED_VIDEO_TYPES.includes(
    file.type as (typeof ALLOWED_VIDEO_TYPES)[number]
  );

  // If MIME type check fails, try extension-based validation
  let isValidFile = isAllowedAudio || isAllowedVideo;

  if (!isValidFile) {
    const extension = getFileExtension(file.name);
    const isAudioExtension = AUDIO_EXTENSIONS.includes(
      extension as (typeof AUDIO_EXTENSIONS)[number]
    );
    const isVideoExtension = VIDEO_EXTENSIONS.includes(
      extension as (typeof VIDEO_EXTENSIONS)[number]
    );
    isValidFile = isAudioExtension || isVideoExtension;
  }

  if (!isValidFile) {
    const supportedFormats = [
      "Audio: " + AUDIO_EXTENSIONS.join(", "),
      "Video: " + VIDEO_EXTENSIONS.join(", "),
    ].join("\n");

    return {
      valid: false,
      error: `Unsupported file format "${
        file.type || "unknown"
      }". Supported formats:\n${supportedFormats}`,
    };
  }

  // Check for file integrity issues and generate warnings
  const warnings = checkFileIntegrity(file);

  // Add size warning if file is large but within limits
  if (file.size > RECOMMENDED_MAX_SIZE && file.size <= MAX_FILE_SIZE) {
    warnings.push(
      `File size (${formatFileSize(
        file.size
      )}) is larger than recommended (${formatFileSize(
        RECOMMENDED_MAX_SIZE
      )}). Upload and processing may take longer.`
    );
  }

  // Get detailed file information
  const fileInfo = getFileTypeInfo(file);

  return {
    valid: true,
    warnings: warnings.length > 0 ? warnings : [],
    fileInfo,
  };
};

/**
 * Validate multiple files at once
 */
export const validateFiles = (files: FileList | File[]): ValidationResult[] => {
  const fileArray = Array.from(files);
  return fileArray.map(validateFile);
};

/**
 * Check if file type is audio
 */
export const isAudioFile = (file: File): boolean => {
  const extension = getFileExtension(file.name);
  return (
    file.type.startsWith("audio/") ||
    AUDIO_EXTENSIONS.includes(extension as (typeof AUDIO_EXTENSIONS)[number])
  );
};

/**
 * Check if file type is video
 */
export const isVideoFile = (file: File): boolean => {
  const extension = getFileExtension(file.name);
  return (
    file.type.startsWith("video/") ||
    VIDEO_EXTENSIONS.includes(extension as (typeof VIDEO_EXTENSIONS)[number])
  );
};

/**
 * Get recommended settings based on file
 */
export const getRecommendedSettings = (file: File) => {
  const isAudio = isAudioFile(file);
  const isVideo = isVideoFile(file);
  const sizeMB = file.size / (1024 * 1024);

  let processingTime = "Unknown";
  let qualityEstimate = "Medium";

  if (isAudio) {
    // Audio processing estimates
    processingTime =
      sizeMB < 10
        ? "2-5 minutes"
        : sizeMB < 25
        ? "5-10 minutes"
        : "10-20 minutes";

    qualityEstimate = sizeMB < 5 ? "Standard" : sizeMB < 15 ? "Good" : "High";
  } else if (isVideo) {
    // Video processing takes longer
    processingTime =
      sizeMB < 20
        ? "5-10 minutes"
        : sizeMB < 50
        ? "10-20 minutes"
        : "20-40 minutes";

    qualityEstimate = sizeMB < 20 ? "Standard" : sizeMB < 60 ? "Good" : "High";
  }

  return {
    processingTime,
    qualityEstimate,
    transcriptionAccuracy:
      qualityEstimate === "High"
        ? "Very High"
        : qualityEstimate === "Good"
        ? "High"
        : "Good",
  };
};

/**
 * Utility constants export
 */
export const FILE_VALIDATION_CONSTANTS = {
  MAX_FILE_SIZE,
  RECOMMENDED_MAX_SIZE,
  MIN_FILE_SIZE,
  ALLOWED_AUDIO_TYPES,
  ALLOWED_VIDEO_TYPES,
  AUDIO_EXTENSIONS,
  VIDEO_EXTENSIONS,
} as const;
