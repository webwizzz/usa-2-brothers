const popArrowSvg = '<svg class="pop-arrow" width="18" height="15" viewBox="0 0 18 15" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M9.88326 12.9173L9.88327 12.9177C9.89143 13.1844 9.98336 13.4133 10.1634 13.5934C10.3447 13.7746 10.5755 13.8629 10.8437 13.8629C11.1118 13.8629 11.3427 13.7746 11.524 13.5934L16.938 8.17931C17.0335 8.08386 17.1049 7.97666 17.1478 7.85745L17.1481 7.85673C17.1881 7.74374 17.2075 7.62414 17.2075 7.49902C17.2075 7.37385 17.1881 7.25189 17.1491 7.13376L17.1488 7.13285C17.1064 7.00688 17.0342 6.89975 16.9335 6.81419L11.524 1.40468C11.3427 1.22341 11.1118 1.13516 10.8437 1.13516C10.5755 1.13516 10.3447 1.22341 10.1634 1.40468C9.98336 1.5847 9.89143 1.81366 9.88327 2.08037L9.88326 2.08073C9.87566 2.35011 9.96043 2.5828 10.1429 2.76525L13.9131 6.53542L2.0044 6.76113C1.73491 6.76147 1.50176 6.85429 1.31509 7.04031L1.31473 7.04068C1.12837 7.22768 1.03555 7.46133 1.03555 7.73144C1.03555 8.00156 1.12838 8.23505 1.31491 8.42157C1.50188 8.60854 1.73558 8.70176 2.00586 8.70178L2.0087 8.70173L13.8993 8.47636L10.1429 12.2328C9.96043 12.4152 9.87566 12.6479 9.88326 12.9173Z" fill="#fff" stroke="#5E3654" stroke-width="0.3"/> </svg>';

function popDebounce(func, timeout = 300) {
  let timer;
  return (...args) => {
    if (!timer) {
      func.apply(this, args);
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
    }, timeout);
  };
}

// Event Delegation
document.addEventListener('click', popDebounce(function (event) {
  const target = event.target;

  if (target === document.querySelector('#popModal')) {
    document.querySelector('#popModal').style.display = "none";
    document.querySelector("#pop-club-quick-buy3")?.removeAttribute('disabled');
    document.body.classList.remove('popcoinShow');
    removePopHash();
    renderPopPrices();
  } else if (target === document.querySelector('.pop_club_cart input#buy-with-pop-coins')) {
    // Handle .pop_club_cart click
    popCartDrawerDisc();
  } else if (target === document.querySelector('.pdp_popcoin input#buy-with-pop-coins')) {
    // Handle .pdp_popcoin click
    popPdpDisc();
  }
  else if (target === document.querySelector('.cart_page_popcoin input#buy-with-pop-coins')) {
    popCartPageDisc();
  }
  else if (target === document.querySelector('.atc_popclub input#buy-with-pop-coins')) {
    popAtcDisc();
  }
  else if(target.closest('.collection-product-form-container ')){
    setTimeout(()=>{
      updateProductCards();
    },500)
  }
  // else if (target.closest('.popover__close-button')) {
  //   document.querySelector("#pop-club-quick-buy3")?.classList.remove('hidden');
  // }
  // else if (target.closest('product-item button.product-item__cta[loader]')) {
  //   $('button#pop-club-quick-buy3').addClass('hidden');
  //   setTimeout(() => {
  //     $('.popover__close-button').attr('onclick', 'popFloaterClose()');
  //   }, 200);
  // }
}, 500));


function popModalClose(event) {

  // console.log("clikedddds");
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  if (!event.target.closest('#popclub_iframe')) {
    // console.log('POP Function Called');
    document.querySelector('#popModal').style.display = "none";
    document.querySelector("#pop-club-quick-buy3")?.removeAttribute('disabled');
    document.body.classList.remove('popcoinShow');
    removePopHash();
    renderPopPrices();
  }
}

function popModalCloseHandle(event) {
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
}

function updatePdpPrice(currVariantObj) {

  popCurrVariant.price = (currVariantObj.price);
  popCurrVariant.available = currVariantObj.available;
  renderPopPrices(true);

}

// Cart Drawer Discount Coupon Create
async function popCartDrawerDisc() {
  const popDiv = $('.pop_club_cart');

  if (popDiv.find('input#buy-with-pop-coins').prop('checked')) {
    // $(popCartDrawerBtn).attr('popdisabled', '');
    popDiv.addClass('pop-disc-apply');
  }
  else {
    removeDiscount();
  }

  // Function to add a loading indicator
  function addLoader() {
    // $(popCartDrawerBtn).attr('popdisabled', '');
    popDiv.addClass('pop-disc-apply');
  }

  // Function to remove the loading indicator
  function removeLoader() {
    $(popCartDrawerBtn).removeAttr('popdisabled');
    popDiv.removeClass('pop-disc-apply');
  }

  try {
    // Fetch cart data
    const cartData = await $.getJSON('/cart.js');
    // Apply the discount code with loading indicators
    createPopDiscountCart(cartData, addLoader, removeLoader, popDiv);
  } catch (error) {
    console.error('Error in popCartPageDisc:', error);
    // Handle any errors that occur during cart data fetching or discount creation
  }
}


function popClubCartTotal(cartObj) {
  let cartTotal = 0;

  $.each(cartObj.items, function (index, line_item) {
    if (!excludedProduct_mp.has(line_item.product_id.toString())) {
      cartTotal += (line_item.final_price / 100) * line_item.quantity;
    }
  });

  return cartTotal;
}

const excludedProduct_mp = new Map();
// Store Excluded Products
function storeExcludedProducts(dataExcluded) {
  if (dataExcluded.indexOf(',') >= 0) {
    $.each(dataExcluded.split(','), function (index, el) {
      let currProdId = el.slice(el.lastIndexOf('/') + 1);
      excludedProduct_mp.set(currProdId, true);
    });
  } else {
    let currProdId = dataExcluded.slice(dataExcluded.lastIndexOf('/') + 1);
    excludedProduct_mp.set(currProdId, true);
  }
}


// Cart Analytics
async function cartSession() {
  try {
    const cookies = document.cookie.split('; ').reduce((cookieObj, cookie) => {
      const [name, value] = cookie.split('=');
      cookieObj[name] = value;
      return cookieObj;
    }, {});

    const sessionKey = cookies['_popcoin_session'];

    if (sessionKey) {
      console.log('Cookies available');
      return;
    }

    console.log('Cookies not available');

    const keySession = sessionStorage.getItem('popClubSession');

    if (!keySession) {
      console.log('Cookies null or undefined');
      return;
    }

    console.log('Cookies not available & generated');
    const now = new Date();
    const expirationTime = 1 * 60 * 60 * 1000; // 1 hour in milliseconds
    now.setTime(now.getTime() + expirationTime);

    const session_value = "first";
    document.cookie = `_popcoin_session=${session_value}; expires=${now.toUTCString()}; path=/`;
    console.log(Shopify.shop);

    const response = await $.ajax({
      url: `https://brand-loyalty.popclub.co.in/api/get/active/sessions`,
      data: {
        session_id: keySession,
        shop: Shopify.shop
      }
    });

    if (response) {
      console.log(response);
    } else {
      throw new Error('Failed to fetch session data');
    }
  } catch (error) {
    console.error('Error in cartSession:', error);
  }
}


