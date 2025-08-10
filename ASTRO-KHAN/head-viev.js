document.addEventListener("DOMContentLoaded", () => {
  const themeBtn = document.getElementById("theme-toggle");
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
  });

  const icons = document.querySelectorAll(".social-icons .icon");
  icons.forEach(icon => {
    icon.addEventListener("click", () => {
      const name = icon.dataset.name;
      console.log(`Открыт: ${name}`);

      icon.style.boxShadow = `0 0 6px var(--icon-color)`;
      setTimeout(() => {
        icon.style.boxShadow = "none";
      }, 250);
    });
  });
});
