// tv-nav.js
document.addEventListener('DOMContentLoaded', () => {
    // Inject global focus styles
    const style = document.createElement('style');
    style.innerHTML = `
        .tv-focused {
            outline: 6px solid #fde047 !important;
            outline-offset: 4px !important;
            box-shadow: 0 0 30px rgba(253, 224, 71, 0.8) !important;
            transform: scale(1.05) !important;
            z-index: 100 !important;
            transition: all 0.2s ease-out !important;
        }
    `;
    document.head.appendChild(style);

    const classFocusable = 'focusable';
    let currentFocus = null;

    function getFocusableElements() {
        return Array.from(document.querySelectorAll('.' + classFocusable));
    }

    function changeFocus(newFocus) {
        if (!newFocus) return;
        if (currentFocus) {
            currentFocus.classList.remove('tv-focused');
            currentFocus.blur();
        }
        currentFocus = newFocus;
        currentFocus.classList.add('tv-focused');
        currentFocus.focus();
    }

    // Initialize focus
    const elements = getFocusableElements();
    if (elements.length > 0) {
        const auto = elements.find(el => el.hasAttribute('autofocus'));
        changeFocus(auto || elements[0]);
    }

    document.addEventListener('keydown', (e) => {
        const UP = 38;
        const DOWN = 40;
        const LEFT = 37;
        const RIGHT = 39;
        const ENTER = 13;
        const RETURN = 10009; // Tizen specific return key
        const ESC = 27;
        const BACKSPACE = 8;

        if (!currentFocus) return;

        if (e.keyCode === UP || e.keyCode === DOWN || e.keyCode === LEFT || e.keyCode === RIGHT) {
            e.preventDefault();
            const elements = getFocusableElements();
            if (elements.length <= 1) return;

            const rect = currentFocus.getBoundingClientRect();
            let minDistance = Infinity;
            let nextFocus = null;

            elements.forEach(el => {
                if (el === currentFocus) return;
                const r = el.getBoundingClientRect();

                let valid = false;
                // Threshold overlap logic to allow diagonal-ish matching
                const centerXP = rect.left + rect.width / 2;
                const centerYP = rect.top + rect.height / 2;
                const centerXT = r.left + r.width / 2;
                const centerYT = r.top + r.height / 2;
                
                if (e.keyCode === UP && centerYT < centerYP) valid = true;
                if (e.keyCode === DOWN && centerYT > centerYP) valid = true;
                if (e.keyCode === LEFT && centerXT < centerXP) valid = true;
                if (e.keyCode === RIGHT && centerXT > centerXP) valid = true;

                if (valid) {
                    const dist = Math.sqrt(Math.pow(centerXT - centerXP, 2) + Math.pow(centerYT - centerYP, 2));

                    if (dist < minDistance) {
                        minDistance = dist;
                        nextFocus = el;
                    }
                }
            });

            if (nextFocus) {
                changeFocus(nextFocus);
            }
        } else if (e.keyCode === ENTER) {
            e.preventDefault();
            const tag = currentFocus.tagName.toUpperCase();
            if (tag === 'A' && currentFocus.getAttribute('href') === '#') {
                return; // Do nothing for dummy links
            }
            if ((tag === 'DIV' || tag === 'BUTTON') && !currentFocus.hasAttribute('onclick')) {
                // For this demo, if there's no scenario defined (i.e. no onclick) we do nothing on ENTER.
                return;
            }
            currentFocus.click();
        } else if (e.keyCode === RETURN || e.keyCode === ESC || e.keyCode === BACKSPACE) {
            e.preventDefault();
            window.history.back();
        }
    });

    // Provide mouse-based focus emulation just in case
    document.addEventListener('mouseover', (e) => {
        let target = e.target.closest('.' + classFocusable);
        if (target) {
            changeFocus(target);
        }
    });
});