// Cart Drawer Discount Coupon Create
async function createPopDiscountCart(cartData, addLoader, removeLoader, el) {
  try {
    // Removing the Coupon Code
    removeDiscount();

    let ch = el.find('input#buy-with-pop-coins').prop('checked');

    // Enable Loader
    if (ch === true) {
      addLoader();
    }

    const brandData = JSON.parse(sessionStorage.getItem('popBrandData'));
    const popUserData = JSON.parse(sessionStorage.getItem('popUserData'));

    const percRedeem = brandData.redeem;
    const coinBal = popUserData.coins;

    const currPopPrice = popClubCartTotal(cartData);
    console.log(currPopPrice);

    const currPopDisc = Math.min(Math.round((percRedeem / 100) * (currPopPrice)), coinBal);

    // const key = document.cookie.split('; ').find((row) => row.startsWith('_shopify_s='))?.split('=')[1];
    const key = sessionStorage.getItem('popClubSession');

    const price = cartData.items_subtotal_price / 100;
    let variants = '';

    $.each(cartData.items, function (index, dataVar) {
      variants += dataVar.variant_id + '-' + dataVar.quantity + ',';
    });

    const parameters = `?cart=${price}&shop=${Shopify.shop}&key=${key}&variants=${variants}`;

    if (ch && price > 0) {

      el.find('label#buy-with-pop-coins-label').html(`Rs. ${currPopDisc} | Saved Using <img src="${brandData.popcoins_icon}" style="height: 25px; width: 25px;" />coins`);

      if (el.hasClass('cart_page_popcoin')) {
        $(popCartPageSubtotal).html(`Rs. ${(price - currPopDisc).toFixed(2)} INR`);
      } else if (el.hasClass('pop_club_cart')) {
        $(popCartDrawerSubtotal).html(`Rs. ${(price - currPopDisc).toFixed(2)}`);
      }

      const response = await $.getJSON('https://brand-loyalty.popclub.co.in/api/get-coins-cart-discount' + parameters);

      if (response.success) {
        let date = new Date();
        date.setTime(date.getTime() + (60 * 60 * 1000));
        const expires = '; expires=' + date.toUTCString();
        document.cookie = "discount_code=" + response.code + expires + '; path=/';
        // await fetch(`/discount/${response.code}`);
      } else {
        // Handle API response indicating failure
        console.error('Failed to get discount data:', response.error_message);
      }
    } else {
      el.find('label#buy-with-pop-coins-label').html(`Save Rs. ${currPopDisc} Using <img src="${brandData.popcoins_icon}" style="height: 25px; width: 25px;" />coins`);
      if (el.hasClass('cart_page_popcoin')) {
        $(popCartPageSubtotal).html(`Rs. ${price.toFixed(2)} INR`);
      } else if (el.hasClass('pop_club_cart')) {
        $(popCartDrawerSubtotal).html(`Rs. ${price.toFixed(2)}`);
      }
      removeDiscount();
    }

    removeLoader();
  } catch (error) {
    console.error('Error in createPopDiscountCart:', error);
    // Handle any other unexpected errors
  }
}


// Cart Page Discount Coupon Create
async function popCartPageDisc() {
  // Check if the user is on the cart page
  if (window.location.href.indexOf('/cart') >= 0) {

    const popDiv = $('.cart_page_popcoin');

    if (popDiv.find('input#buy-with-pop-coins').prop('checked')) {
      // $(popCartPageBtn).attr('popdisabled', '');
      popDiv.addClass('pop-disc-apply');
    }
    else {
      removeDiscount();
    }

    // Function to add a loading indicator
    function addLoader() {
      // $(popCartPageBtn).attr('popdisabled', '');
      popDiv.addClass('pop-disc-apply');
    }

    // Function to remove the loading indicator
    function removeLoader() {
      // $(popCartPageBtn).removeAttr('popdisabled');
      popDiv.removeClass('pop-disc-apply');
    }

    try {
      // Fetch cart data
      const cartData = await $.getJSON('/cart.js');

      // Apply the discount code with loading indicators
      createPopDiscountCart(cartData, addLoader, removeLoader, popDiv);
    } catch (error) {
      console.error('Error in popCartPageDisc:', error);
      // Handle any errors that occur during cart data fetching or discount creation
    }
  }
}


// Cart Page Discount Coupon Create
async function popAtcDisc() {
  // Check if the user is on the cart page

  const popDiv = $('.atc_popclub');
  // Function to add a loading indicator
  function addLoader() {
    $('#cart-notification-form [name="checkout"]').attr('popdisabled', '');
    popDiv.addClass('loader');
  }

  // Function to remove the loading indicator
  function removeLoader() {
    $('#cart-notification-form [name="checkout"]').removeAttr('popdisabled', '');
    popDiv.removeClass('loader');
  }

  try {
    // Fetch cart data
    const cartData = await $.getJSON('/cart.js');

    // Apply the discount code with loading indicators
    createPopDiscountCart(cartData, addLoader, removeLoader, popDiv);
  } catch (error) {
    console.error('Error in popCartPageDisc:', error);
    // Handle any errors that occur during cart data fetching or discount creation
  }

}

let popPriceTimeout;
function renderPopPrices(useLocal = false) {
  clearTimeout(popPriceTimeout);
  popPriceTimeout = setTimeout(() => {
    load_renderPopPrices(useLocal)
  }, 1500);
}

