if (/^\/o\/[^/]+\/?$/.test(location.pathname)) {
  document.getElementById("root")!.id = "stage";
  void import("../../overlay/src/main");
} else {
  void import("./main");
}
