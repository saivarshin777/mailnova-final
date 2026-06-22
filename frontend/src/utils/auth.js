export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("loggedInUser") || localStorage.getItem("user") || "null");
  } catch (_error) {
    return null;
  }
};

export const getHomeRoute = (role) => {
  if (role === "Admin") return "/admin";
  if (role === "Lead" || role === "Viewer") return "/lead-dashboard";
  return "/dashboard";
};

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("loggedInUser");
};

export const roleLabel = (role) => {
  if (role === "Admin") return "Admin";
  if (role === "Lead") return "Lead";
  if (role === "Viewer") return "Viewer";
  if (role === "Manager") return "Manager";
  return "User";
};