// Refresh, Onload Function 
async function load_renderPopPrices(useLocal = false) {
  try {

    removeDiscount();

    // const isCurrencyINR = sessionStorage.getItem('buckscc_customer_currency') && sessionStorage.getItem('buckscc_customer_currency').indexOf('INR') === -1 || document.body.classList.contains('currNINR') || (document.querySelector('.buckscc-currency-box .bucks-selected')?.innerHTML.indexOf('INR') === -1);
    const isCurrencyINR = false;
    if (isCurrencyINR) {
      $('.pop_club_cart, .cart_page_popcoin, .pop-club-listing, .manual_class_cart__price_down, .pdp_popcoin').remove();
      $('.pop-star1').addClass('currHidden');
      // $(popCartDrawerBtn + ', ' + popCartPageBtn).removeAttr('popdisabled');
      $('#pop-club-product-detail').addClass('hidden');
      $('body').removeClass('popIsLoading');
      return;
    }
    else {
      $('.pop-star1').removeClass('currHidden');
      $('#pop-club-product-detail').removeClass('hidden');
    }

    // $(popCartDrawerBtn).attr('popdisabled', '');
    // $(popCartPageBtn).attr('popdisabled', '');
    $('body').removeClass('popIsLoading');

    if ($('.pop_club_cart').length === 0) {
      $(`<div class="pop_club_cart hidden" style="margin-bottom: 10px;"> <div class="pop-disc"> <div class="pop-disc-loader"></div> <span>Applying your POPcoins discount</span> </div> <input type="checkbox" id="buy-with-pop-coins" name="popcoins" value="1" style="display: none;" > <label for="popcoins" id="buy-with-pop-coins-label"></label> </div>`).insertAfter(popCartDrawerDiv);
    }

    if ($('.cart_page_popcoin').length === 0 && window.location.href.indexOf('/cart') >= 0) {
      $(`<div class="cart_page_popcoin hidden"> <div class="pop-disc"> <div class="pop-disc-loader"></div> <span>Applying your POPcoins discount</span> </div> <input type="checkbox" id="buy-with-pop-coins" name="popcoins" value="1" style="display: none;" > <label for="popcoins" id="buy-with-pop-coins-label"></label> </div>`).insertAfter(popCartPageDiv);
    }

    sessionStorage.removeItem('popPdpAtc');

    const key = sessionStorage.getItem('popClubSession');
    const popCartToken = document.cookie.split('; ').find((row) => row.startsWith('cart'))?.split('=')[1];
    const parameters = `?shop=${Shopify.shop}&key=${key}&carttoken=${popCartToken}`;

    let brandData;

    if (!sessionStorage.getItem('popBrandData')) {
      brandData = await $.getJSON(`https://brand-loyalty.popclub.co.in/api/get-brand?shop=${Shopify.shop}`);
      sessionStorage.setItem('popBrandData', JSON.stringify(brandData));
    } else {
      brandData = JSON.parse(sessionStorage.getItem('popBrandData'));
    }

    if (brandData.excluded_products !== null) {
      storeExcludedProducts(brandData.excluded_products);
    }

    let popUserData;

    if (useLocal === false) {
      popUserData = await $.getJSON(`https://brand-loyalty.popclub.co.in/api/get-available-coins${parameters}`);
      sessionStorage.setItem('popUserData', JSON.stringify(popUserData));
    } else {
      popUserData = JSON.parse(sessionStorage.getItem('popUserData'));

      if (!popUserData) {
        popUserData = await $.getJSON(`https://brand-loyalty.popclub.co.in/api/get-available-coins${parameters}`);
        sessionStorage.setItem('popUserData', JSON.stringify(popUserData));
      }
    }

    if (window.location.href.includes('/products')) {
      updatePDPEarn(brandData);
    }

    const isCurrencyINR1 = false;
    if (isCurrencyINR1) {
      $('.pop_club_cart, .cart_page_popcoin, .pop-club-listing, .manual_class_cart__price_down, .pdp_popcoin').remove();
      $('.pop-star1').addClass('currHidden');
      // $(popCartDrawerBtn + ', ' + popCartPageBtn).removeAttr('popdisabled');
      $('body').removeClass('popIsLoading');
      return;
    }
    else {
      $('.pop-star1').removeClass('currHidden');
    }

    const cartData = await $.getJSON('/cart.js');
    sessionStorage.setItem('popUserData', JSON.stringify(popUserData));

    updateEarnCallout(cartData, brandData, popUserData);
    updatePopClub(cartData, brandData, popUserData);
    updateBottomBar(brandData, popUserData);

    if (popUserData.success === true) {
      updateProductCards();
    }

  } catch (error) {
    console.error('Error in load_renderPopPrices:', error);
    $('body').removeClass('popIsLoading');
    // Handle any errors that occur during data fetching or UI updates
  }
}

async function updateEarnCallout(cartData, brandData, popUserData) {
  try {

    const popIconAPI = brandData.popcoins_icon;

    // Function to calculate issue coins
    function calculateIssueCoins(price, quantity, issuance) {
      const priceValue = Math.floor(price);
      let roundedPrice = 0;
      if (priceValue > 19) {
        const modulePrice = priceValue % 20;
        roundedPrice = priceValue - modulePrice;
      }

      return Math.round((issuance / 100) * roundedPrice) * quantity;
    }

    // Function to create HTML for issue coins
    function createIssueCoinsHTML(issueCoins) {
      return `<p id='product-issuance-msg'> Earn <span class='pop-img'> <img src='${popIconAPI}' width='20' height='21'> </span> <span class="pop-issue-coins">${issueCoins}</span> </p>`;
    }

    // Update Cart Drawer
    setTimeout(() => {
      $(popCartDrawerItems).each(function (i) {
        const price_len = (cartData['items'][i].final_price.toString().length) - 2;
        const quantity = cartData['items'][i].quantity;
        const price = parseInt(cartData['items'][i].final_price.toString().slice(0, price_len) + "." + cartData['items'][i].final_price.toString().slice(price_len));
        const issueCoins = calculateIssueCoins(price, quantity, brandData.issuance);
        const newstring = createIssueCoinsHTML(issueCoins);

        const oldItems = $(this).find(".manual_class_cart__price_down");
        oldItems.remove();

        if (issueCoins > 0) {
          $("<div class='manual_class_cart__price_down'></div>").insertAfter($(this).find(popCartDrawerEarnPrice)).html(newstring);
        }
      });
    }, 500);

    // Update Cart Page
    $(popCartPageItems).each(function (j) {
      const price_len = (cartData['items'][j].price.toString().length) - 2;
      const quantity = cartData['items'][j].quantity;
      const price = parseInt(cartData['items'][j].price.toString().slice(0, price_len) + "." + cartData['items'][j].price.toString().slice(price_len));
      const issueCoins = calculateIssueCoins(price, quantity, brandData.issuance);
      const newstring = createIssueCoinsHTML(issueCoins);

      const oldItems = $(this).find(".manual_class_cart__price_down");
      oldItems.remove();

      if (issueCoins > 0) {
        $("<div class='manual_class_cart__price_down'></div>").insertAfter($(this).find(popCartPageEarnPrice)).html(newstring);
      }
    });

  } catch (error) {
    console.error('Error in cartDatas:', error);
  }
}

function updateBottomBar(brandData, popUserData) {
  const popIconAPI = brandData.popcoins_icon;
  const bottomBarEl = $('#pop-club-quick-buy-span-stripe');
  let bottomBarStr;

  if (popUserData.success === false) {
    bottomBarStr = `<span class="reward_name">${brandData.loyalty_program_name}</span> <img width="30" height="30" loading="eager" src="${popIconAPI}">Get upto ${brandData.redeem}% Off using POPcoins ${popArrowSvg}`;
  } else {
    if (popUserData.coins === 0) {
      bottomBarStr = `<div class="popcoin_sec1"><img width="30" height="30" src="${popIconAPI}">${popUserData.coins}</div>Shop and Earn POPcoins ${popArrowSvg}`;
    } else {
      bottomBarStr = `<span class="reward_name">${brandData.loyalty_program_name}</span>Get upto ${brandData.redeem}% Off using <div class="popcoin_sec"><img width="30" height="30" src="${popIconAPI}">${popUserData.coins}</div> ${popArrowSvg}`;
    }
  }

  bottomBarEl.html(bottomBarStr);
  $('#pop-club-quick-buy3').removeAttr('disabled');
}


