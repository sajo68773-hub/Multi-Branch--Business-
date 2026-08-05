const asyncHandler = require("../../utils/asyncHandler");
const { ok } = require("../../utils/response");
const authService = require("./auth.service");

const REFRESH_COOKIE = "refreshToken";
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/v1/auth",
};

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({ email, password, ipAddress: req.ip });

  res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOptions);
  ok(res, { accessToken: result.accessToken, user: result.user });
});

const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE] || req.body.refreshToken;
  const result = await authService.refresh({ refreshToken });

  res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOptions);
  ok(res, { accessToken: result.accessToken });
});

const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE] || req.body.refreshToken;
  await authService.logout({ refreshToken });
  res.clearCookie(REFRESH_COOKIE, { path: "/api/v1/auth" });
  ok(res, { message: "Logged out" });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getUserWithRoles(req.user.id);
  ok(res, {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    branchId: user.branchId,
    roles: authService.roleNames(user),
  });
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword({ userId: req.user.id, ...req.body });
  ok(res, { message: "Password updated" });
});

module.exports = { login, refresh, logout, me, changePassword };
