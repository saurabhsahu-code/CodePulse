/**
 * Client-side validation for public GitHub repository URLs.
 * Mirrors backend rules in server/utils/githubValidator.js for fast feedback.
 */
export const validateGitHubRepoUrl = (repositoryUrl) => {
  if (typeof repositoryUrl !== "string" || !repositoryUrl.trim()) {
    return {
      valid: false,
      message: "Repository URL is required.",
    };
  }

  try {
    const url = new URL(repositoryUrl.trim());

    if (
      url.protocol !== "https:" ||
      url.hostname.toLowerCase() !== "github.com" ||
      url.port ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      return {
        valid: false,
        message: "Please enter a valid HTTPS GitHub repository URL (e.g., https://github.com/owner/repo).",
      };
    }

    const pathParts = url.pathname.split("/").filter(Boolean);

    if (pathParts.length !== 2) {
      return {
        valid: false,
        message: "URL must include both the GitHub owner and repository name.",
      };
    }

    const [owner, rawRepository] = pathParts;
    const repository = rawRepository.replace(/\.git$/i, "");

    const ownerPattern = /^(?!-)[a-zA-Z0-9-]{1,39}(?<!-)$/;
    const repositoryPattern = /^[a-zA-Z0-9._-]+$/;

    if (
      !ownerPattern.test(owner) ||
      !repositoryPattern.test(repository) ||
      repository === "." ||
      repository === ".."
    ) {
      return {
        valid: false,
        message: "Invalid GitHub owner or repository name.",
      };
    }

    return {
      valid: true,
      owner,
      repository,
      normalizedUrl: `https://github.com/${owner}/${repository}`,
    };
  } catch {
    return {
      valid: false,
      message: "Invalid repository URL format.",
    };
  }
};
