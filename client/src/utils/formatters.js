export const formatNumber = (value) => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Unavailable";
  }

  return value.toLocaleString();
};

export const formatPercent = (value) => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Unavailable";
  }

  return `${value}%`;
};

export const formatBytes = (bytes) => {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return "Unavailable";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const formatDateTime = (isoString) => {
  if (typeof isoString !== "string" || !isoString.trim()) {
    return "Unavailable";
  }

  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "Unavailable";
  }

  return parsed.toLocaleString();
};

export const formatDateOnly = (isoString) => {
  if (typeof isoString !== "string" || !isoString.trim()) {
    return "Unavailable";
  }

  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "Unavailable";
  }

  return parsed.toLocaleDateString();
};

export const formatStatusLabel = (status) => {
  if (typeof status !== "string" || !status.trim()) {
    return "UNKNOWN";
  }

  return status.replaceAll("_", " ").toUpperCase();
};
