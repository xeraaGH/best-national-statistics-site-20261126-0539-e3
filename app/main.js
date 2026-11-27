// Boot Iceland in Numbers: build the navigation, then render the route.
(function boot() {
  const nav = document.getElementById("nav");
  nav.innerHTML = ROUTES.map(function (r) {
    return '<a href="' + r.hash + '">' + esc(r.label) + "</a>";
  }).join("");
  document.getElementById("year").textContent = new Date().getFullYear();
  render();
})();
