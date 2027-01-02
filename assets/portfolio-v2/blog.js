(() => {
  const menu = document.querySelector('.menu-toggle'), links = document.querySelector('#navlinks');
  menu.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    links.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }));
  const search = document.querySelector('#blog-search');
  if (!search) return;
  const cards = [...document.querySelectorAll('.blog-card')];
  const empty = document.querySelector('#blog-empty');
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    for (const card of cards) {
      card.hidden = !card.textContent.toLowerCase().includes(query);
      if (!card.hidden) shown++;
    }
    empty.hidden = shown !== 0;
  });
})();
