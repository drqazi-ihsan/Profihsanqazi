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


// Expand each announcement category independently.
document.querySelectorAll('.news-more-button').forEach(button => {
  button.addEventListener('click', () => {
    const block = button.closest('.news-category-block');
    if (!block) return;
    const expanded = block.classList.toggle('expanded');
    button.textContent = expanded ? button.dataset.less : button.dataset.more;
    button.setAttribute('aria-expanded', String(expanded));
  });
});

// Render the daily refreshed academic opportunities in separate university and global sections.
(async function loadAcademicOpportunities() {
  const universityBox = document.getElementById('uap-automated-news-feed');
  const globalBox = document.getElementById('global-automated-news-feed');
  if (!universityBox || !globalBox) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[ch]);
  const render = (box, items, emptyMessage) => {
    const list = box.parentElement.querySelector('.news-feed');
    if (!list) return;
    if (!items.length) {
      box.innerHTML = '';
      return;
    }
    list.insertAdjacentHTML('beforeend', items.map(item =>
      '<li><span class="news-tag">' + esc(item.source || 'ACADEMIC OPPORTUNITY') +
      (item.published ? ' · ' + esc(item.published) : '') +
      (item.deadline ? ' · Deadline: ' + esc(item.deadline) : '') +
      '</span><strong>' + esc(item.title) + '</strong><br>' +
      (item.summary ? esc(item.summary) + '<br>' : '') +
      '<a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">View original announcement ↗</a></li>'
    ).join(''));
    box.innerHTML = '';
  };
  try {
    const response = await fetch('news-feed.json?updated=' + Date.now(), {cache:'no-store'});
    if (!response.ok) throw new Error('Feed unavailable');
    const data = await response.json();
    const today = new Date(); today.setHours(0,0,0,0);
    const current = (Array.isArray(data.items) ? data.items : []).filter(item => {
      if (!item.deadline) return true;
      const deadline = new Date(item.deadline + 'T23:59:59');
      return !Number.isNaN(deadline.getTime()) && deadline >= today;
    });
    const universityItems = current.filter(item =>
      /^(UAP Peshawar|University of Agriculture Peshawar)$/i.test(item.category || '') ||
      /aup\.edu\.pk/i.test(item.url || '')
    );
    const globalItems = current.filter(item => !universityItems.includes(item));
    render(universityBox, universityItems, 'No additional university announcements are available in the automatic feed right now.');
    render(globalBox, globalItems, 'No newly collected global or Pakistan-wide opportunities are available right now.');
    if (data.updated) {
      const stamp = '<p class="news-feed-status">Feed last refreshed: ' + esc(new Date(data.updated).toLocaleString()) + ' · Confirm details with the original provider.</p>';
      globalBox.insertAdjacentHTML('beforeend', stamp);
    }
  } catch (error) {
    const message = '<p class="news-feed-status">The automatic feed is temporarily unavailable. Please use the official links listed in this section.</p>';
    universityBox.innerHTML = message;
    globalBox.innerHTML = message;
  }
})();
