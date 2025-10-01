export function isApiSuccessful(response) {
  return response?.meta?.requestStatus === "fulfilled";
}
