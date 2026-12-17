// <tbrb-pick-card> — snippets/tbrb-pick-card.liquid. Loaded once in layout/theme.liquid.
// Keeps price, % badge, hidden variant id and button state in step with the size dropdown.
// Once the selected variant is in the cart the button becomes a − qty + stepper (cart:updated keeps every card in sync).
// Sold-out variant → Notify me opens STOQ's (Restock Rocket) popup via its public window._RestockRocket.openModal.
// The card owns that button: STOQ's own injection only fills the first card per product and ignores size changes.
if (!customElements.get('tbrb-pick-card')) {
  const root = window.Shopify?.routes?.root || '/';

  // One cart snapshot for all cards: filled from cart:updated payloads, cart.js only when none seen yet.
  const pickCart = {
    cart: null,
    req: null,
    get() {
      if (this.cart) return Promise.resolve(this.cart);
      return (this.req ||= fetch(`${root}cart.js`)
        .then((r) => r.json())
        .then((c) => (this.cart = c))
        .finally(() => { this.req = null; }));
    },
  };

  // Resolves true once STOQ's API exists. One shared check: after window load, every 250ms for max 3s (12 tries),
  // then gives up → app off/blocked, cards keep the disabled Sold Out button.
  let stoqReady = null;
  const whenStoq = () => (stoqReady ||= new Promise((resolve) => {
    const ok = () => typeof window._RestockRocket?.openModal === 'function';
    if (ok()) return resolve(true);
    const poll = () => {
      let tries = 0;
      const timer = setInterval(() => {
        if (ok() || ++tries >= 12) {
          clearInterval(timer);
          resolve(ok());
        }
      }, 250);
    };
    if (document.readyState === 'complete') poll();
    else window.addEventListener('load', poll, { once: true });
  }));

  // /products/<handle>.js is the product shape STOQ's modal expects (it fetches the same URL itself).
  const productJs = {};
  const getProduct = (handle) => (productJs[handle] ||= fetch(`${root}products/${handle}.js`)
    .then((r) => {
      if (!r.ok) throw new Error(`products/${handle}.js ${r.status}`);
      return r.json();
    })
    .catch((err) => {
      delete productJs[handle];
      throw err;
    }));

  customElements.define('tbrb-pick-card', class extends HTMLElement {
    connectedCallback() {
      this.ctrl = new AbortController();
      const { signal } = this.ctrl;
      this.addEventListener('change', (e) => this.onSelect(e), { signal });
      this.addEventListener('click', (e) => (e.target.closest('[data-pick-notify]') ? this.onNotify() : this.onStep(e)), { signal });
      document.documentElement.addEventListener('cart:updated', (e) => {
        if (!e.detail?.cart) return;
        pickCart.cart = e.detail.cart;
        this.sync(e.detail.cart);
      }, { signal });
      // client-rendered cards (Wizzy search) can't know the cart server-side: read it on connect
      if (this.hasAttribute('data-pick-sync')) pickCart.get().then((cart) => this.sync(cart)).catch(() => {});
      whenStoq().then((ok) => {
        this.stoq = ok;
        if (this.isConnected) this.updateNotify();
      });
    }

    disconnectedCallback() {
      this.ctrl?.abort();
    }

    get variantId() {
      return Number(this.querySelector('[data-pick-id]').value);
    }

    onSelect(e) {
      const select = e.target.closest('[data-pick-select]');
      if (!select) return;
      const opt = select.selectedOptions[0];
      const badge = this.querySelector('[data-pick-badge]');
      const btn = this.querySelector('[data-pick-atc]');
      const soldOut = opt.hasAttribute('data-soldout');
      this.querySelector('[data-pick-price]').textContent = opt.dataset.money;
      const compare = this.querySelector('[data-pick-compare]');
      if (compare) {
        compare.textContent = opt.dataset.compare;
        compare.hidden = !opt.dataset.compare;
      }
      this.querySelector('[data-pick-id]').value = opt.value;
      if (badge) {
        const pct = Number(opt.dataset.pct);
        badge.hidden = pct < 1;
        badge.querySelector('[data-pick-pct]').textContent = pct + '%';
      }
      btn.disabled = soldOut;
      // loader-button wraps the label in .loader-button__text next to its spinner; only swap the label
      (btn.querySelector('.loader-button__text') || btn).textContent = soldOut ? btn.dataset.soldOut : btn.dataset.label;
      this.updateNotify();
      pickCart.get().then((cart) => this.sync(cart)).catch(() => {});
    }

    // Notify me replaces the disabled Sold Out button (CSS :has) while the selected variant is sold out.
    updateNotify() {
      const notify = this.querySelector('[data-pick-notify]');
      if (!notify) return;
      notify.hidden = !(this.stoq && this.dataset.handle && this.querySelector('[data-pick-atc]').disabled);
    }

    async onNotify() {
      const notify = this.querySelector('[data-pick-notify]');
      notify.setAttribute('aria-busy', 'true');
      try {
        window._RestockRocket.openModal(await getProduct(this.dataset.handle), this.variantId);
      } catch (err) {
        console.error(err);
      } finally {
        notify.removeAttribute('aria-busy');
      }
    }

    // Show the stepper with the cart qty of the selected variant (all its lines), or the button when 0.
    sync(cart) {
      const qty = cart.items
        .filter((item) => item.variant_id === this.variantId)
        .reduce((sum, item) => sum + item.quantity, 0);
      this.querySelector('[data-pick-atc]').hidden = qty > 0;
      this.querySelector('[data-pick-qty]').hidden = qty < 1;
      this.querySelector('[data-pick-count]').textContent = qty;
    }

    async onStep(e) {
      const step = e.target.closest('[data-pick-step]');
      if (!step) return;
      const box = this.querySelector('[data-pick-qty]');
      box.setAttribute('aria-busy', 'true');
      try {
        const cart = await pickCart.get();
        const line = cart.items.filter((item) => item.variant_id === this.variantId).pop();
        if (!line) return this.sync(cart);
        const res = await fetch(`${root}cart/change.js`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ id: line.key, quantity: line.quantity + Number(step.dataset.pickStep) }),
        });
        if (!res.ok) {
          // stale snapshot (line key gone): drop it and show the real cart
          pickCart.cart = null;
          return this.sync(await pickCart.get());
        }
        // drawer picks this write up through its cart watcher; this event syncs the cards + other listeners
        document.documentElement.dispatchEvent(new CustomEvent('cart:updated', { bubbles: true, detail: { cart: await res.json() } }));
      } catch (err) {
        console.error(err);
      } finally {
        box.removeAttribute('aria-busy');
      }
    }
  });
}
