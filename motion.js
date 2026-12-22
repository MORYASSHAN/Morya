/* Runs before the page paints. Visitors who ask for less motion get a still page. */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('motion');
