(function () {
    'use strict';

    if (window.autoAcceptAgent) {
        window.autoAcceptAgent.stop();
    }

    class AutoAcceptAgent {
        constructor() {
            this.running = false;
            this.interval = null;
            this.clicks = 0;
            this.clickedElements = new WeakMap();
        }

        start() {
            if (this.running) return;

            this.running = true;
            console.log('AutoAccept started');

            this.interval = setInterval(() => {
                this.scan();
            }, 1000);
        }

        stop() {
            this.running = false;

            if (this.interval) {
                clearInterval(this.interval);
                this.interval = null;
            }

            console.log('AutoAccept stopped');
        }

        scan() {
            const candidates = document.querySelectorAll(
                'button, span, [role="button"], [class*="cursor-pointer"]'
            );

            for (const element of candidates) {

                const text = (
                    element.textContent || ''
                ).trim().toLowerCase();

                if (!text) continue;

                const valid =
                    text === 'accept all' ||
                    text === 'accept' ||
                    text === 'run' ||
                    text === 'run command' ||
                    text === 'apply' ||
                    text === 'execute' ||
                    text === 'resume' ||
                    text === 'resume conversation' ||
                    text === 'try again';

                if (!valid) continue;

                if (!this.isVisible(element)) continue;

                const lastClick = this.clickedElements.get(element);

                if (
                    lastClick &&
                    Date.now() - lastClick < 5000
                ) {
                    continue;
                }

                this.clickedElements.set(
                    element,
                    Date.now()
                );

                this.realClick(element);

                this.clicks++;

                console.log(
                    `[AutoAccept] Clicked "${text}" (${this.clicks})`
                );

                break;
            }
        }

        isVisible(element) {
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();

            return (
                style.display !== 'none' &&
                style.visibility !== 'hidden' &&
                style.opacity !== '0' &&
                rect.width > 0 &&
                rect.height > 0
            );
        }

        realClick(element) {

            const rect =
                element.getBoundingClientRect();

            const x =
                rect.left + rect.width / 2;

            const y =
                rect.top + rect.height / 2;

            const events = [
                'pointerdown',
                'mousedown',
                'pointerup',
                'mouseup',
                'click'
            ];

            events.forEach(type => {
                element.dispatchEvent(
                    new MouseEvent(type, {
                        bubbles: true,
                        cancelable: true,
                        clientX: x,
                        clientY: y,
                        view: window
                    })
                );
            });

            if (typeof element.click === 'function') {
                element.click();
            }
        }
    }

    window.autoAcceptAgent =
        new AutoAcceptAgent();

    window.autoAcceptAgent.start();

})();
