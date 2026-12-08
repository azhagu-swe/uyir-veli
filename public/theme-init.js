(function () {
  try {
    var saved = localStorage.getItem('app-theme');
    var valid =
      saved === 'light' ||
      saved === 'dark' ||
      saved === 'paper' ||
      saved === 'abyss';
    var theme = valid
      ? saved
      : window.matchMedia &&
          window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme =
      theme === 'dark' || theme === 'abyss' ? 'dark' : 'light';
  } catch (e) {}
})();
