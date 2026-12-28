import { homeForRole } from "../context/AuthContext.js";

// Where a person lands after login
export const landing = (role) => homeForRole(role);
