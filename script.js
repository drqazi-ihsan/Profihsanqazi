
document.getElementById('year').textContent=new Date().getFullYear();

// Desktop: open a navigation dropdown as soon as the pointer enters it;
// close it as soon as the pointer leaves. No click is needed.
const navGroups = document.querySelectorAll('.top nav details.nav-group');
const hoverNavigation = window.matchMedia('(hover: hover) and (pointer: fine)');
function enableHoverNavigation() {
  navGroups.forEach((group) => {
    group.addEventListener('pointerenter', () => {
      if (hoverNavigation.matches) group.open = true;
    });
    group.addEventListener('pointerleave', () => {
      if (hoverNavigation.matches) group.open = false;
    });
    group.addEventListener('focusin', () => { group.open = true; });
    group.addEventListener('focusout', (event) => {
      if (!group.contains(event.relatedTarget)) group.open = false;
    });
    const summary = group.querySelector('summary');
    if (summary) {
      summary.addEventListener('click', (event) => {
        if (hoverNavigation.matches) {
          event.preventDefault();
          group.open = true;
        }
      });
    }
  });
}
enableHoverNavigation();
