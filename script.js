document.getElementById('year').textContent=new Date().getFullYear();

// Desktop: keep a dropdown open while the pointer is anywhere inside the
// navigation band, including while moving from its heading into the list.
const nav = document.querySelector('.top nav');
const navGroups = nav ? nav.querySelectorAll('details.nav-group') : [];
const hoverNavigation = window.matchMedia('(hover: hover) and (pointer: fine)');

function closeNavigation(except = null) {
  navGroups.forEach((group) => {
    if (group !== except) group.open = false;
  });
}

navGroups.forEach((group) => {
  group.addEventListener('pointerenter', () => {
    if (!hoverNavigation.matches) return;
    closeNavigation(group);
    group.open = true;
  });

  group.addEventListener('focusin', () => {
    closeNavigation(group);
    group.open = true;
  });

  group.addEventListener('focusout', (event) => {
    if (!nav || !nav.contains(event.relatedTarget)) {
      closeNavigation();
    }
  });

  const summary = group.querySelector('summary');
  if (summary) {
    summary.addEventListener('click', (event) => {
      if (hoverNavigation.matches) {
        event.preventDefault();
        group.open = true;
      }
      // On touch devices, leave the native <details> toggle in control.
    });
  }
});

// Do not close on leaving an individual heading: the pointer may be moving
// into its dropdown. Close only after leaving the entire navigation area.
if (nav) {
  nav.addEventListener('pointerleave', () => {
    if (hoverNavigation.matches) closeNavigation();
  });
}

// On touch devices, tapping elsewhere closes any open dropdown.
document.addEventListener('pointerdown', (event) => {
  if (hoverNavigation.matches || !nav || nav.contains(event.target)) return;
  closeNavigation();
});


// Apply the compact horizontal navigation treatment only on Android devices.
if (/Android/i.test(navigator.userAgent)) {
  document.documentElement.classList.add('android-device');
}


// Render the daily refreshed academic opportunities feed.
(async function loadAcademicOpportunities() {
  const container = document.getElementById('automated-news-feed');
  if (!container) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[ch]);
  try {
    const response = await fetch('news-feed.json?updated=' + Date.now(), {cache:'no-store'});
    if (!response.ok) throw new Error('Feed unavailable');
    const data = await response.json();
    const items = Array.isArray(data.items) ? data.items : [];
    const today = new Date(); today.setHours(0,0,0,0);
    const current = items.filter(item => {
      if (!item.deadline) return true;
      const deadline = new Date(item.deadline + 'T23:59:59');
      return !Number.isNaN(deadline.getTime()) && deadline >= today;
    });
    if (!current.length) {
      container.innerHTML = '<p class="news-feed-status">No newly indexed opportunities are available at present. Please check the official portals listed above.</p>';
      return;
    }
    const groups = [...new Set(current.map(item => item.category || 'Academic opportunities'))];
    container.innerHTML = '<h3>Latest automatically collected opportunities</h3>' + groups.map(group => {
      const rows = current.filter(item => (item.category || 'Academic opportunities') === group);
      return '<section class="auto-news-group"><h4>' + esc(group) + '</h4><ul class="auto-news-list">' +
        rows.map(item => '<li><span class="auto-news-meta">' + esc(item.source || 'Source') +
          (item.published ? ' · ' + esc(item.published) : '') +
          (item.deadline ? ' · Deadline: ' + esc(item.deadline) : '') +
          '</span><strong>' + esc(item.title) + '</strong>' +
          (item.summary ? '<p>' + esc(item.summary) + '</p>' : '') +
          '<a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">View original announcement ↗</a></li>').join('') +
        '</ul></section>';
    }).join('') + (data.updated ? '<p class="news-feed-status">Feed last refreshed: ' + esc(new Date(data.updated).toLocaleString()) + ' · Confirm details with the original provider.</p>' : '');
  } catch (error) {
    container.innerHTML = '<p class="news-feed-status">The automatic feed is temporarily unavailable. Please use the official opportunity portals listed above.</p>';
  }
})();