function updatePDPEarn(brandData = null) {

  const isCurrencyINR = false
  if (isCurrencyINR) {
    $('.pop_club_cart, .cart_page_popcoin, .pop-club-listing, .manual_class_cart__price_down, .pdp_popcoin').remove();
    $('.pop-star1').addClass('currHidden');
    // $(popCartDrawerBtn + ', ' + popCartPageBtn).removeAttr('popdisabled');
    $('#pop-club-product-detail').addClass('hidden');
    $('body').removeClass('popIsLoading');
    return;
  }
  else {
    $('.pop-star1').removeClass('currHidden');
    $('#pop-club-product-detail').removeClass('hidden');
  }

  if (!(typeof popProductJSON) && !(typeof popCurrVariant)) {
    return;
  }

  if (!brandData) {
    brandData = JSON.parse(sessionStorage.getItem('popBrandData'));
  }

  const popIconAPI = brandData.popcoins_icon;
  const popClubProductDiv = $("#pop-club-product-detail");
  const productID = popProductJSON.id.toString();

  if (window.location.href.includes('/products')) {
    const price = popCurrVariant.price / 100;
    const priceValue = Math.floor(price);
    let roundedPrice = 0;

    if (priceValue > 19) {
      const modulePrice = priceValue % 20;
      roundedPrice = priceValue - modulePrice;
    }

    const issueCoins = Math.round((brandData.issuance / 100) * roundedPrice);

    if (issueCoins <= 0) {
      return;
    }

    let pdpQty = 1;
    const qtyInput = $(popPdpQtyDivBtn);

    if (qtyInput) {
      pdpQty = parseInt(qtyInput.val());
      pdpQty = Math.max(1, pdpQty);
    }

    const popHTML = `<div class="pop-club-product" id="pop-club-product-detail"><p id='product-issuance-msg'> Earn <span class='pop-img'> <img src='${popIconAPI}' width='20' height='21'> </span> ${issueCoins} on this product</p></div>`;

    // Adding the Element 
    const productIssuanceMsg = $("#product-issuance-msg");

    if (productIssuanceMsg.length) {
      popClubProductDiv.html(popHTML);
    } else {
      popClubProductDiv.prepend(popHTML);
      // $(popHTML).insertAfter('.product-single__meta .product__price,.product-meta__price-list-container .price-list');
    }

  }
}

function renderPopCheckbox(popDiv, cartData, brandData, popUserData) {
  let isAutoDisc = false;

  cartData.items.forEach((line_item) => {
    if (line_item.discounts.length > 0) {
      line_item.discounts.forEach((disc) => {
        if (!disc.title.toLowerCase().includes('popshop')) {
          isAutoDisc = true;
        }
      });
    }
  });

  const percRedeem = brandData.redeem;
  const popMiniCartValue = parseInt(brandData.minimum_cart_value) || 0;
  let isBtnDisabled = true;

  if (popDiv != null) {
    if (!isAutoDisc) {
      popDiv.addClass('loader');

      if (popUserData.success == true) {
        if (popUserData.coins == 0) {
          popDiv.find('#buy-with-pop-coins').hide();
          popDiv.find('#buy-with-pop-coins-label').html('You have 0 POPcoins. Shop now & earn coins.');
          popDiv.addClass('zero-user');
        } else {
          let cartTotal = popClubCartTotal(cartData);
          let popCartDisc = Math.min(Math.round((percRedeem / 100) * cartTotal), popUserData.coins);

          if (popCartDisc <= 0 || popMiniCartValue > cartTotal) {
            popDiv.find('#buy-with-pop-coins').hide();
            popDiv.find('#buy-with-pop-coins-label').html('');
            popDiv.addClass('pop-club-hide');
          } else {
            popDiv.find('#buy-with-pop-coins').show();
            popDiv.find('#buy-with-pop-coins-label').html(`Save Rs. ${popCartDisc} Using <img src="${brandData.popcoins_icon}" style="height: 25px; width: 25px;" />coins`);

            popDiv.find('#buy-with-pop-coins').prop('checked', false);
            popDiv.removeClass('pop-club-hide');

            let cartIsOpened = $('cart-drawer[open]');

            if (cartIsOpened.length && !popDiv.find('#buy-with-pop-coins').prop('checked') && popCartDisc > 0) {
              isBtnDisabled = false;
              // $(popCartDrawerBtn).attr('popdisabled', '');
              popDiv.find('#buy-with-pop-coins').prop('checked', true);

              const popDiv_cart = $('.pop_club_cart');

              function addLoader() {
                // const checkoutButton = $(popCartDrawerBtn);
                // if (checkoutButton) {
                //   checkoutButton.attr('popdisabled', '');
                // }
                popDiv_cart.addClass('pop-disc-apply');
              }

              function removeLoader() {
                // const checkoutButton = $(popCartDrawerBtn);
                // if (checkoutButton) {
                //   checkoutButton.removeAttr('popdisabled');
                // }
                popDiv_cart.removeClass('pop-disc-apply');
              }

              createPopDiscountCart(cartData, addLoader, removeLoader, popDiv);
            }
          }
          popDiv.removeClass('zero-user');
        }
        popDiv.removeClass('not-logged-in');
        popDiv.removeClass('popclub-hide');
      } else {
        popDiv.find('#buy-with-pop-coins').hide();
        popDiv.find('#buy-with-pop-coins-label').html(`<span class="custom-title-capitalize" onclick="cartDrawerIframeOpen()"><span class="underline custom-title-capitalize">Click</span> & get upto ${brandData.redeem}% off using <img src="${brandData.popcoins_icon}" style="height: 25px; width: 25px;" />coins</span>`);
        popDiv.addClass('not-logged-in');
        popDiv.removeClass('zero-user');
      }
      popDiv.removeClass('loader');
      popDiv.removeClass('hidden');
    } else {
      popDiv.addClass('hidden');
    }
  }

  if (isBtnDisabled) {
    // $(popCartDrawerBtn).removeAttr('popdisabled');
  }
}


/**
 * Update Details on the Brand
 * @param cartData - Cart Details
 * @param brandData - Cart Details
 * @param popUserData - POPClub User Info
 * @returns - Void
*/

