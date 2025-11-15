  const menuIdsToDisable = [
    'luckysheet-rightclick-menu',
    'luckysheet-rightclick-sheet-menu',
  ];

  const hideMenus = () => {
    menuIdsToDisable.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.style.display !== 'none') {
        el.style.display = 'none';
      }
    });
  };

  // Observe DOM changes 
  const observer = new MutationObserver(hideMenus);

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style'],
  });
  window.addEventListener('DOMContentLoaded', hideMenus);