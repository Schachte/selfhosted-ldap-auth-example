export const config = {
  secret: new TextEncoder().encode(
    process.env.JWT_SECRET || "change-me-in-production-use-long-random-string"
  ),
  cookieName: "auth_session",
  ldapUrl: process.env.LDAP_URL || "ldap://lldap:3890",
  ldapBaseDn: process.env.LDAP_BASE_DN || "dc=example,dc=com",
  loginUrl: process.env.LOGIN_URL || "/login",
  cookieDomain: process.env.COOKIE_DOMAIN || undefined,
  basePath: process.env.BASE_PATH || "",
  port: parseInt(process.env.PORT || "3000", 10),
  host: process.env.HOST || "0.0.0.0",
  isProduction: process.env.NODE_ENV === "production",
  tokenExpiry: "8h",
  cookieMaxAge: 60 * 60 * 8,
};