// To Update POPClub
function updatePopClub(cartData, brandData, popUserData) {
  let isAutoDisc = false;

  $.each(cartData.items, function (_, line_item) {
    if (line_item.discounts.length > 0) {
      $.each(line_item.discounts, function (_, disc) {
        if (!disc.title.toLowerCase().includes('popshop')) {
          isAutoDisc = true;
        }
      });
    }
  });

  const popCartDrawerDiv = $('.pop_club_cart');
  const percRedeem = brandData.redeem;
  const popMiniCartValue = parseInt(brandData.minimum_cart_value) || 0;

  renderPopCheckbox(popCartDrawerDiv, cartData, brandData, popUserData);

  const atcDiv = $('.atc_popclub');
  if (atcDiv.length) {
    renderPopCheckbox(atcDiv, cartData, brandData, popUserData);
  }

  // const isQuickViewOpened = $('quick-add-modal[open]');
  // if (isQuickViewOpened.length) {
  //   updateQuickView(isQuickViewOpened);
  // }

  if (window.location.href.indexOf('/products') >= 0) {
    const pdpPopDiv = $('.pdp_popcoin');
    const productId = popProductJSON.id.toString();

    if (pdpPopDiv.length && !excludedProduct_mp.has(productId)) {
      if (popUserData.success === true) {
        // if (popUserData.coins === 0) {
        //   pdpPopDiv.addClass('hidden');
        // } else {
        //   pdpPopDiv.find('#buy-with-pop-coins').css('display', 'block');
        // }

        // let pdpQty = 1;
        // const quantityInput = $(popPdpQtyDivBtn);
        // if (quantityInput.length) {
        //   pdpQty = parseInt(quantityInput.val()) || 1;
        //   pdpQty = Math.max(1, pdpQty);
        // }

        // let price = parseInt(popCurrVariant.price / 100);
        // let pdp_max_coin = Math.min(Math.round(pdpQty * price * (percRedeem / 100)), popUserData.coins);
        // removeDiscount();
        // pdpPopDiv.find('#buy-with-pop-coins').prop('checked', false);

        // const isAvail = popCurrVariant.available;
        // if (pdp_max_coin > 0 && (price * pdpQty) > popMiniCartValue && isAvail) {
        //   pdpPopDiv.find('#buy-with-pop-coins').css('display', 'block');
        //   pdpPopDiv.find('#buy-with-pop-coins-label').html(`Save Rs. ${pdp_max_coin} using ${brandData.loyalty_program_name}`);
        //   pdpPopDiv.removeClass('hidden');
        //   pdpPopDiv.removeClass('loader');
        // } else {
        //   pdpPopDiv.addClass('hidden');
        // }

        // pdpPopDiv.removeClass('not-logged-in');
        // pdpPopDiv.removeClass('loader');
        pdpPopDiv.addClass('hidden');
        pdpPopDiv.removeClass('loader');
      } else {
        pdpPopDiv.find('#buy-with-pop-coins').css('display', 'none');
        pdpPopDiv.find('#buy-with-pop-coins-label').html(`<span class="custom-title-capitalize" onclick="cartDrawerIframeOpen()"><span class="underline">Click</span> & get upto ${brandData.redeem}% off using ${brandData.loyalty_program_name}</span>`);
        pdpPopDiv.removeClass('hidden');
        pdpPopDiv.removeClass('loader');
        pdpPopDiv.addClass('not-logged-in');
      }
    }
  } else if (window.location.href.includes('/cart')) {
    let popCartPageDiv = $('.cart_page_popcoin');
    let isBtnDisabled = true;

    if (popCartPageDiv.length) {
      if (isAutoDisc === false) {
        if (popUserData.success === true) {
          if (popUserData.coins === 0) {
            popCartPageDiv.find('#buy-with-pop-coins').css('display', 'none');
            popCartPageDiv.find('#buy-with-pop-coins-label').html('You have 0 POPcoins. Shop now & earn coins.');
            popCartPageDiv.addClass('zero-user');
          } else {
            let cartTotal = popClubCartTotal(cartData);
            let popCartDisc = Math.min(Math.round((percRedeem / 100) * cartTotal), popUserData.coins);

            if (popCartDisc <= 0 || popMiniCartValue > cartTotal) {
              popCartPageDiv.find('#buy-with-pop-coins').css('display', 'none');
              popCartPageDiv.find('#buy-with-pop-coins-label').html('');
            } else {
              popCartPageDiv.find('#buy-with-pop-coins').css('display', 'block');
              popCartPageDiv.find('#buy-with-pop-coins-label').html(`Save Rs. ${popCartDisc} Using <img src="${brandData.popcoins_icon}" style="height: 25px; width: 25px;" />coins`);
              popCartPageDiv.find('#buy-with-pop-coins').prop('checked', false);

              if (!popCartPageDiv.find('#buy-with-pop-coins').prop('checked') && popCartDisc > 0) {
                isBtnDisabled = false;
                popCartPageDiv.find('#buy-with-pop-coins').prop('checked', true);

                const popDiv = $('.cart_page_popcoin');

                function addLoader() {
                  // const checkoutButton = $(popCartPageBtn);
                  // if (checkoutButton.length) {
                  //   checkoutButton.attr('popdisabled', 'disabled');
                  // }
                  popDiv.addClass('pop-disc-apply');
                }

                function removeLoader() {
                  // const checkoutButton = $(popCartPageBtn);
                  // if (checkoutButton.length) {
                  //   checkoutButton.removeAttr('popdisabled');
                  // }
                  popDiv.removeClass('pop-disc-apply');
                }

                createPopDiscountCart(cartData, addLoader, removeLoader, popCartPageDiv);
              }
            }
            popCartPageDiv.removeClass('zero-user');
          }
          popCartPageDiv.removeClass('not-logged-in');
        } else {
          popCartPageDiv.find('#buy-with-pop-coins').css('display', 'none');
          popCartPageDiv.find('#buy-with-pop-coins-label').html(`<span onclick="openLoadedIframe()"><span class="underline">Click</span> & get upto ${brandData.redeem}% off using <img src="${brandData.popcoins_icon}" style="height: 25px; width: 25px;" />coins</span>`);
          popCartPageDiv.addClass('not-logged-in');
          popCartPageDiv.removeClass('zero-user');
        }
        popCartPageDiv.removeClass('hidden');
      } else {
        popCartPageDiv.addClass('hidden');
      }
    }

    if (isBtnDisabled) {
      // $(popCartPageBtn).removeAttr('popdisabled');
    }
  }

  $('.popclub-modal').removeClass('hidden');
}

function create(el) {
  var d = document;
  var element = d.createElement(el);
  element.classList.add("manual_class_cart__price_down");
  return element;
}

function cartDrawerIframeOpen() {
  const popUserData = JSON.parse(sessionStorage.getItem('popUserData'));
  const isPopLogin = popUserData.success;

  if (isPopLogin === false) {
    const popIframeSrc = $('#popclub_iframe').attr('src');

    if (popIframeSrc.indexOf('-cart') >= 0) {
      openLoadedIframe();
    } else {
      loadIframe('-cart');
      openLoadedIframe();
    }
  } else {
    openLoadedIframe();
  }
}

function nonCartIframeOpen() {
  const popUserData = JSON.parse(sessionStorage.getItem('popUserData'));
  const isPopLogin = popUserData.success;

  if (isPopLogin === false) {
    const popIframeSrc = $('#popclub_iframe').attr('src');

    if (!popIframeSrc.includes('-cart')) {
      openLoadedIframe();
    } else {
      loadIframe();
      openLoadedIframe();
    }
  } else {
    openLoadedIframe();
  }
}

