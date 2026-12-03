/* Builds the Details panel ("what you have signed up for") from H data. */
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const table = (head, rows, cls = 'stack') => `<table class="${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(head[i])}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const P = H.project;
  const sec = [
    ['summary', 'Summary', `
      <p class="lead">${esc(P.name)} · ${esc(P.site)}</p>
      <div class="tiles">
        <div><b>450</b><span>sq ft plot (15′×30′)</span></div>
        <div><b>G+2</b><span>3 floors, 1 BHK each</span></div>
        <div><b>1,248</b><span>sq ft covered, total</span></div>
        <div><b>40′-6″</b><span>height to stair cabin top</span></div>
      </div>
      <p>Each floor has a bedroom with cupboard, a toilet, a drawing-cum-dining room, a kitchen with an open arch to the dining, and a 3′ wide balcony on the road and gali sides. A dog-leg stair on the north side connects all floors and the terrace. On the ground floor, the balcony zone becomes the entry porch with the gate, meter and water sump.</p>
      <h3>Area statement</h3>${table(['Item', 'Area', 'Metric'], H.areas, 'plain')}
      <h3>Levels and heights</h3>${table(['Level', 'Height'], H.heights, 'plain')}`],
    ['rooms', 'Rooms', table(['Room', 'Size (as drawn)', 'Floor finish', 'What\'s in it'], H.rooms)],
    ['openings', 'Doors & windows', `<h3>Doors</h3>${table(['Tag', 'Where', 'Size (W × H)', 'Specification'], H.doors)}<h3>Windows & ventilators</h3>${table(['Tag', 'Where', 'Size (W × H)', 'Sill', 'Specification'], H.windows)}`],
    ['electrical', 'Electrical', `<h3>Points on every floor</h3>${table(['Item', 'Qty', 'Where'], H.electrical.perFloor)}<h3>Common</h3>${table(['Item', 'Details'], H.electrical.common)}<h3>Wiring</h3>${table(['Circuit', 'Cable'], H.electrical.cables, 'plain')}`],
    ['plumbing', 'Plumbing', `<h3>Water supply</h3>${table(['Item', 'Details'], H.plumbing.water)}<h3>Drainage</h3>${table(['Item', 'Details'], H.plumbing.drainage)}<h3>Rain water</h3>${table(['Item', 'Details'], H.plumbing.rain)}<h3>Fixtures</h3>${table(['Where', 'Fixtures'], H.plumbing.fixtures)}`],
    ['structure', 'Structure & finishes', `<h3>Structure</h3>${table(['Element', 'Specification'], H.structure)}<h3>Finishes</h3>${table(['Where', 'Finish'], H.finishes)}`],
    ['drawing', 'Original drawing', `<p>The owner's FF–SF plan this model is built from.</p><img src="assets/original-plan.jpg" alt="Photo of the original first and second floor plan drawing" loading="lazy">`],
    ['notes', 'Notes', `<ol>${H.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ol><h3>Words used here</h3>${table(['Word', 'Meaning'], H.glossary, 'plain')}<p class="small">${esc(P.version)} · Source: ${esc(P.source)}</p>`]
  ];
  const el = document.getElementById('detBody');
  document.getElementById('detNav').innerHTML = sec.map(([id, t]) => `<a href="#d-${id}" data-id="${id}">${esc(t)}</a>`).join('');
  el.innerHTML = sec.map(([id, t, html]) => `<section id="d-${id}"><h2>${esc(t)}</h2>${html}</section>`).join('');
  document.getElementById('detNav').addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault();
    document.getElementById('d-' + a.dataset.id).scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
