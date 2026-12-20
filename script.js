
document.getElementById('year').textContent=new Date().getFullYear();

// Navigation menus open on hover and close when the pointer leaves.
// Touch devices retain the native tap-to-open/tap-to-close behaviour.
const navGroups = document.querySelectorAll('.top nav details.nav-group');
const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (supportsHover) {
  navGroups.forEach((group) => {
    group.addEventListener('mouseenter', () => { group.open = true; });
    group.addEventListener('mouseleave', () => { group.open = false; });
    group.addEventListener('focusout', (event) => {
      if (!group.contains(event.relatedTarget)) group.open = false;
    });
  });
}