async function popPdpDisc() {
  const pdpPopDiv = $('.pdp_popcoin');
  const pdpBuyNowBtn = $(popPdpBuyNowBtn);

  const pdpInputChecked = pdpPopDiv.find('#buy-with-pop-coins').prop('checked');

  // Enable PDP Loader
  if (pdpInputChecked) {
    pdpBuyNowBtn?.prop('popdisabled', true);
  }

  const key = sessionStorage.getItem('popClubSession');
  const parameters = `?shop=${Shopify.shop}&key=${key}`;

  try {
    const popUserData = await $.ajax(`https://brand-loyalty.popclub.co.in/api/get-available-coins${parameters}`);
    const brandData = JSON.parse(sessionStorage.getItem('popBrandData'));

    if (!popUserData.success) {
      pdpPopDiv.addClass('hidden');
    } else {
      pdpPopDiv.removeClass('hidden');

      const coinVal = parseInt(popUserData.coins);
      let pdpPrice = parseInt(popCurrVariant.price / 100);
      pdpPrice = isNaN(pdpPrice) ? 0 : pdpPrice;

      let pdpQty = 1;
      const quantityInput = $(popPdpQtyDivBtn);
      if (quantityInput.length) {
        pdpQty = parseInt(quantityInput.val());
        pdpQty = Math.max(1, pdpQty);
      }

      const percRedeem = brandData.redeem;
      const pdpCurrPopPrice = Math.min(Math.round(pdpPrice * pdpQty * (percRedeem / 100)), coinVal);

      if (pdpCurrPopPrice === 0) {
        pdpPopDiv.addClass('hidden');
      } else {
        pdpPopDiv.removeClass('hidden');
      }

      let pdpPopclubMsg = '';
      if (pdpInputChecked && pdpPrice * pdpQty > 0) {
        const pdpVarId = popProductJSON.id.toString();
        const discountCode = await getDiscountCode(pdpPrice * pdpQty, Shopify.shop, key, pdpVarId);
        pdpPopclubMsg = `Rs. ${pdpCurrPopPrice} | Saved using ${brandData.loyalty_program_name}`;

        if (discountCode) {
          setDiscountCookie(discountCode);
        }
      } else {
        removeDiscount();
        pdpPopclubMsg = `Save Rs. ${pdpCurrPopPrice} using ${brandData.loyalty_program_name}`;

        // Remove PDP Loader
        // const loadingOverlay = pdpBuyNowBtn.find('.loading-overlay');
        // loadingOverlay.addClass('hidden');
      }

      pdpBuyNowBtn?.prop('popdisabled', false);
      pdpPopDiv.find('#buy-with-pop-coins-label').html(pdpPopclubMsg);
    }
  } catch (error) {
    console.error('Error in popPdpDisc:', error);
  }
}


async function getDiscountCode(cartPrice, shop, key, variantId) {
  const parameters = `?cart=${cartPrice}&shop=${shop}&key=${key}&variants=${variantId}`;
  try {
    const response = await fetch(`https://brand-loyalty.popclub.co.in/api/get-coins-cart-discount${parameters}`);
    if (response.ok) {
      const data = await response.json();
      return data.code;
    } else {
      console.error('Failed to fetch discount code:', response.status, response.statusText);
    }
  } catch (error) {
    console.error('Error while fetching discount code:', error);
  }
  return null;
}

function setDiscountCookie(discountCode) {
  const date = new Date();
  date.setTime(date.getTime() + (60 * 60 * 1000)); // Expires in 1 hour
  const expires = '; expires=' + date.toUTCString();
  document.cookie = `discount_code=${discountCode}${expires}; path=/`;
}

// PDP Qty Change Function
function pdpQty_change(el) {
  $(el).change(popDebounce(function () {
    $('.pdp_popcoin').addClass('loader');
    renderPopPrices(true);
  }, 100))
}

// PDP Quantity Change
function pdpQty_fix() {
  if (window.location.href.indexOf('/products') >= 0) {
    $(popPdpQtyDivBtn).each(function () {
      pdpQty_change($(this));
    });

    $(document).on('click', '.t4s-product-form__buttons button[data-quantity-selector],.t4s-sticky-atc__btns button[data-quantity-selector]', popDebounce(function () {
      $('.pdp_popcoin').addClass('loader');
      renderPopPrices(true);
    }));

    // $('.t4s-product-form__buttons button[data-quantity-selector],.t4s-sticky-atc__btns button[data-quantity-selector]').click(popDebounce(function () {
    //   $('.pdp_popcoin').addClass('loader');
    //   renderPopPrices(true);
    // }));
    // $('.sticky-item .quantity a').each(function() {
    //   pdpQty_change($(this));
    // });
  }
}

function loadIframe(cartParams = null) {

  // const popUserData = JSON.parse(sessionStorage.getItem('popUserData'));

  let popIframeSrc;
  const key = sessionStorage.getItem('popClubSession');
  const iframeURL = $('#pop-club-iframe-url').val();

  popIframeSrc = `${iframeURL}&key=${key}`;

  let refUrl = new URLSearchParams(document.location.search);
  refUrl = refUrl.get('ref');

  if (refUrl === null) {
    if (sessionStorage.getItem('lastPopReferred') !== null) {
      refUrl = sessionStorage.getItem('lastPopReferred');
    }
  }
  else {
    sessionStorage.setItem('lastPopReferred', refUrl);
  }

  $('#popclub_iframe').attr('src', `${popIframeSrc}&url=${window.location.href}${(cartParams != null) ? '-cart' : ''}${(refUrl !== null) ? '&ref=' + refUrl : ''}`);
}

function openLoadedIframe() {
  let modal = $('#popModal');
  modal.css('display', 'block');
  $('body').addClass('popcoinShow');
}

let updateProductCardsTimeout;
function updateProductCards() {
  clearTimeout(updateProductCardsTimeout);
  updateProductCardsTimeout = setTimeout(() => {
    load_updateProductCards();
  }, 500);
}

