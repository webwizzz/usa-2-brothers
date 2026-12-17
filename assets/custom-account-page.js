document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".account-page__menu");
  const contentContainers = document.querySelectorAll("[data-content]");
  const accountUserContainer = document.querySelector(
    ".account-page__display-section"
  );
  const backButton = document.querySelector(
    ".account-page__back-button-mobile"
  );
  const currentPath = window.location.pathname;

  let activeTab = null;
  
  const disableScroll = () => {
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
  };

  const enableScroll = () => {
    document.body.style.overflow = "";
    document.body.style.position = "";
  };
  
  const resetTabs = () => {
    tabs.forEach((tab) => tab.classList.remove("is-open"));
    contentContainers.forEach((container) =>
      container.classList.remove("is-open")
    );
    accountUserContainer?.classList.remove("is-open");
  };

  const setActiveTab = (tab) => {
    activeTab = tab;
    tab.classList.add("is-open");
  };

  const showDefaultTab = () => {
    const defaultTab = currentPath.includes("/account/addresses")
      ? document.querySelector('[data-target="#customer_address"]')
      : currentPath.includes("/account")
      ? document.querySelector('[data-target="#orders"]')
      : null;

    if (defaultTab) {
      const targetId = defaultTab.getAttribute("data-target");
      const contentToShow = document.querySelector(targetId);

      resetTabs();
      setActiveTab(defaultTab);
      contentToShow?.classList.add("is-open");
    }
  };

  if (window.innerWidth > 749) showDefaultTab();
  else resetTabs();

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("data-target");
      const contentToShow = document.querySelector(targetId);

      resetTabs();
      setActiveTab(tab);
      contentToShow?.classList.add("is-open");

      if (window.innerWidth <= 749) {
        accountUserContainer?.classList.add("is-open");
        disableScroll();
      }
    });
  });

  backButton?.addEventListener("click", () => {
    resetTabs();
    enableScroll();
  });

  let resizeTimeout;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (window.innerWidth <= 749) {
        enableScroll();
      } else {
        resetTabs();
        if (activeTab) {
          const targetId = activeTab.getAttribute("data-target");
          const contentToShow = document.querySelector(targetId);

          activeTab.classList.add("is-open");
          contentToShow?.classList.add("is-open");
        } else {
          showDefaultTab();
        }
      }
    }, 300);
  });

  // Fetch POPcoin balance after page load and update the DOM
  const popFloater = new CustomEvent("pop-floater:opened");
  window.dispatchEvent(popFloater);

  setTimeout(() => {
    const getCookie = (name) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop().split(";").shift();
    };

    let popcoinCookies = getCookie("_shopify_y");

    if (!popcoinCookies) {
      console.error(
        "Error: Shopify session cookie not found. User may not be logged in."
      );
    } else {
      const url = `https://brand-loyalty.popclub.co.in/api/get-available-coins?shop=two-brothers-organic-farms-amorearth.myshopify.com&key=${popcoinCookies}`;

      fetch(url)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          let popcoinEls = document.querySelectorAll(".popcoin-amount");
          popcoinEls.forEach((el) => {
            el.innerHTML = data.coins;
          });
        })
        .catch((error) => {
          console.error("Network or Fetch Error:", error);
        });
    }
  }, 500);
});

function trackOrder() {
  window.location.href = "https://twobrothersfood.com/apps/parcelpanel";
}