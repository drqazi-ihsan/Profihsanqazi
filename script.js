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