function load_updateProductCards() {

  try {
    $(".pop-club-listing").remove();

    if (window.location.href.indexOf('/search') >= 0) {
      return;
    }

    const isCurrencyINR = false
    if (isCurrencyINR) {
      $('.pop_club_cart, .cart_page_popcoin, .pop-club-listing, .manual_class_cart__price_down, .pdp_popcoin').remove();
      $('.pop-star1').addClass('currHidden');
      // $(popCartDrawerBtn + ', ' + popCartPageBtn).removeAttr('popdisabled');
      $('#pop-club-product-detail').addClass('hidden');
      $('body').removeClass('popIsLoading');
      return;
    }
    else {
      $('.pop-star1').removeClass('currHidden');
      $('#pop-club-product-detail').removeClass('hidden');
    }

    const brandData = JSON.parse(sessionStorage.getItem('popBrandData'));
    const popUserData = JSON.parse(sessionStorage.getItem('popUserData'));

    const popIconAPI = brandData.popcoins_icon;
    let popClubDiv = $(popCoinBreakDownDivs);
    if (popUserData.success === true) {
      popClubDiv.each(function () {
        // const popDivJSON = JSON.parse($(this).closest('[data-product-options]')[0].getAttribute('data-product-options'));
        let price = parseInt($(this).text().replace('.00', '').replace(/[^0-9]/g, '').replace(',', '').replace('₹', '').replace('From', '').replace('Rs.', ''));

        // if (popDivJSON && popDivJSON.id && excludedProduct_mp.has(popDivJSON.id.toString()) === false) {
        // let price = parseInt(popDivJSON.price) / 100;
        let redeemCoins = Math.round((brandData.redeem / 100) * price);
        if (redeemCoins > popUserData.coins && popUserData.success == true) {
          redeemCoins = popUserData.coins;
        }

        let redeemPrice = Math.round(price - redeemCoins);
        let popHTML = "";
        if (redeemCoins !== 0 && !isNaN(redeemPrice) && !isNaN(redeemCoins)) {
          popHTML = `<div class="pop-club-listing"><p><span class="popcoin_msg">or<span> <span style="display: flex;" class="coin">Rs. ${redeemPrice} + <span class='pop-img'><img src='${popIconAPI}'></span> <span class="pop-issue-coins">${redeemCoins}</span> </span></p></div>`;
          if (popHTML) {
            $(popHTML).insertAfter($(this).closest('product-item')[0].querySelector('.product-item__info .product-item-meta__price-list-container'));

          }
        }
        // }
      });
    }
  }
  catch (e) {
    console.log(e);
  }

}

function removeDiscount() {
  document.cookie = "discount_code=; expires=Thu, 18 Dec 2000 12:00:00 UTC; path=/";
}

function filterMobileFix() {
  // Target element to observe
  const targetElement = document.querySelector('.mm-filter-sidebar');

  if (targetElement) {
    // Callback function to handle mutations
    const mutationCallback = (mutationsList, observer) => {
      for (const mutation of mutationsList) {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          // Handle changes to the class attribute
          // console.log('Class attribute of #t4s__sortby has changed:', targetElement.className);

          const mediaQueryString = '(max-width: 749px)';
          const mediaQueryList = window.matchMedia(mediaQueryString);

          if (mediaQueryList.matches) {
            if (mutation.target.classList.contains('has--opened')) {
              document.querySelector('button#pop-club-quick-buy3')?.classList.add('hidden');
            }
            else {
              document.querySelector('button#pop-club-quick-buy3')?.classList.remove('hidden');
            }
          }

        }
      }
    };

    // Options for the observer (you can adjust these based on your needs)
    const observerOptions = {
      attributes: true, // Watch for changes to attributes
      attributeFilter: ['class'], // Specify which attributes to observe
      childList: false, // Don't watch for changes to the child elements
      subtree: false, // Don't observe changes in descendants
    };

    // Create a new MutationObserver with the specified callback and options
    const mutationObserver = new MutationObserver(mutationCallback);

    // Start observing the target element with the specified options
    mutationObserver.observe(targetElement, observerOptions);

    // To stop observing later, you can use:
    // mutationObserver.disconnect();
  }
}

function popInit() {
  if (window.popinit == true) return;
  loadIframe();
  popInitUpdate();
  // collectionFix();
  filterMobileFix();
  cartSession();
  pdpQty_fix();
  window.popinit = true;
}

window.popinit = false;

async function cartTokenGenerate() {
  try {
    let cartData = await $.ajax('/cart.js');

    if (cartData.items.length === 0) {
      await $.ajax('/cart/clear');
      let cartToken = await $.ajax('/cart.js');
      sessionStorage.setItem('cartTokenGenerated', 'true');
      sessionStorage.setItem('popClubSession', cartToken.token);
    }
    else if (sessionStorage.getItem('popClubSession') === null) {
      sessionStorage.setItem('cartTokenGenerated', 'true');
      sessionStorage.setItem('popClubSession', cartData.token);
    }
  } catch (error) {
    console.error('An error occurred:', error);
  }
}

function menuIframeOpen() {
  let queryString = window.location.search;
  if (queryString.toLowerCase().includes('coins=true') || window.location.hash === '#popcoins') {
    loadIframe();
    openLoadedIframe();
    document.querySelector('.popclub-modal')?.classList.remove('hidden');
  }
}

function menuHashIframe() {
  window.addEventListener("hashchange", () => {
    if (location.hash === '#popcoins') {
      openLoadedIframe();
    }
  });
}

function removePopHash() {
  if (location.hash === '#popcoins') {
    location.hash = '';
  }
}

function popInitUpdate() {
  const cxRunTime = window.fetch;
  window.fetch = function () {
    return new Promise((resolve, reject) => {
      cxRunTime
        .apply(this, arguments)
        .then((response) => {

          if (response.url.indexOf("/cart/add") >= 0 || response.url.indexOf("/cart/change") >= 0 || response.url.indexOf("/cart/update") >= 0 || response.url.indexOf("/cart/clear") >= 0) {
            const isCurrencyINR = false
            if (isCurrencyINR) {
              $('.pop_club_cart, .cart_page_popcoin, .pop-club-listing, .manual_class_cart__price_down, .pdp_popcoin').remove();
              $('.pop-star1').addClass('currHidden');
              // $(popCartDrawerBtn + ', ' + popCartPageBtn).removeAttr('popdisabled');
              $('#pop-club-product-detail').addClass('hidden');
              $('body').removeClass('popIsLoading');
            }
            else {
              $('.pop-star1').removeClass('currHidden');
              $('#pop-club-product-detail').removeClass('hidden');
              $('body').addClass('popIsLoading');
              // $(popCartDrawerBtn).attr('popdisabled', '');
              renderPopPrices(true);
            }
          }

          // if (typeof (popCollectionJSON) && popCollectionJSON && (response.url.indexOf(popCollectionJSON.handle) >= 0 && response.url.indexOf('section_id=template') >= 0)) {
          //   setTimeout(() => {
          //     updateProductCards();
          //   }, 200);
          // }

          if ((response.url.indexOf('/search/?q=') >= 0 || response.url.indexOf('/search/?filter') >= 0 || response.url.indexOf('/search?filter') >= 0 || response.url.indexOf('/search?q=') >= 0)) {
            setTimeout(() => {
              updateProductCards();
            }, 600);
          }

          resolve(response);

        })
        .catch((error) => {
          reject(error);
        });
    });
  };
}

function popFloaterClose() {
  $('button#pop-club-quick-buy3').removeClass('hidden');
}

window.addEventListener('load', function () {
  if (typeof jQuery === 'undefined') {
    document.write(unescape('%3Cscript src="https://code.jquery.com/jquery-3.6.3.min.js" %3E%3C/script%3E'));
  }

  popInitUpdate();
  document.body.classList.add('popIsLoading');

  const popKeySession = document.cookie.split('; ').find((row) => row.startsWith('_shopify_y='))?.split('=')[1];
  sessionStorage.setItem('popClubSession', popKeySession);
  sessionStorage.setItem('cartTokenGenerated', true);

  menuHashIframe();
  document.addEventListener('touchstart', popInit, { once: true });
  document.addEventListener('mousemove', popInit, { once: true });

  renderPopPrices();
  setTimeout(function () {
    menuIframeOpen();
    popInitUpdate();
  }, 500);

  document.getElementById('popModal')?.classList?.remove('hidden');
  sessionStorage.removeItem('popPdpAtc');

  document.addEventListener('CardUpdate', function () {
    setTimeout(() => {
      updateProductCards();
    }, 1000);
  })

  document.addEventListener('facet:criteria-changed', function () {
    setTimeout(() => {
      updateProductCards();
    }, 1000);
  })

  document.addEventListener('pagination:page-changed', function () {
    setTimeout(() => {
      updateProductCards();
    }, 1000);
  })

  document.addEventListener('facet:abort-loading', function () {
    setTimeout(() => {
      updateProductCards();
    }, 1000);
  })

  if (window.location.href.indexOf('/products') >= 0) {
    setTimeout(() => {
      renderPopPrices();
    }, 1000);
  }

  $(document).on('click', 'a[href="/cart"],.site-header__cart', popDebounce(function () {
    const isCurrencyINR = false
    if (isCurrencyINR) {
      $('.pop_club_cart, .cart_page_popcoin, .pop-club-listing, .manual_class_cart__price_down, .pdp_popcoin').remove();
      $('.pop-star1').addClass('currHidden');
      // $(popCartDrawerBtn + ', ' + popCartPageBtn).removeAttr('popdisabled');
      $('#pop-club-product-detail').addClass('hidden');
      $('body').removeClass('popIsLoading');
      return;
    } else {
      $('body').addClass('popIsLoading');
      // $(popCartDrawerBtn).attr('popdisabled', '');
      setTimeout(() => {
        renderPopPrices(true);
      }, 300);
    }
  }));

  $(document).on('click', '.mm_addToCart,.mm-ajaxcart-item-quantity', popDebounce(function () {
    const isCurrencyINR = false
    if (isCurrencyINR) {
      $('.pop_club_cart, .cart_page_popcoin, .pop-club-listing, .manual_class_cart__price_down, .pdp_popcoin').remove();
      $('.pop-star1').addClass('currHidden');
      // $(popCartDrawerBtn + ', ' + popCartPageBtn).removeAttr('popdisabled');
      $('#pop-club-product-detail').addClass('hidden');
      $('body').removeClass('popIsLoading');
      return;
    }
    else {
      $('body').addClass('popIsLoading');
      // $(popCartDrawerBtn).attr('popdisabled', '');
      setTimeout(() => {
        renderPopPrices(true);
      }, 500);
    }
  }));

  $(document).on('click', '[data-load-more]', popDebounce(function () {
    setTimeout(() => {
      updateProductCards();
    }, 200);
  }));

  $(document).on('click', '.t4s-pr-quickview', popDebounce(function () {
    removeDiscount();
    if (window.location.href.indexOf('/products') >= 0) {
      renderPopPrices(true);
    }
  }))

  // $(document).on('cart:refresh,cart:updated', function () {
  //   renderPopPrices(true);
  // })

  document.addEventListener('cart:refresh', (event) => {
    renderPopPrices(true);
  });

  document.addEventListener('cart:updated', (event) => {
    renderPopPrices(true);
  });

  document.addEventListener('BUCKS_SELECTED_CURRENCY', (event) => {
    const currency = event.detail;
    //Add your code here to execute the action on each currency change
    console.log(currency);
    // if (currency.indexOf('INR') === -1) {
    //   document.body.classList.add('currNINR');
    // }
    // else {
    //   document.body.classList.remove('currNINR');
    // }

    renderPopPrices(true);

  });

  // $(document).on('click', 'product-item button.product-item__cta[loader]', function () {
  //   $('button#pop-club-quick-buy3').addClass('hidden');
  //   $('.popover__close-button').attr('onclick', 'popFloaterClose()');
  // });

  // $(document).on('click', '.popover__overlay,.popover__close-button', function () {
  //   $('button#pop-club-quick-buy3').removeClass('hidden');
  // });

});

window.addEventListener('message', function (event) {
  if (event.origin === 'https://floater30.mypopcoins.com') {
    let data = JSON.parse(event.data);
    if (data.creds) {
      let creds = atob(data.creds);
      creds = creds.split(':');

      let formData = new FormData();
      formData.append('form_type', 'customer_login');
      formData.append('utf8', '✓');
      formData.append('customer[email]', creds[0]);
      formData.append('customer[password]', creds[1]);

      fetch("/account/login", {
        body: formData,
        method: "post"
      }).then(response => {
        if (response.ok) {

          document.addEventListener('click', function (event) {
            const target = event.target;
            if (target === document.querySelector('#popModal')) {
              sessionStorage.removeItem('popUserData');
              window.location.reload();
            }
            else if (target.closest('.pop_modal_close')) {
              sessionStorage.removeItem('popUserData');
              window.location.reload();
            }
          });

        }
        else {
          console.error('Login failed');
        }
      });
    }
  }
}, false);

function popEventsDebounce(func, timeout = 300) {
  let timer;
  return (...args) => {
    if (!timer) {
      func.apply(this, args);
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
    }, timeout);
  };
}

document.addEventListener("click", popEventsDebounce((e) => {
  const target = e.target;

  let event, sub_event;
  if (target.closest('.pop_club_cart label#buy-with-pop-coins-label')) {
    event = 'Cart Drawer Floater Opened';
  } else if (target.closest('.pdp_popcoin label#buy-with-pop-coins-label')) {
    event = 'PDP Page Floater Opened';
  }
  else if (target.closest('.cart_page_popcoin label#buy-with-pop-coins-label')) {
    event = 'Cart Page Floater Opened';
  }
  else if (target.closest('#pop-club-quick-buy3')) {
    event = 'Bottom Bar Floater Opened';
  }

  // debugger;

  if (event && typeof (popTemplateName) && popTemplateName) {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    const brandData = JSON.parse(sessionStorage.getItem('popBrandData'));
    const popUserData = JSON.parse(sessionStorage.getItem('popUserData'));
    const popKeySession = sessionStorage.getItem('popClubSession');

    const raw = JSON.stringify({
      "event": event,
      "sub_event": popTemplateName,
      "mid": brandData.mid,
      "is_logged_in_user": popUserData.success,
      "message": event,
      "mobile": null,
      "email": "",
      "session_id": popKeySession
    });

    const requestOptions = {
      method: "POST",
      headers: myHeaders,
      body: raw,
      redirect: "follow"
    };

    const cond1 = Boolean(popUserData.success === false && event !== 'Bottom Bar Floater Opened');
    const cond2 = Boolean(event === 'Bottom Bar Floater Opened');

    if (cond1 || cond2) {
      fetch("https://loyaltydataevent.popclub.co.in/shopify/v2/track/event", requestOptions)
        .then((response) => response.text())
        .then((result) => {
          console.log()
        })
        .catch((error) => {
          console.error(error)
        });
    }

  }

}))